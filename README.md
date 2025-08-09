<p align="center">
  <img src="public/globe.svg" width="56" alt="logo" />
  <br/>
  <b>SRM Exam Seat Finder</b>
  <br/>
  Find your venue, room and seat in seconds.
</p>

---

### Features

- Live search across SRM venues and sessions (parallel fetch for speed)
- Beautiful, responsive UI (mobile-first, enhanced desktop grid)
- One-tap sharing via native share / WhatsApp
- Export results as PNG or PDF (React-rendered, premium layout)
- Calendar date picker (no min/max)

### Quickstart

```bash
npm ci
npm run dev
# visit http://localhost:3000
```

### Build

```bash
npm run build
npm start
```

### Deploy (Vercel)

Option A: Dashboard
- Push the repo to GitHub/GitLab/Bitbucket
- Import in Vercel → Framework: Next.js (auto)
- Root directory: project root
- Build command: `next build` (default)
- Output directory: `.next` (default)
- Click Deploy

Option B: CLI
```bash
npm i -g vercel
vercel login
vercel --prod --yes
```

This repo ships with `vercel.json` tuned for the API route:
- Runtime: Node.js 20
- Increased memory/time for `src/app/api/search/route.ts`
- Preferred regions: `bom1`, `sin1` (closer to the SRM portal)

### Project Structure

```
src/
  app/
    api/search/route.ts   # Next.js Route Handler – parallel seat search
    page.tsx              # UI – calendar picker, results grid, exports
  lib/
    srm.ts                # Scraper/parser with parallel fan-out
    exporters.ts          # React-based PNG/PDF/WhatsApp utilities
  components/
    ExamCardPremium.tsx   # Premium export layout mirrored from Python
```

### Environment

No secrets required. The app fetches public seating pages from SRM and parses results.

### Notes

- If upstream latency is high, first search may take a few seconds. Vercel’s Node Functions will retry on network errors.
- You can adjust regions/timeouts in `vercel.json` if needed.

### License

MIT
