# CONVENTIONS.md — Guardrails & Invariants

## Commands (`frontend/`)
- Install dependencies: `npm install`
- Start dev server: `npm run dev`
- Type-check: `npm run typecheck` (or `npx tsc --noEmit`)
- Lint: `npm run lint`
- Production build: `npm run build`
- Unit/component tests: `npm run test`

## Coding Invariants
1. **Boundary validation**: Parse all API responses and Firestore documents through Zod schemas in `src/schemas/` before using them in state.
2. **No raw hex codes in components**: Never write `#RRGGBB` or `#RGB` literals in `.tsx` files; use semantic CSS custom properties or theme tokens.
3. **File size discipline**: Keep files concise (~250–300 lines max). Split complex pages into focused sub-components and custom hooks.
4. **Explicit UI states**: Render distinct, clear UI for `loading`, `empty` (no text entered), `error` (with retry action), and `success` states.
5. **No silent failures**: Surface API or Firebase errors clearly to the user and log structured context in development.
6. **Single source of conventions**: This file is the canonical conventions guide; `AGENTS.md` and `README.md` must link here rather than to a nonexistent `rules/CONVENTIONS.md`.
7. **Pipeline API boundary**: Validate full-pipeline and stage-only payloads against `rules/SCHEMA.md`; use the deterministic mock only when the API is unreachable, not when it returns an invalid response.