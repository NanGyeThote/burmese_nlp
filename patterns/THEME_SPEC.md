# THEME_SPEC.md — Burmese-Driven Modern Minimalism

## 1. Visual & UX Direction
- **Editorial Burmese Identity:** The interface should feel specific to Burmese language and craft, not like a generic dashboard with a different color palette. Pair an editorial reading rhythm with layered paper surfaces, Myanmar script labels, architectural framing, and a small set of original geometric motifs.
- **UX-Efficient:** Low cognitive load across six interconnected NLP views (`Tokenization`, `Morphology`, `POS Tagging`, `Stopwords`, `Chunking`, `NER`). Users enter a Burmese sentence once, inspect each stage cleanly, and move forward or backward through the pipeline without losing context.
- **Burmese-Driven Restraint:** Use warm handmade-paper and thanaka-like neutrals with lacquer vermilion, jade, and indigo accents. Favor quiet contrast, generous whitespace, and `1px` hairlines; ornament is purposeful and limited to identity, section framing, and navigation.
- **Original Geometric Motif:** Use an abstract tiered-spire / roofline silhouette with circular and diamond geometry as a recurring visual signature. Keep it as line art or a faint surface pattern; do not use stock pagoda photos, flags, or dense ornamental wallpaper.
- **Visual Hierarchy:** The overview may use a more expressive hero composition; stage views stay analytical but inherit the same framing, script labels, decorative rules, and paper-like surfaces. Distinction must come from layout, geometry, material, and typography as well as color.

---

## 2. Theme Modes
The application supports three theme modes managed via `data-theme` on `<html>` (or resolved from OS preference when set to `system`):
- `light` (default)
- `dark`
- `system` (tracks `prefers-color-scheme: dark`)

---

## 3. Color Tokens (Primitive -> Semantic)
Components must **never** hardcode raw hex or `rgb()` values in `.tsx` files. Define primitive values in `src/styles/primitives.css` and map them to semantic variables in `src/styles/tokens.css`.

### Core Surface, Text & Border Tokens
| Semantic Token | Purpose | Light Mode Role | Dark Mode Role |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | Primary app background | Warm alabaster / soft sand | Deep charcoal-slate |
| `--bg-surface` | Cards, stage panels, tables | Crisp warm white / stone | Elevated dark slate |
| `--bg-elevated` | Sticky sentence bar, active pills, popovers | Subtle ivory / raised surface | Higher-contrast dark surface |
| `--text-primary` | Main headings, Burmese prose, active tokens | Deep ink / near-black | Soft warm off-white |
| `--text-secondary` | Descriptions, labels, glosses | Muted charcoal-gray | Muted cool/warm gray |
| `--text-muted` | Indices, timestamps, secondary hints | Soft neutral gray | Low-glare gray |
| `--border-subtle` | `1px` structural dividers and outlines | Hairline warm gray | Hairline dark border |
| `--accent-primary` | Primary CTA, active pipeline step, focus ring | Restrained Myanmar jade / vermilion | Luminous jade / warm amber-vermilion |
| `--accent-lacquer` | Identity mark, hero frame, key divider | Lacquer vermilion | Soft vermilion |
| `--accent-gold` | Motif linework, stage numbering, fine borders | Muted pagoda-gold | Warm muted gold |
| `--accent-indigo` | Secondary labels and informational roles | Burmese indigo | Soft indigo |
| `--status-warning` | Zawgyi alert, stopword meaning-shift warning | Muted amber-ochre | Controlled warm amber |
| `--status-error` | API/validation error banner | Restrained crimson | Softened coral-red |

### Shared NLP Semantic Role Tokens
Reuse these tokens across all six topic pages so a grammatical role or NLP span keeps a consistent visual identity throughout the pipeline:
- `--nlp-syllable` — Syllable boundary & segment highlight
- `--nlp-word` — Word token boundary highlight
- `--nlp-stem` — Root / base stem in morphological analysis
- `--nlp-affix` — Prefix, suffix, or grammatical particle (`အ-`, `များ`, postpositional markers)
- `--nlp-pos-noun` — Nominal / Noun Chunk (`NC`) role
- `--nlp-pos-verb` — Verbal / Verb Chunk (`VC`) role
- `--nlp-pos-modifier` — Adjective / adverb / particle modifier role
- `--nlp-stopword` — Filtered stopword / function token
- `--nlp-entity` — Named entity span (`PER`, `LOC`, `ORG`, `TIME`, `MISC`)

---

## 4. Typography & Myanmar Script Ergonomics
- **Myanmar Script Stack:** `"Padauk", "Noto Sans Myanmar", "Myanmar Text", sans-serif`
- **Latin UI Stack:** `"Inter", system-ui, -apple-system, sans-serif`
- **Monospace / BIO / JSON Stack:** `"JetBrains Mono", ui-monospace, SFMono-Regular, monospace`
- **Line Height & Vertical Clearance:**
  - Myanmar script uses stacked consonants (` consonants + virama/medial`), above/below vowels, `အသတ်`, and tone marks that extend vertically beyond Latin ascenders/descenders.
  - Set `line-height: 1.9` (never below `1.8`) for Burmese body text and token chips.
  - Add generous vertical padding (`padding-block: 6px` to `10px`) on Burmese inputs, chips, and table cells so diacritics never clip or collide with adjacent lines or borders.
- **Burmese Display Labels:** Use short Myanmar script labels in the brand and page eyebrow, paired with English UI text. Burmese labels must use the Myanmar font stack and must not be used as tiny, low-contrast decoration.

---

## 5. Material, Motif & Surface Treatment
- **Paper texture:** Use a very low-contrast, token-based dot or fiber pattern on the page canvas, not an image background. Keep body copy and analytical tables on clean surfaces.
- **Architectural framing:** Use the original Myanmar motif in the brand seal and overview hero. Repeat its tier/arch geometry subtly in dividers, stage headers, and navigation; avoid placing a large illustration on every page.
- **Lacquer / gold details:** Reserve vermilion and gold for thin rules, small highlights, and selected states. Do not turn large content areas into saturated color blocks.
- **Light and dark parity:** Motifs, texture, borders, and paper surfaces must remain subtle and legible in all three theme modes.

---

## 6. Spacing, Shape & Elevation
- **Spacing Scale:** `4px` base (`--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-6: 24px`, `--space-8: 32px`, `--space-12: 48px`).
- **Container Width:** The application shell, landing-page sections, and multi-column stage views should use the available viewport width up to `1600px`, with responsive horizontal padding (`clamp(16px, 4.5vw, 72px)`). Do not use narrow centered dashboard containers for the main workspace.
- **Reading Width:** Keep long explanatory copy at a comfortable measure (roughly `60–75` Latin characters per line), but let token streams, data tables, stage directories, and multi-column analysis surfaces use the full content grid. Burmese prose and chips retain `line-height >= 1.9` and wrap without clipping.
- **Responsive Grids:** Use three-column landing directories and foundations strips on wide screens, collapse to two columns at tablet widths, and one column on narrow mobile screens. Keep stage output columns fluid instead of imposing a narrow page max-width.
- **Border Radius:**
  - Chips, tags, inputs, and buttons: `6px` (`--radius-sm`) or `8px` (`--radius-md`)
  - Cards and stage containers: `12px` (`--radius-lg`)
  - Stepper badges and status pills: `9999px` (`--radius-pill`)
- **Elevation:** Prefer `1px solid var(--border-subtle)` over heavy drop shadows; use subtle shadows only on floating popovers, drawers, or sticky bars when scrolled.

---

## 7. Motion & Reduced Motion
- Define motion values in `src/styles/primitives.css`; do not hardcode durations or easing curves in components.
- Keep interaction transitions and route/result reveals between `150ms` and `250ms`, using a calm ease-out curve and small translations (about `6px`) rather than large movement or spring effects.
- Animate route changes, active step/connector progress, and result updates only where they clarify state. Stagger result chips and spans by `28ms`, capped at seven intervals (`196ms`) so long sentences are not held back.
- Use `@media (prefers-reduced-motion: reduce)` to remove translation, stagger delays, and non-essential transitions/animations. Reduced-motion mode must not delay access to pipeline output or navigation.
- Motion is decorative feedback only: all routes, loading/error/ready states, and stage actions remain usable without animation.

### Loading & Stage-Transition Motion
- **Transition window:** `--motion-transition: 2000ms` (JS mirror: `STAGE_TRANSITION_MS` in `src/constants/motion.ts`) is the canonical stage-change window. `STAGE_TRANSITION_FADE_MS` (160ms) covers the loader fade-out. Loader loop tokens: `--motion-loader-cycle: 1200ms` (skeleton shimmer, Burmese label breathe), `--motion-sweep: 900ms` (progress sweeps), `--motion-emblem: 9s` (emblem rotation).
- **`<StageTransitionLoader />` (`src/components/ui/StageTransitionLoader.tsx`, styles in `src/styles/stage-transition.css`):** a full-viewport loading screen rendered as a direct child of `<AppShell />` (inside `.app-shell`, outside `.page-wrap`) with `position: fixed; z-index: 100`. It covers the entire viewport including the topbar, ActiveSentenceBar, and PipelineStepper. It shows the rotating tiered-spire `MyanmarMotif` emblem, a top progress sweep, `Source Stage -> Target Stage` handoff pills, Burmese + English target-stage headings, a two-line preview of the active sentence, and a live three-step sub-step checklist driven by `STAGE_METADATA` (`src/constants/stageLoader.ts`). It keeps a snapshot for a short fade-out after the transition clears.
- **Transition state:** `PipelineContext` exposes `transition` (`sourceStageId`, `targetStageId`, `loadingButtonId`, `awaitsAnalysis`) and `beginStageTransition(...)`. Every stage control — `<PipelineStepper />` links, landing stage cards, `Previous Stage`, `Pass Output to Next Stage ->`, pipeline summaries, and `Analyze` — begins a transition on click; `awaitsAnalysis` keeps the loader alive until the pipeline request settles, whichever is longer. Starting a new transition clears prior timers, so rapid clicks always resolve to the latest target.
- **`.btn-stage-loading` contract:** the specific clicked control gets the `btn-stage-loading` class plus `.spinner-sm` and a `.loading-sweep` bar — never every button at once. `loadingButtonId` is unique per control (`stepper:<path>`, `card:<path>`, `stage-nav:<path>:<dir>`, `summary:<path>`, `analyze`, `explore-pipeline`). Styles live in `src/styles/loader.css` and use semantic tokens only.
- **Keyframes** (in `src/styles/loader.css` and `src/styles/stage-transition.css`): `loader-fade-in`, `loader-card-in`, `loader-sweep-x`, `loader-breathe`, `emblem-rotate`, `skeleton-shimmer`, `sweep-slide`, `step-link-sweep`, `loading-pulse`.
- **Reduced motion:** `prefers-reduced-motion: reduce` skips the transition entirely for an instant swap, and the global motion reset removes all loader animation.

---

## 8. Core UI & NLP Primitives
Build and reuse these components instead of duplicating layout or token-rendering logic across pages:
1. `<AppShell />` — Top header (app title, theme selector `light | dark | system`, auth button), `<ActiveSentenceBar />`, `<PipelineStepper />`, and routed stage view.
2. `<ActiveSentenceBar />` — Shared Burmese text input, sample preset selector, Zawgyi warning indicator, and `Analyze` button.
3. `<PipelineStepper />` — Connected 6-stage navigation bar (`Tokenization` $\rightarrow$ `Morphology` $\rightarrow$ `POS Tagging` $\rightarrow$ `Stopwords` $\rightarrow$ `Chunking` $\rightarrow$ `NER`) plus overview access.
4. `<BurmeseTokenChip />` — Renders a Burmese token/span with optional semantic role color, tag label, click selection, and tooltip/metadata.
5. `<StageContainer />` — Consistent wrapper providing stage description, `loading` / `empty` / `error` / `ready` states, and `Previous Stage` / `Pass Output to Next Stage ->` navigation.