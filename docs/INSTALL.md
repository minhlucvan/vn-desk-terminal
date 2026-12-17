# Install

The terminal has two parts, a Python API (`server/`) and a web app (`web/`), and it reads a **desk** for its data.
With no desk it still runs and opens on a setup screen that says what is missing.

![The setup screen when no desk is connected](screens/setup.jpg)

## 1. Requirements

- macOS or Linux
- Python 3.12+ and [uv](https://docs.astral.sh/uv/)
- Node.js 20+
- For **Ask**, one of: the [Claude Code](https://claude.com/claude-code) CLI signed in (`claude auth login`), or an
  Anthropic API credential (`ant auth login`, or `ANTHROPIC_API_KEY`)

## 2. Run the terminal

```bash
git clone <this repo> vn-desk-terminal && cd vn-desk-terminal
```
```bash
cd server && uv sync && uv run uvicorn app.main:app --host 127.0.0.1 --port 8765
```
```bash
cd web && npm install && npm run dev
```

Open http://127.0.0.1:5181. Without a desk you'll see the setup screen; the widget catalogue (`RPT WDG`) works
anyway.

## 3. Give it a desk

### A. You have one

Point the server at it and restart:

```bash
DESK_ROOT=~/my-desk INVEST_BIN=~/my-desk/.venv/bin/invest uv run uvicorn app.main:app --host 127.0.0.1 --port 8765
```

The setup screen checks every 10 seconds and gives way to the screens once `invest` is found.

### B. Build one with Claude Code

The repo ships everything Claude needs to write a compatible desk: the contract ([DATA_CONTRACT.md](DATA_CONTRACT.md)),
the list of sources and commands ([schema/_index.json](schema/_index.json)), and a JSON Schema for each source's output
([schema/](schema)).

1. Make an empty folder next to the terminal and open Claude Code in it:
   ```bash
   mkdir ~/my-desk && cd ~/my-desk && claude
   ```
2. Paste this (the setup screen has a **Copy the prompt** button):

   ```text
   Read docs/DATA_CONTRACT.md and docs/schema/ in the vn-desk-terminal repo.
   Build me a desk the terminal can read: a Python CLI named `invest` in a new folder,
   where `invest --json <command>` prints JSON in the shape the schema gives for that source.
   Start with the core sources (book, rank, deals, risk gauge, calendar), fed by public data
   for my market, and a paper portfolio only: no broker connection, no order path.
   Add tests with synthetic data. Then tell me the DESK_ROOT to start the terminal with.
   ```
3. Tell Claude your market and which data you may use, then grow it one area at a time. Good next steps:
   - "add `company --sym` and `cashflow --sym` for the EQ screens";
   - "write daily bars to `state/equity/cache/prices/<SYM>.parquet` for the charts";
   - "add the liquidity map (`liquidity map`) from public central-bank and market data".
4. Start the terminal with `DESK_ROOT` set to the new folder (section A).

Tips:
- **Libraries own the numbers.** Ask Claude to put every calculation in tested library code and keep the CLI a
  thin printer. That's what makes a desk trustworthy.
- **Public data, its terms respected.** Use sources whose terms allow your use, and keep downloaded data out of git.
- **Paper only.** The terminal never places orders, and the desk you build shouldn't either.

### C. Have one built and run for you

The desk shown in the screenshots runs every day on Claude: data, research, paper decisions, grading and its own
improvement, with a human holding the limits ([desk/README.md](../desk/README.md)). If you'd like a desk like it set up
for your market or your book, **[get in touch](https://github.com/minhlucvan)**.

## 4. Check it

```bash
curl -s 127.0.0.1:8765/api/health
```

`ok: true` means a desk was found. `"desk_found": false` or `"invest_found": false` says which path to fix.

```bash
cd server && uv run pytest -q
```
```bash
cd web && npm test
```

More on the code: [DEVELOPING.md](DEVELOPING.md) and [BUILDING_AN_AREA.md](BUILDING_AN_AREA.md).
