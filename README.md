# Burmese NLP Linguistic Lab

An interactive, connected web application exploring six core Natural Language Processing tasks for the **Burmese (Myanmar)** language:

1. **Tokenization** (Syllable & Word Segmentation)
2. **Morphological Analysis** (Stems, Affixes & Particles)
3. **POS Tagging** (Grammatical Categories in Context)
4. **Stopword Removal** (Functional Filtering & Meaning-Impact Awareness)
5. **Chunking** (Shallow Phrase Grouping & BIO Tags)
6. **Named Entity Recognition** (Persons, Locations, Organizations, Time & Entities)

## Stack
- **Frontend**: React, TypeScript, Vite, Zod
- **Backend**: Python, FastAPI, Pydantic
- **Cloud / Persistence**: Firebase (Auth, Firestore, Hosting)

## Documentation Map
- `AGENTS.md` — Coding agent instructions
- `docs/ARCHITECTURE.md` — System map and pipeline data flow
- `patterns/THEME_SPEC.md` — Burmese-driven modern minimalist theme and UI primitives
- `rules/SCHEMA.md` — API contracts, domain models, and Firestore rules
- `rules/DECISIONS.md` — Architecture Decision Records
- `docs/CONVENTIONS.md` — Commands and engineering guardrails

## Frontend
The React application lives in `frontend/`. From that directory, run `npm install`, `npm run dev`, `npm run typecheck`, `npm run lint`, `npm run test`, or `npm run build`.

The lab can run without Firebase configuration or a backend: it uses curated local presets and a deterministic Burmese mock pipeline. Set `VITE_API_BASE_URL` to connect a FastAPI service; configure the `VITE_FIREBASE_*` variables to enable Firebase authentication and saved analyses.