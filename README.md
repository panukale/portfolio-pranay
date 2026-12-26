# Pranay Kale — portfolio

Angular 21 (standalone, zoneless, signals). No 3D runtime, self-hosted fonts, ~64 kB initial JS+CSS over the wire.

## Run

```bash
npm install
npm start          # http://localhost:4200
npm run build      # output in dist/portfolio-pranay/browser (deploy this folder, e.g. Vercel)
```

## Edit content

Everything you see is in **`src/app/data/portfolio.data.ts`**:

| Export | What it controls |
| --- | --- |
| `PROFILE` | name, email, LinkedIn, GitHub, résumé paths |
| `CAPABILITIES` | "What I can build for your team" table |
| `FLOWS` | the interactive diagrams in "How the systems work" (nodes, edges, scenarios) |
| `TIMELINE` | experience timeline |
| `PROJECTS` | project list; `flowId` links a project to its diagram |
| `TRANSLATIONS` | mechanical → software table in About |

### Adding a new flow diagram

Add an object to `FLOWS`. Node `x` runs 0–1075, `y` 60–360; boxes are 142 × 58.
`kind` sets the shape: `client` (dashed), `service`, `worker`, `store` (cylinder), `external` (double border), `terminal` (pill).
Each scenario's `path` is a list of node ids; consecutive ids must be joined by an edge (either direction).

## Structure

```
src/app/
  app.*                     shell: header, scroll-spy, footer title block, toast
  core/ui.service.ts        theme, toast, clipboard, scroll, cross-section signals
  data/portfolio.data.ts    all content
  shared/icon.ts            inline SVG icons
  shared/command-palette.ts Ctrl/⌘ + K menu
  sections/
    hero/                   headline + animated schematic + simulated trace
    capabilities/           what I can do
    flow-explorer/          interactive architecture diagrams (lazy-loaded with @defer)
    experience/  projects/  about/  contact/
```

## Features

- Interactive flow explorer: Run / Step / Reset, success and failure scenarios, clickable nodes with explanations
- Command palette (Ctrl/⌘ + K): jump to sections, open flows, copy email, download résumé, toggle theme
- Light / dark theme, remembered per visitor, no flash on load
- Contact composer that opens the visitor's email app pre-filled; one-click copy email
- Project filters; "See the flow" jumps straight to that project's diagram
- Responsive down to 360 px with a vertical pipeline on phones; keyboard accessible; respects reduced motion
- SEO: meta description, Open Graph image, JSON-LD Person schema
