"""Write the data contract's per-source JSON Schemas (docs/schema/) from the terminal's cache.

Shapes only: the schema keeps key names and value types, never a value. Objects keyed by data
(tickers, dates, quarters, IDs, names) collapse to `additionalProperties`, so no symbol, date or ID
from the desk ends up in the schema. Run from server/:  uv run python scripts/schema.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app import registry, runner  # noqa: E402

OUT = Path(__file__).resolve().parents[2] / "docs" / "schema"
# A key is "data", not a field name, if it looks like a ticker, a date, a quarter, a year, an ID or free text.
DATA_KEY = re.compile(
    r"^([A-Z0-9]{2,5}|\d{4}(-\d{2}(-\d{2})?)?|\d{4}Q\d|\d{6,8}|[A-Z]{1,4}-[\w.-]+|.*\s.*|.*[^\x00-\x7f].*|[A-Z][A-Z0-9_]{5,})$"
)
FIELD = re.compile(r"^[a-z_][a-z0-9_]*$|^[a-z][a-zA-Z0-9]*$")


def _type(v) -> str:
    return {bool: "boolean", int: "integer", float: "number", str: "string", type(None): "null"}.get(type(v), "object")


def merge(a: dict | None, b: dict) -> dict:
    if not a:
        return b
    if a == b:
        return a
    ta, tb = a.get("type"), b.get("type")
    if ta == tb == "object":
        if "additionalProperties" in a or "additionalProperties" in b:
            vals = [x for s in (a, b) for x in ([s["additionalProperties"]] if "additionalProperties" in s else list(s.get("properties", {}).values()))]
            m = None
            for v in vals:
                m = merge(m, v)
            return {"type": "object", "additionalProperties": m or {}}
        props = dict(a.get("properties", {}))
        for k, v in b.get("properties", {}).items():
            props[k] = merge(props.get(k), v)
        return {"type": "object", "properties": props}
    if ta == tb == "array":
        return {"type": "array", "items": merge(a.get("items"), b.get("items", {}))}
    types = set()
    for t in (ta, tb):
        types.update(t if isinstance(t, list) else [t])
    if {"integer", "number"} <= types:
        types.discard("integer")
    if types <= {"string", "number", "integer", "boolean", "null"}:
        return {"type": sorted(types)}
    return {"anyOf": [a, b]}


def infer(v) -> dict:
    if isinstance(v, dict):
        keys = list(v)
        data_keyed = len(keys) > 40 or any(DATA_KEY.match(k) or not FIELD.match(k) for k in keys)
        if data_keyed:
            m = None
            for x in v.values():
                m = merge(m, infer(x))
            return {"type": "object", "additionalProperties": m or {}}
        return {"type": "object", "properties": {k: infer(x) for k, x in v.items()}}
    if isinstance(v, list):
        m = None
        for x in v[:200]:
            m = merge(m, infer(x))
        return {"type": "array", "items": m or {}}
    return {"type": _type(v)}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    srcs = registry.load()
    index, missing = [], []
    for name, s in sorted(srcs.items()):
        files = sorted(runner.CACHE.glob(f"{name}-*.json"))
        schema = None
        for f in files:
            try:
                schema = merge(schema, infer(json.loads(f.read_text())["data"]))
            except (json.JSONDecodeError, KeyError):
                continue
        row = {"source": name, "area": s.area, "command": "invest --json " + " ".join(s.args), "params": s.params,
               "schema": f"{name}.json" if schema else None}
        index.append(row)
        if not schema:
            missing.append(name)
            continue
        doc = {"$schema": "https://json-schema.org/draft/2020-12/schema", "title": name,
               "description": f"Output of `invest --json {' '.join(s.args)}` (shape only; inferred from real output).", **schema}
        (OUT / f"{name}.json").write_text(json.dumps(doc, indent=1, ensure_ascii=False) + "\n")
    (OUT / "_index.json").write_text(json.dumps(index, indent=1, ensure_ascii=False) + "\n")
    print(f"{len(index) - len(missing)} schemas, {len(missing)} without a cached sample: {', '.join(missing)}")


if __name__ == "__main__":
    main()
