# AGENTS.md — Operating Guide for Coding Agents

This repository houses an interactive **Burmese (Myanmar) NLP Linguistic Lab** with a React + TypeScript + Vite frontend, a Python FastAPI NLP backend, and Firebase (Auth, Firestore, Hosting) integration.

## Read Order Before Making Changes
1. `docs/CONVENTIONS.md` — Build/test commands, file size limits, and strict coding guardrails.
2. `rules/SCHEMA.md` — Canonical API payloads, domain types, and Firestore structure.
3. `patterns/THEME_SPEC.md` — Burmese-driven modern minimalist theme tokens, typography, and UI primitives.
4. `rules/DECISIONS.md` — Architectural Decision Records (ADRs); do not reverse logged decisions without updating ADRs.
5. `docs/ARCHITECTURE.md` — System map, folder responsibilities, and end-to-end data flows.

## Non-Negotiable Rules
- **Boundary validation only:** Validate external API and Firestore inputs/outputs with **Zod** in `frontend/` and **Pydantic** in `backend/`.
- **Semantic tokens only:** Never hardcode raw hex/rgb color values inside `.tsx` components; use CSS custom properties and theme tokens defined in `patterns/THEME_SPEC.md`.
- **Myanmar script ergonomics:** Always apply the Myanmar font stack and generous line-height/padding so stacked consonants, medials, tone marks, and `အသတ်` render cleanly.
- **Shared pipeline continuity:** Keep the active Burmese sentence and stage outputs synchronized across all six NLP views (`Tokenization`, `Morphology`, `POS Tagging`, `Stopwords`, `Chunking`, `NER`) and the overview lab.
- **Small, modular files:** Keep individual source files around ~250–300 lines max; split UI, data/schemas, and hooks cleanly.
- **Explicit UI states:** Every NLP stage view must handle `idle`/`empty`, `loading`, `error`, and `ready` states cleanly.