# Burmese NLP Linguistic Lab — Frontend Implementation Log

**Updated:** 2026-12-15  
**Scope:** Implemented frontend experience and pipeline views in `frontend/`.

This log records the implemented routes, stage behavior, shared state, navigation, visual system, motion, and verification. NLP results are produced by the deterministic frontend mock when the API is unconfigured or unreachable; a live backend remains an integration boundary.

## Route Map

| Route | View | Behavior |
| --- | --- | --- |
| `/` | Landing / overview | Bilingual introduction, sentence editor, six direct stage links, Burmese NLP foundations, and an optional result snapshot. Analyze runs the full pipeline and navigates to `/pipeline`. |
| `/pipeline` | Pipeline overview | Loading, error, and ready states; summaries of all six outputs; direct links to detailed stage views. Analyze refreshes shared results and keeps this route active. |
| `/tokenization` | Tokenization | Syllable and word segmentation details. |
| `/morphology` | Morphology | Word-level stem, affix, and particle analyses. |
| `/pos-tagging` | POS tagging | Per-token tags and English / Burmese labels with role filters. |
| `/stopwords` | Stopwords | Category-based filtering, kept/removed tokens, and meaning-shift warning. |
| `/chunking` | Chunking | Phrase spans and BIO tags. |
| `/ner` | Named entity recognition | Entity spans, normalized text, offsets, and confidence. |

Unknown routes redirect to `/`.

## Shared Foundation and Pipeline Flow

- The React + TypeScript + Vite application is initialized in [main.tsx](../frontend/src/main.tsx). `PipelineProvider` wraps the router, so sentence text, stopword selections, response, loading state, and errors persist during route changes.
- [PipelineContext.tsx](../frontend/src/context/PipelineContext.tsx) owns the active sentence and full pipeline response. Editing the sentence clears stale results; request IDs prevent an older response from overwriting newer state.
- [ActiveSentenceBar.tsx](../frontend/src/components/ActiveSentenceBar.tsx) provides Burmese sentence entry, local or Firestore preset selection, encoding warnings, and Analyze. Its optional callback allows the landing page to navigate without putting router logic in the shared component.
- Analyze calls the full pipeline from every view. On `/`, the user moves to `/pipeline`; on `/pipeline` or a stage route, analysis refreshes while the current route remains active. All stage pages consume the same validated response.
- [PipelinePage.tsx](../frontend/src/pages/PipelinePage.tsx) presents six output summaries and stage links. The shared [PipelineStepper.tsx](../frontend/src/components/ui/PipelineStepper.tsx) links the landing, pipeline overview, and individual stages.
- Landing directory cards link directly to each stage inside the same router/provider, preserving the active sentence.
- [StageContainer.tsx](../frontend/src/components/ui/StageContainer.tsx) supplies common stage status feedback and navigation. Previous and next controls name their destination; the final NER view returns to the pipeline overview.

## Stage-by-Stage Implementation

### 1. Tokenization — `/tokenization`

Implemented in [TokenizationPage.tsx](../frontend/src/pages/TokenizationPage.tsx).

- Displays syllable and word-token counts, plus the number of syllables mapped to words.
- Renders syllable and word chips separately, with character offsets and syllable-index metadata.
- Handles empty syllable or word output with a clear message.
- Navigation leads back to the pipeline overview or forward to Morphology.

### 2. Morphology — `/morphology`

Implemented in [MorphologyPage.tsx](../frontend/src/pages/MorphologyPage.tsx).

- Displays a word-level table of morpheme parts and their roles: stem, prefix, suffix, or particle.
- Includes optional glosses and Burmese-script rendering.
- Shows an explicit empty-result state when no analyses are returned.
- Navigation leads from Tokenization through POS Tagging.

### 3. POS Tagging — `/pos-tagging`

Implemented in [PosTaggingPage.tsx](../frontend/src/pages/PosTaggingPage.tsx).

- Keeps each POS result attached to its word token and displays tag, English label, and Burmese label.
- Provides All, noun, verb, and modifier filters, with a no-matches message.
- Uses shared semantic role styling for token chips.
- Navigation leads from Morphology through Stopwords.

### 4. Stopwords — `/stopwords`

Implemented in [StopwordsPage.tsx](../frontend/src/pages/StopwordsPage.tsx).

- Offers particles, auxiliaries, and discourse-marker category controls.
- Shows original tokens, removed-token indices, and tokens kept after filtering.
- Displays a meaning-shift warning when filtering may affect Burmese grammatical meaning.
- Re-running analysis uses the selected categories while refreshing the shared pipeline response.
- Navigation leads from POS Tagging through Chunking.

### 5. Chunking — `/chunking`

Implemented in [ChunkingPage.tsx](../frontend/src/pages/ChunkingPage.tsx).

- Renders phrase spans with chunk labels (`NC`, `VC`, `PP`, `OTHER`), text, and token indices.
- Shows BIO tags in a table and uses noun/verb semantic roles for chunk chips.
- Handles empty chunk output explicitly.
- Navigation leads from Stopwords through NER.

### 6. Named Entity Recognition — `/ner`

Implemented in [NerPage.tsx](../frontend/src/pages/NerPage.tsx).

- Displays the normalized sentence and entity cards for `PER`, `LOC`, `ORG`, `TIME`, and `MISC`.
- Includes half-open character offsets and optional confidence scores.
- Shows an explicit no-entities result. The UI does not rely on capitalization to identify Burmese names.
- The final stage links back to the pipeline overview.

## Data Contracts and Services

- [pipeline.ts](../frontend/src/schemas/pipeline.ts) defines Zod schemas for requests, full and stage responses, syllables, word tokens, morphemes, POS tags, stopword results, chunks, entities, and saved analyses. Cross-field checks validate offsets and token references.
- [apiClient.ts](../frontend/src/services/apiClient.ts) validates requests and responses at the API boundary. It exposes `/api/v1/pipeline` plus stage methods. The full pipeline is used by the shared Analyze action to keep every stage synchronized.
- [mockPipeline.ts](../frontend/src/services/mockPipeline.ts) supplies deterministic Burmese example output when no API base URL is configured or a network failure makes the backend unreachable. Invalid payloads and non-network errors are surfaced rather than silently replaced.
- Firebase services isolate curated presets and saved-analysis persistence; local presets remain available without Firebase configuration. NLP inference stays in the API/mock pipeline, not Firestore.
- The backend contract and offset conventions are documented in [SCHEMA.md](../rules/SCHEMA.md).

## Theme, Responsiveness, and Motion

- The visual system uses semantic CSS tokens, light/dark/system themes, Myanmar font fallbacks, generous Myanmar line height, and an expansive responsive workspace. `.tsx` components contain no raw hex or RGB colors.
- The landing page combines the Burmese/English hero, Myanmar motif, quick sentence entry, stage directory, and Burmese NLP foundations strip.
- [motion.css](../frontend/src/styles/motion.css) adds short route transitions, result reveals, chip hover feedback, and stage-card transitions. Stagger delays are capped at seven intervals (196ms).
- [loader.css](../frontend/src/styles/loader.css) and [stage-transition.css](../frontend/src/styles/stage-transition.css) add the loading/transition layer: `.btn-stage-loading` active states (spinner, pulse ring, progress sweep) on the exact clicked control, and `<StageTransitionLoader />` — a full-viewport loading screen (positioned `fixed` at the `AppShell` level, covering the topbar, ActiveSentenceBar, and PipelineStepper) with the rotating tiered-spire emblem, top progress sweep, `Source -> Target` handoff pills, Burmese/English headings, active-sentence preview, and a live three-step checklist per `STAGE_METADATA` in [stageLoader.ts](../frontend/src/constants/stageLoader.ts). The transition window is 2000ms (extendable while analysis runs).
- `PipelineContext` owns the `transition` state (`sourceStageId`, `targetStageId`, `loadingButtonId`, `awaitsAnalysis`); `beginStageTransition` is called by the stepper, stage cards, stage nav, pipeline summaries, and Analyze. Analyze passes `awaitsAnalysis` so the loader persists until the pipeline request settles; new transitions cancel prior timers for safe rapid clicks. `prefers-reduced-motion: reduce` resolves transitions instantly.
- [LoadingLink.tsx](../frontend/src/components/ui/LoadingLink.tsx) wraps stage cards, Previous/Next stage nav, and pipeline summary links with the shared transition behavior.
- [PipelineStepper.tsx](../frontend/src/components/ui/PipelineStepper.tsx) animates the active stage marker and completed connectors.
- `prefers-reduced-motion: reduce` disables animations and transitions, removes stagger delays, and prevents animated navigation from delaying content.
- Motion values and accessibility guidance are recorded in [THEME_SPEC.md](../patterns/THEME_SPEC.md).

## Verification Record

Latest frontend verification:

| Command | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run test` | Passed — 12 tests across 3 files |
| `npm run build` | Passed |
| `git diff --check` | Clean |

The production build reports a non-blocking JavaScript chunk-size warning (about 728 kB minified). React Router also emits v7 future-flag notices during tests; neither prevents the current build or route flow from working.

Flow coverage is in [analysisFlow.test.tsx](../frontend/src/pages/analysisFlow.test.tsx): landing Analyze navigates and runs analysis, pipeline/stage Analyze refreshes in place, and direct stage entry preserves the active sentence. [stageTransition.test.tsx](../frontend/src/pages/stageTransition.test.tsx) covers `.btn-stage-loading` on the clicked control, `StageTransitionLoader` source-to-target targeting (including rapid clicks), and Analyze keeping the loader alive until the pipeline request settles.
