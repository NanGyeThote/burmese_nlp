# DECISIONS.md — Architecture Decision Records

## ADR-001: Burmese-Driven Modern Minimalist Design System
- **Context**: Burmese NLP outputs (syllables, morphemes, POS tags, chunks, entities) can easily overwhelm users with noisy colors and cramped script rendering.
- **Decision**: Adopt an editorial Myanmar-inspired UI with semantic CSS variables (`patterns/THEME_SPEC.md`), `light`/`dark`/`system` support, restrained paper/lacquer materials, an original tiered-spire motif, and consistent role colors. Keep the shared shell and stage grids fluid up to `1600px`, with readable text measures and Myanmar line-height (`>= 1.9`).
- **Consequences**: No raw hex colors in `.tsx` files; visual tokens, motion timing, reduced-motion behavior, and motif styles are centralized and consistent across all six NLP views without sacrificing analytical clarity.

## ADR-002: Shared Pipeline State & Connected Page Flow
- **Context**: Building six separate pages without shared state forces users to re-enter text repeatedly and breaks the conceptual link between stages.
- **Decision**: Maintain a single `PipelineContext` holding the active Burmese sentence and full `PipelineResponse`. The landing route (`/`) starts analysis and navigates to the six-stage inspector (`/pipeline`); analysis started from `/pipeline` or a stage route refreshes shared state without changing the current route. The shared `<PipelineStepper />` links the landing, inspector, and six detailed stage routes.
- **Consequences**: Changing the sentence or re-running analysis updates every page seamlessly, while loading and error feedback appears in the view the user is inspecting.

## ADR-003: Dual-Layer Tokenization (Syllable + Word)
- **Context**: Burmese lacks whitespace word separators, so word segmentation alone can obscure underlying syllable structure and boundary errors.
- **Decision**: Model both `syllables` and `tokens` (words) in `PipelineResponse` so downstream views can inspect syllable-level and word-level granularity.
- **Consequences**: Slightly richer schema, but much clearer diagnostics for Burmese tokenization, morphology, and NER.

## ADR-004: Boundary Schema Validation & Mock-to-Live API Adapter
- **Context**: Frontend and backend development happen in stages, and external/LLM/Firebase payloads can drift.
- **Decision**: Enforce Zod schemas at the frontend API/Firestore boundary and provide a `mockPipeline.ts` fallback behind `apiClient.ts` until FastAPI endpoints are connected.
- **Consequences**: Frontend can be built and verified independently before backend inference is live.