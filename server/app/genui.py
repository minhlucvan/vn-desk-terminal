"""Generative UI for ASK: the model composes a small view from a fixed catalogue of blocks, and every
number in it is a *binding* to a desk source (source name + params + a path into its JSON), never a
value the model typed. The server checks the spec and resolves each binding once, so the model sees
the same values the browser will render, and an answer cannot show a number no command produced.

Blocks:
  stats   {items: [{label, bind, fmt?, signed?}]}           a row of figures
  table   {bind, columns: [{key, label, fmt?, signed?}], limit?, sym_key?}  rows from a list (or a dict of rows);
          sym_key names the ticker column (cells link to EQ DES); keys are dotted paths inside a row
  chart   {bind, kind: line|bar, x, y: [keys], title?}      a series from a list of rows
  note    {tone: fact|desk|read|warn, md}                   prose: facts / the desk's view / my read
  widget  {widget, params?, size?}                          one catalogue widget, live
  links   {items: [{label, go}]}                            terminal commands, e.g. "EQ FPT DES"
  row     {blocks: [...]}                                   side by side (no nesting of rows)
bind = {src, params?, path}; path is dotted, numeric parts index lists: "positions", "items.0.ev".
fmt  = num | int | pct (0.12 → 12%) | pctpt (12 → 12%) | vnd | bn | price | x | date | text;
signed: true colours a figure by its sign (P&L, returns, EV).
"""
from __future__ import annotations

import json
from typing import Any

from . import registry, runner

FMTS = {"num", "int", "pct", "pctpt", "vnd", "bn", "price", "x", "date", "text"}
TONES = {"fact", "desk", "read", "warn"}
MAX_BLOCKS = 12
PREVIEW_CHARS = 6000

SPEC_HELP = __doc__.split("Blocks:", 1)[1]

SCHEMA: dict[str, Any] = {
    "type": "object",
    "properties": {
        "title": {"type": "string"},
        "blocks": {"type": "array", "items": {"type": "object"}, "description": "Blocks from the catalogue (see the tool description)"},
    },
    "required": ["blocks"],
    "additionalProperties": False,
}

DESCRIPTION = (
    "Show a composed view in the answer (generative UI). Use only when the operator asks for a chart, view, screen or dashboard; otherwise answer in prose. Every figure must be a binding to a desk source, "
    "never a typed number; the result returns the resolved values so you can talk about them. "
    "Fix and resend on errors." + SPEC_HELP
)


class SpecError(ValueError):
    pass


# The widget catalogue as the page last sent it (the page owns the catalogue: widgets/registry.tsx).
CATALOGUE: dict[str, dict] = {}


def set_catalogue(widgets: list) -> None:
    got = {w["id"]: w for w in widgets if isinstance(w, dict) and isinstance(w.get("id"), str)}
    if got:
        CATALOGUE.clear()
        CATALOGUE.update(got)


def walk(data: Any, path: str) -> Any:
    """Resolve a dotted path; numeric parts index lists. Same rule as the browser (genui.tsx)."""
    cur = data
    for part in [p for p in str(path or "").split(".") if p != ""]:
        if isinstance(cur, list) and part.lstrip("-").isdigit():
            i = int(part)
            if not -len(cur) <= i < len(cur):
                raise SpecError(f"index {part} out of range in '{path}' (list of {len(cur)})")
            cur = cur[i]
        elif isinstance(cur, dict) and part in cur:
            cur = cur[part]
        else:
            keys = list(cur)[:30] if isinstance(cur, dict) else f"a {type(cur).__name__}"
            raise SpecError(f"no '{part}' in '{path}'; available: {keys}")
    return cur


def rows_of(v: Any) -> list[dict]:
    if isinstance(v, list):
        return [r if isinstance(r, dict) else {"value": r} for r in v]
    if isinstance(v, dict):
        return [{"key": k, **(r if isinstance(r, dict) else {"value": r})} for k, r in v.items()]
    raise SpecError(f"expected a list of rows, got {type(v).__name__}")


async def _fetch(bind: Any, cache: dict) -> Any:
    if not isinstance(bind, dict) or not isinstance(bind.get("src"), str):
        raise SpecError("bind must be {src, params?, path}")
    src = registry.load().get(bind["src"])
    if not src:
        raise SpecError(f"unknown source {bind['src']}")
    params = {k: str(v) for k, v in (bind.get("params") or {}).items()}
    key = json.dumps([bind["src"], params], sort_keys=True)
    if key not in cache:
        try:
            cache[key] = (await runner.get(src, params))["data"]
        except (registry.RegistryError, runner.RunError) as e:
            raise SpecError(f"{bind['src']}: {e}") from e
    return walk(cache[key], bind.get("path", ""))


def _fmt(f: Any, where: str) -> None:
    if f is not None and f not in FMTS:
        raise SpecError(f"{where}: fmt must be one of {sorted(FMTS)}")


async def check(spec: Any, widget_ids: set[str]) -> tuple[dict, list]:
    """Validate a spec and resolve its bindings. Returns (the clean spec, a preview of resolved values)."""
    if not isinstance(spec, dict) or not isinstance(spec.get("blocks"), list) or not spec["blocks"]:
        raise SpecError("spec needs a non-empty 'blocks' list")
    cache: dict = {}
    preview: list = []

    async def block(b: Any, i: str, nested: bool) -> None:
        if not isinstance(b, dict):
            raise SpecError(f"block {i} must be an object")
        t = b.get("type")
        where = f"block {i} ({t})"
        if t == "stats":
            items = b.get("items")
            if not isinstance(items, list) or not items:
                raise SpecError(f"{where}: items required")
            for j, it in enumerate(items):
                if not isinstance(it, dict) or not isinstance(it.get("label"), str):
                    raise SpecError(f"{where} item {j}: needs label and bind")
                _fmt(it.get("fmt"), where)
                v = await _fetch(it.get("bind"), cache)
                if isinstance(v, (dict, list)):
                    raise SpecError(f"{where} item {j} ({it['label']}): path points at a {type(v).__name__}, not a value")
                preview.append({"block": i, "label": it["label"], "value": v})
        elif t in ("table", "chart"):
            rows = rows_of(await _fetch(b.get("bind"), cache))
            if t == "table":
                cols = b.get("columns")
                if not isinstance(cols, list) or not cols or not all(isinstance(c, dict) and isinstance(c.get("key"), str) for c in cols):
                    raise SpecError(f"{where}: columns [{{key, label, fmt?}}] required")
                for c in cols:
                    _fmt(c.get("fmt"), where)
                limit = int(b.get("limit") or 20)
                shown = rows[:limit]
                for c in cols:
                    if shown and all(_try(r, c["key"]) is _MISSING for r in shown):
                        raise SpecError(f"{where}: no row has '{c['key']}'; row keys: {list(shown[0])[:30]}")
                preview.append({"block": i, "rows": len(rows), "shown": [{c["key"]: _val(r, c["key"]) for c in cols} for r in shown]})
            else:
                if b.get("kind", "line") not in ("line", "bar"):
                    raise SpecError(f"{where}: kind is line or bar")
                ys = b.get("y")
                if not isinstance(b.get("x"), str) or not isinstance(ys, list) or not ys:
                    raise SpecError(f"{where}: x (key) and y (list of keys) required")
                for k in [b["x"], *ys]:
                    if rows and _try(rows[0], k) is _MISSING:
                        raise SpecError(f"{where}: rows have no '{k}'; row keys: {list(rows[0])[:30]}")
                preview.append({"block": i, "points": len(rows), "first": {k: _val(rows[0], k) for k in [b["x"], *ys]} if rows else None,
                                "last": {k: _val(rows[-1], k) for k in [b["x"], *ys]} if rows else None})
        elif t == "note":
            if b.get("tone") not in TONES or not isinstance(b.get("md"), str):
                raise SpecError(f"{where}: tone ({'|'.join(sorted(TONES))}) and md required")
        elif t == "widget":
            if b.get("widget") not in widget_ids:
                raise SpecError(f"{where}: no widget {b.get('widget')}")
        elif t == "links":
            items = b.get("items")
            if not isinstance(items, list) or not all(isinstance(x, dict) and isinstance(x.get("go"), str) and isinstance(x.get("label"), str) for x in items):
                raise SpecError(f"{where}: items [{{label, go}}] required")
        elif t == "row" and not nested:
            kids = b.get("blocks")
            if not isinstance(kids, list) or not kids:
                raise SpecError(f"{where}: blocks required")
            for j, k in enumerate(kids):
                await block(k, f"{i}.{j}", True)
        else:
            raise SpecError(f"{where}: unknown block type (stats, table, chart, note, widget, links, row; rows do not nest)")

    if len(spec["blocks"]) > MAX_BLOCKS:
        raise SpecError(f"at most {MAX_BLOCKS} blocks")
    for n, b in enumerate(spec["blocks"]):
        await block(b, str(n), False)
    return {"title": spec.get("title") if isinstance(spec.get("title"), str) else None, "blocks": spec["blocks"]}, preview


_MISSING = object()


def _try(row: dict, key: str) -> Any:
    try:
        return walk(row, key)
    except SpecError:
        return _MISSING


def _val(row: dict, key: str) -> Any:
    v = _try(row, key)
    return None if v is _MISSING else v


def preview_text(preview: list) -> str:
    t = json.dumps({"shown": True, "resolved": preview}, ensure_ascii=False, default=str)
    return t if len(t) <= PREVIEW_CHARS else t[:PREVIEW_CHARS] + " … (cut)"
