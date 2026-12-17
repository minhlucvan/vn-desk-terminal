"""The source registry: every command the terminal may run, declared in sources/*.yml.

A source is one read-only `invest --json` command with typed parameters. The terminal can only ask
for a source by name; it can never pass a command line. PAPER ONLY: no source may write, order or
fetch the web (checked by `check_args` and the tests).
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

import yaml

SOURCES_DIR = Path(__file__).resolve().parent.parent / "sources"

# Words that mark a command that writes, orders, records or fetches the web. A registry entry that
# contains one is refused at load time. (DESIGN_TERMINAL.md lists the side effects on read paths.)
FORBIDDEN_WORDS = {
    "order", "tick", "add", "amend", "record", "write", "refresh", "build", "study", "place", "redeem",
    "request", "approve", "deny", "done", "withdraw", "sync", "mark", "start", "close", "propose", "veto",
    "stage", "verdict", "note", "shift", "respond", "digest", "poll", "scan", "news", "headlines", "decide",
    "push", "publish", "--publish", "--record", "--write", "--refresh", "set", "open", "assess", "hedge",
    "drill", "grade", "broad", "fetch", "download",
}

PARAM_TYPES = {
    "symbol": re.compile(r"^[A-Z0-9]{2,6}$"),
    "int": re.compile(r"^\d{1,4}$"),
    "id": re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,60}$"),
}


class RegistryError(ValueError):
    pass


@dataclass(frozen=True)
class Source:
    name: str
    args: tuple[str, ...]           # invest arguments after --json; {param} placeholders allowed
    ttl: int = 300                  # seconds a cached result stays fresh
    timeout: int = 240
    params: dict[str, object] = field(default_factory=dict)  # name -> "symbol" | "int" | "id" | [choices]
    defaults: dict[str, str] = field(default_factory=dict)
    area: str = ""
    note: str = ""

    def command(self, given: dict[str, str]) -> list[str]:
        values = {**self.defaults, **{k: v for k, v in given.items() if v not in (None, "")}}
        unknown = set(given) - set(self.params)
        if unknown:
            raise RegistryError(f"{self.name}: unknown parameter(s) {sorted(unknown)}")
        for k, spec in self.params.items():
            if k not in values:
                continue
            v = str(values[k])
            if isinstance(spec, list):
                if v not in [str(c) for c in spec]:
                    raise RegistryError(f"{self.name}: {k} must be one of {spec}")
            else:
                if k == "symbol" or spec == "symbol":
                    v = v.upper()
                    values[k] = v
                if not PARAM_TYPES[str(spec)].match(v):
                    raise RegistryError(f"{self.name}: bad {k} {v!r}")
        out: list[str] = []
        for a in self.args:
            names = re.findall(r"\{(\w+)\}", a)
            if names and any(n not in values for n in names):
                # an optional flag group like "--sym={symbol}" is dropped when the value is missing
                continue
            out.append(a.format(**values))
        return out


# Top-level commands checked to only read although their name is in FORBIDDEN_WORDS.
TOP_LEVEL_READ = {"grade"}  # `invest grade`: decisions.grade() + scorecard, no writes (checked 2026-12-15)


def check_args(name: str, args: list[str] | tuple[str, ...]) -> None:
    if not args:
        raise RegistryError(f"{name}: no command")
    for i, a in enumerate(args):
        head = a.split("=", 1)[0].lower()
        if i == 0 and head in TOP_LEVEL_READ:
            continue
        if head in FORBIDDEN_WORDS:
            raise RegistryError(f"{name}: '{a}' is not allowed in a read-only source")


def load(directory: Path = SOURCES_DIR) -> dict[str, Source]:
    out: dict[str, Source] = {}
    for f in sorted(directory.glob("*.yml")):
        doc = yaml.safe_load(f.read_text()) or {}
        area = doc.get("area", f.stem)
        for name, spec in (doc.get("sources") or {}).items():
            if name in out:
                raise RegistryError(f"{name}: defined twice ({f.name})")
            args = spec["args"].split() if isinstance(spec["args"], str) else list(spec["args"])
            check_args(name, args)
            out[name] = Source(
                name=name,
                args=tuple(args),
                ttl=int(spec.get("ttl", 300)),
                timeout=int(spec.get("timeout", 240)),
                params=spec.get("params") or {},
                defaults={k: str(v) for k, v in (spec.get("defaults") or {}).items()},
                area=area,
                note=spec.get("note", ""),
            )
    return out
