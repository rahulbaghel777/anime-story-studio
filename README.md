# Anime Story Studio — MVP 0.1.0

A local-first, bilingual (English + Hindi), AI-assisted anime/manga/manhwa production workspace. The initial MVP focuses on series management, episode planning, scene-by-scene script editing, and manual approvals. AI providers and rendering are intentionally not wired in yet.

## Product decisions

- App: Anime Story Studio
- Presentation: hybrid commentary + original visual storytelling
- Narration: AI, English and Hindi, with multiple voice profiles planned
- Target episode: 15–20 minutes (default 17)
- Rendering: local workstation using FFmpeg in a later phase
- Approval: manual at every production gate
- Rights: record provenance and usage basis for every asset; never treat a disclaimer as permission

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The first UI uses browser localStorage so you can test the workflow without configuring Cloudflare. Sample projects are fictional placeholders, not claims about any copyrighted series.

## Build check

```bash
npm run typecheck
npm run build
```

## Architecture

- `src/`: React + TypeScript UI
- `src/lib/types.ts`: domain types
- `src/lib/store.ts`: local MVP persistence
- `migrations/0001_initial.sql`: Cloudflare D1 schema
- `worker/index.ts`: initial Workers API (`/api/health`, `/api/series`, `/api/episodes`)
- `docs/`: architecture and delivery plan

## Next implementation milestones

1. Replace localStorage with API-backed persistence and add edit/delete flows.
2. Add story bible: characters, chronology, canon facts, adaptation differences, unresolved threads and citations.
3. Add a script-generation adapter with explicit human approval before narration.
4. Add TTS provider adapters with separate English/Hindi voice profiles and scene-level regeneration.
5. Add rights-aware asset library and visual storyboard.
6. Add local FFmpeg renderer with preview, subtitle burn-in/sidecar, audio ducking and export checks.

## Safety and rights boundary

The app is designed for original works, licensed material, public-domain works, and genuinely transformative commentary/review where legally applicable. It does not download, scrape, or reconstruct full copyrighted chapters. Users must verify rights and platform policies for each project and asset. Fair use/fair dealing is fact-specific; a disclaimer is not a licence.

## Cloudflare deployment (later phase)

Create a D1 database, apply `migrations/0001_initial.sql`, bind it as `DB`, and deploy the Worker. Add authentication before exposing any write endpoint publicly. Do not put provider API keys in frontend code; use Worker secrets. Local rendering remains on the workstation, not inside the Worker.
