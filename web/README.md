# VN Desk terminal: web

See the repo README (`../README.md`) for how to run the whole terminal, and `../docs/BUILDING_AN_AREA.md` for adding screens.

```bash
npm install
npm run dev      # http://127.0.0.1:5181, /api proxied to the server on :8765
npm test         # command-line parser tests
npx tsc -b       # type check
npm run snapshot # refresh public/fixtures (the offline fallback for parameter-free sources)
```

Stack: Vite, React 19, TypeScript, Tailwind 4, TanStack Router and Query, cmdk and Radix (via shadcn/ui), lightweight-charts, ECharts, react-markdown.
