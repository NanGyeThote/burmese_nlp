# SCHEMA.md — Data Models, API Contracts & Firestore Rules

## API Endpoints (`/api/v1`)
- `POST /api/v1/pipeline` — Runs normalization and all six NLP stages in sequence.
- `POST /api/v1/tokenize` — Syllable and word segmentation.
- `POST /api/v1/morphology` — Morpheme/particle breakdown and stem/root analysis.
- `POST /api/v1/pos` — Part-of-speech tagging.
- `POST /api/v1/stopwords` — Stopword identification and category-aware filtering.
- `POST /api/v1/chunk` — Shallow phrase chunking (`NC`, `VC`, etc.) and BIO tags.
- `POST /api/v1/ner` — Named entity recognition (`PER`, `LOC`, `ORG`, `TIME`, etc.).

## Core Payload Shapes
- `PipelineRequest`:
  - `text: string` (non-empty Burmese input)
  - `stopwordCategories?: string[]` (optional filter selection)
- `SyllableToken`: `index: number`, `text: string`, `start: number`, `end: number` (zero-based, half-open offsets into `normalizedText`)
- `WordToken`: `index: number`, `text: string`, `syllableIndices: number[]`, `start: number`, `end: number` (same offset convention)
- `MorphemePart`: `text: string`, `role: "stem" | "prefix" | "suffix" | "particle"`, `gloss?: string`
- `MorphemeAnalysis`: `wordIndex: number`, `word: string`, `parts: MorphemePart[]`
- `PosTagItem`: `tokenIndex: number`, `word: string`, `tag: string`, `burmeseLabel: string`, `englishLabel: string`
- `StopwordResult`:
  - `removedIndices: number[]` (word-token indices)
  - `keptTokens: string[]`
  - `meaningShiftWarning: boolean`
  - `warningReason?: string`
- `ChunkSpan`: `id: string`, `label: "NC" | "VC" | "PP" | "OTHER"`, `text: string`, `startToken: number`, `endToken: number` (inclusive word-token indices), `bioTags: string[]`
- `NamedEntitySpan`: `id: string`, `label: "PER" | "LOC" | "ORG" | "TIME" | "MISC"`, `text: string`, `startChar: number`, `endChar: number` (zero-based, half-open offsets into `normalizedText`), `confidence?: number` (0–1)
- `PipelineResponse`:
  - `normalizedText: string`
  - `detectedEncoding: "unicode" | "zawgyi_suspected" | "mixed"`
  - `syllables: SyllableToken[]`
  - `tokens: WordToken[]`
  - `morphology: MorphemeAnalysis[]`
  - `posTags: PosTagItem[]`
  - `stopwords: StopwordResult`
  - `chunks: ChunkSpan[]`
  - `entities: NamedEntitySpan[]`

## Stage Endpoint Responses
Stage endpoints accept the same `PipelineRequest` as `/pipeline` and return `normalizedText` plus their listed stage fields. The frontend validates each response against the matching Zod schema:
- `/tokenize`: `{ normalizedText: string, syllables: SyllableToken[], tokens: WordToken[] }`
- `/morphology`: `{ normalizedText: string, morphology: MorphemeAnalysis[] }`
- `/pos`: `{ normalizedText: string, posTags: PosTagItem[] }`
- `/stopwords`: `{ normalizedText: string, stopwords: StopwordResult }`
- `/chunk`: `{ normalizedText: string, chunks: ChunkSpan[] }`
- `/ner`: `{ normalizedText: string, entities: NamedEntitySpan[] }`

All endpoint text offsets use Unicode code-point offsets in the normalized text; Burmese characters occupy one code point each. Encoding detection returns `unicode`, `zawgyi_suspected`, or `mixed`. The API must return structured validation errors for invalid requests rather than successful empty output.

## Saved Analysis Shape
- `SavedAnalysis`: `id: string`, `text: string`, `createdAt: string` (ISO-8601), `updatedAt: string` (ISO-8601), `response?: PipelineResponse`
- Firestore documents are validated at read/write boundaries. Client reads and writes are restricted to `users/{uid}/analyses/{analysisId}` where the authenticated UID matches `{uid}`; preset writes remain administrative.

## Firestore Collections & Access Rules
- `presets/{presetId}` — Public read (`allow read: if true;`); write restricted to admin/seed scripts. Curated Burmese sample sentences across domains (`news`, `conversation`, `literature`, `entities`).
- `users/{uid}/analyses/{analysisId}` — Private per-user saved analyses (`allow read, write: if request.auth != null && request.auth.uid == uid;`). Stores `text`, `createdAt`, `updatedAt`, and optional cached `PipelineResponse`.