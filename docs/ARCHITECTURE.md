# ARCHITECTURE.md — System Map & Data Flow

## Directory Layout
- `frontend/` — React + TypeScript + Vite application (`src/components`, `src/constants`, `src/context`, `src/pages`, `src/services`, `src/schemas`, `src/styles`).
- `backend/` — Python FastAPI service exposing `/api/v1/*` endpoints for Burmese text normalization and the six NLP stages.
- `docs/` — High-level system architecture (`ARCHITECTURE.md`) and project guides.
- `patterns/` — Reusable UI/UX and design specifications (`THEME_SPEC.md`).
- `rules/` — Enforced engineering contracts (`SCHEMA.md`, `DECISIONS.md`); frontend conventions are in `docs/CONVENTIONS.md`.
- `AGENTS.md` — Agent instructions and rule index.
- `README.md` — Project overview and setup instructions.

## Module & Service Boundaries
- **Frontend UI (`src/components/`, `src/pages/`)**: Renders views and triggers user actions; never calls `fetch` or Firebase SDKs directly.
- **API Service Layer (`frontend/src/services/apiClient.ts`, `frontend/src/services/mockPipeline.ts`)**: Sends requests to the `/api/v1/pipeline` and stage endpoints when `VITE_API_BASE_URL` is configured, validates responses with Zod, and uses a deterministic Burmese mock engine when no backend URL is configured or the service is unreachable. Invalid API responses and non-network errors are surfaced rather than hidden by mock output.
- **Firebase Service Layer (`frontend/src/services/firebase/`)**: Isolates Firebase Auth and Firestore persistence for curated Burmese presets and user-saved analyses. Local presets remain available without Firebase configuration. Backend NLP inference does not live in Firestore.
- **Backend NLP Engine (`backend/`)**: Performs Zawgyi-to-Unicode normalization, syllable/word tokenization, morphological analysis, POS tagging, stopword filtering, chunking, and named entity recognition.

## End-to-End Pipeline Data Flow
```text
[User Burmese Input / Local or Firestore Preset]
                │
                ▼
     <ActiveSentenceBar/>
                │
                ▼
  PipelineContext (Shared State)
        ┌───────┴───────┐
        ▼               ▼
  Mock Engine     FastAPI (/api/v1/pipeline)
        │               │
        └───────┬───────┘
                ▼
   Zod-Validated PipelineResponse
                │
   ┌────────────┼────────────┬────────────┬────────────┬────────────┐
   ▼            ▼            ▼            ▼            ▼            ▼
[Tokenize]  [Morphology] [POS Tag]  [Stopwords]  [Chunking]     [NER]
   │            │            │            │            │            │
   └────────────┴────────────┴────────────┴────────────┴────────────┘
                │
                ▼
  Connected Routes: `/` (landing), `/pipeline` (six-stage inspector),
  `/tokenization`, `/morphology`, `/pos-tagging`, `/stopwords`,
  `/chunking`, `/ner`

Token and entity offsets are zero-based, half-open Unicode code-point offsets into the normalized sentence. Encoding detection must distinguish Unicode, suspected Zawgyi, and mixed input before inference.

## Landing Route (`/`)
The landing view is an expansive entry point within the shared `AppShell`: a bilingual hero and Myanmar motif, the context-bound `ActiveSentenceBar`, the pipeline stepper, six direct stage-route cards, Burmese NLP foundations, and a snapshot of the current analysis when available. Stage cards navigate within the existing router, so the active sentence and pipeline response remain in `PipelineContext`.

Selecting **Analyze** on `/` starts `PipelineContext.analyze()` and navigates to `/pipeline`, where loading, error, and ready states are shown. The `/pipeline` inspector summarizes all six outputs and links to their detailed routes. Its sentence bar and the sentence bars on individual stage routes refresh the shared analysis without changing the current route. The stepper links to both the landing overview and `/pipeline`, followed by each of the six stages.

For the stage-by-stage frontend implementation record and verification results, see [IMPLEMENTATION_LOG.md](./IMPLEMENTATION_LOG.md).