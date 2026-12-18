# Contributing to VN Desk terminal

Thanks for helping. Issues and pull requests are welcome in English or Vietnamese.

## Good first contributions

- **A new widget or screen** over a source that already exists: see [docs/BUILDING_AN_AREA.md](docs/BUILDING_AN_AREA.md).
- **Translations** in `web/src/lib/vi.ts` (keyed by the English text).
- **Docs**: clearer setup steps, a glossary entry, a fixed link.
- **Bugs** with steps to reproduce and a screenshot.

## Ground rules

1. **Read-only stays read-only.** No order path, broker key or write endpoint may be added. Every source in
   `server/sources/*.yml` is a read command; `server/app/registry.py` refuses verbs that write, order, record or fetch.
2. **The screen displays, libraries compute.** Numbers come from the source's JSON; widgets do not recalculate them.
3. **Every widget names its source and as-of date.**
4. **No personal or account data** in code, screenshots or fixtures.

## Develop

```bash
cd server && uv run pytest -q          # server tests
cd web && npx vitest run               # web tests
cd web && npx tsc --noEmit -p tsconfig.app.json
```

See [docs/DEVELOPING.md](docs/DEVELOPING.md) for the code layout.
