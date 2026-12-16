# RESOURCE.md — Reference Repositories, Research & Burmese NLP Resources

This document records reference repositories, empirical Burmese NLP research patterns, and practical integration notes for the **Burmese NLP Linguistic Lab** across its six pipeline stages (`Tokenization`, `Morphology`, `POS Tagging`, `Stopwords`, `Chunking`, `NER`).

## 1. Core Reference Repositories
- **`myWord` (`https://github.com/ye-kyaw-thu/myWord`)**: Burmese syllable, word, sub-word, and phrase segmentation toolkit. Uses regular-expression syllable breaking (`syl_segment.py`) over Myanmar Unicode ranges (`က-အ`, `အသတ်` / subscript markers, punctuation/digits/Latin boundaries) and dictionary/unigram/bigram + Viterbi word segmentation.
- **`myPOS` (`https://github.com/ye-kyaw-thu/myPOS`)**: Myanmar Part-of-Speech (POS) corpus and tagset reference for Burmese NLP research and development.
- **Related Burmese NLP Resources by Ye Kyaw Thu / Lab**:
  - `sylbreak` (`https://github.com/ye-kyaw-thu/sylbreak`) — Syllable segmentation for Myanmar.
  - `myG2P` (`https://github.com/ye-kyaw-thu/myG2P`) — Grapheme-to-phoneme conversion dictionary supporting ASR/TTS and pronunciation/syllable work.
  - `SCRDR_tutorial` (`https://github.com/ye-kyaw-thu/SCRDR_tutorial`) — Ripple-Down Rules / rule-based structured knowledge and sequence/tagging tutorials.

## 2. Research Findings Across Burmese NLP Topics
- **Encoding & Script Normalization**: Burmese text frequently appears in legacy Zawgyi or mixed/unnormalized encodings alongside standard Unicode. Preprocessing and encoding detection/normalization are essential before segmentation or downstream models so character/syllable boundaries do not break.
- **Tokenization (Syllable & Word Segmentation)**: Because Burmese lacks whitespace between words, pipelines typically split sentences (often delimited by `။`) into **syllables** first and then group syllables into **words** or phrases using dictionary/n-gram/Viterbi, HMM, CRF, or neural sequence models.
- **Morphological Analysis**: Burmese is agglutinative/isolating with rich syllable combinations, compounding (e.g., simple, complex, and reduplicative word formations), nominalizations, and grammatical particles. Research shows that pairing morphological analysis/rules with word segmentation and tagging reduces out-of-vocabulary (OOV) errors.
- **POS Tagging**: Approaches range from rule-based and HMM/Viterbi or CRF sequence taggers to joint segmentation + POS tagging and neural/transformer models. Tagsets vary from compact grammatical categories (noun, pronoun, adjective, verb, adverb, post-positional marker, particle, conjunction, interjection) to expanded tagsets with dozens of fine-grained lexical/marker tags.
- **Stopword Removal**: High-frequency function words, particles, and markers are filtered in bag-of-words / IR / classification pipelines, though care is needed because stripping negation, modal/tense markers, or functional particles can alter sentence meaning or affect boundary heuristics.
- **Chunking & Syntactic Structure**: Shallow phrase grouping (such as noun chunks, verb chunks, and post-positional/clause phrases) bridges token/POS sequences and deeper syntactic/dependency/constituency parsing, though omitted markers in casual Burmese remain a practical challenge.
- **Named Entity Recognition (NER)**: Burmese NER lacks capitalization cues and space-delimited word boundaries, making syllable/word boundary handling, gazetteers/lexicons, and sequence/joint models (such as CRF or neural sequence labelers) key for extracting `PER`, `LOC`, `ORG`, `TIME`, and domain entities.

## 3. How Coding Agents Should Use These Resources
- **Reference & Align Contracts**: Check `myWord` and `myPOS` when designing `/api/v1/tokenize` and `/api/v1/pos` schemas, tag legends, and test fixtures so tag codes and segmentation concepts stay grounded in Burmese NLP conventions.
- **Isolate via Adapters**: Wrap external tools, corpora, or pretrained models in adapter modules inside `backend/services/` with clean fallbacks when optional dependencies or local data files are absent.
- **Respect Licenses & Repo Hygiene**: If vendoring or cloning external repos/datasets locally (e.g., under `backend/external/` or `backend/models/`), ignore large artifacts in `.gitignore` and preserve original repository licenses and attributions.