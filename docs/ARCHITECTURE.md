# Architecture decision record

## MVP scope
The first release is a local-first editorial workspace. It deliberately does not generate AI text, synthesize voices, fetch copyrighted sources, publish to YouTube, or render MP4s. These are separate integrations and will be added behind review gates.

## Domain model
- Series → story arcs → episodes → scenes.
- Source references attach to a series or episode.
- Assets attach to a series, episode or scene and include provenance/rights metadata.
- Approvals record explicit decisions and reviewer notes.
- English and Hindi narration are stored side by side for each scene.

## Approval lifecycle
Draft → Needs review → Approved, or Rejected → revised draft → Needs review.
An episode may only be marked approved when all its scenes are approved and source/rights notes are present. Future rendering will additionally require every included asset to have a verified permitted rights basis.

## Planned production pipeline
1. Source intake: user-provided authorized sources and official references.
2. Story bible: canon facts, timeline, character links, adaptation differences, unresolved threads, and citations.
3. Script: scene-level original narration in English and Hindi, with factual claims linked to references.
4. Editorial approval: user checks plot accuracy, spoilers, pacing, translation and rights.
5. Voice: provider adapter, multiple voice profiles, per-scene audio generation and regeneration.
6. Storyboard: visual plan per scene, using licensed/original assets and explanatory graphics.
7. Local render: FFmpeg assembles narration, visuals, subtitles, licensed music/SFX and transitions.
8. Final QC: duration, loudness, missing media, subtitle timing, rights evidence, and manual export approval.

## Technology choices
React + TypeScript + Vite frontend; Cloudflare Workers for API; D1 for relational metadata; R2 for uploaded project assets; Queues/Workflows for durable background jobs; local FFmpeg for rendering. Provider APIs are accessed only server-side through secrets.

## Security before public deployment
Add authentication/authorization, CSRF/origin controls where applicable, input validation, upload size/type validation, rate limits, audit logs, secret management and private R2 access. The starter API is a development scaffold and must not be exposed publicly without these controls.
