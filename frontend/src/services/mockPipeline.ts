import {
  pipelineRequestSchema,
  pipelineResponseSchema,
  type PipelineRequest,
  type PipelineResponse,
} from '../schemas/pipeline';

export const sampleSentence = 'မောင်မောင်သည် ရန်ကုန်မြို့တွင် စာအုပ်ကို ဖတ်ရှုခဲ့သည်။';

const sampleSyllables: Record<string, string[]> = {
  'မောင်မောင်': ['မောင်', 'မောင်'],
  'သည်': ['သည်'],
  'ရန်ကုန်မြို့တွင်': ['ရန်', 'ကုန်', 'မြို့', 'တွင်'],
  'စာအုပ်ကို': ['စာ', 'အုပ်', 'ကို'],
  'ဖတ်ရှုခဲ့သည်။': ['ဖတ်', 'ရှု', 'ခဲ့', 'သည်။'],
};

function codePointOffset(text: string, index: number) {
  return Array.from(text.slice(0, index)).length;
}

function getWordTokens(text: string, syllables: PipelineResponse['syllables']) {
  let cursor = 0;
  const words = text === sampleSentence
    ? ['မောင်မောင်', 'သည်', 'ရန်ကုန်မြို့တွင်', 'စာအုပ်ကို', 'ဖတ်ရှုခဲ့သည်။']
    : text.split(/\s+/u).filter(Boolean);
  return words.map((word, index) => {
    const start = text.indexOf(word, cursor);
    const end = start + word.length;
    cursor = end;
    const syllableIndices: number[] = [];
    const parts = text === sampleSentence ? sampleSyllables[word] ?? [word] : [word];
    let syllableCursor = start;
    for (const part of parts) {
      const partStart = text.indexOf(part, syllableCursor);
      const resolvedStart = partStart < 0 ? syllableCursor : partStart;
      const resolvedEnd = Math.min(end, resolvedStart + part.length);
      syllableIndices.push(syllables.length);
      syllables.push({
        index: syllables.length,
        text: text.slice(resolvedStart, resolvedEnd),
        start: codePointOffset(text, resolvedStart),
        end: codePointOffset(text, resolvedEnd),
      });
      syllableCursor = resolvedEnd;
    }
    return { index, text: word, syllableIndices, start: codePointOffset(text, start), end: codePointOffset(text, end) };
  });
}

export function buildMockPipeline(request: PipelineRequest): PipelineResponse {
  const { text, stopwordCategories = ['particles'] } = pipelineRequestSchema.parse(request);
  const syllables: PipelineResponse['syllables'] = [];
  const tokens = getWordTokens(text, syllables);
  const knownSample = text === sampleSentence;
  const sampleParts: Record<string, PipelineResponse['morphology'][number]['parts']> = {
    'မောင်မောင်': [{ text: 'မောင်မောင်', role: 'stem', gloss: 'personal name' }],
    'သည်': [{ text: 'သည်', role: 'particle', gloss: 'topic / subject marker' }],
    'ရန်ကုန်မြို့တွင်': [
      { text: 'ရန်ကုန်မြို့', role: 'stem', gloss: 'Yangon city' },
      { text: 'တွင်', role: 'particle', gloss: 'locative marker' },
    ],
    'စာအုပ်ကို': [
      { text: 'စာအုပ်', role: 'stem', gloss: 'book' },
      { text: 'ကို', role: 'particle', gloss: 'object marker' },
    ],
    'ဖတ်ရှုခဲ့သည်။': [
      { text: 'ဖတ်ရှု', role: 'stem', gloss: 'read' },
      { text: 'ခဲ့', role: 'suffix', gloss: 'past aspect' },
      { text: 'သည်။', role: 'particle', gloss: 'sentence-final marker' },
    ],
  };
  const morphology = tokens.map((token) => {
    if (text === sampleSentence && sampleParts[token.text]) {
      return { wordIndex: token.index, word: token.text, parts: sampleParts[token.text] };
    }
    const role = token.text === 'သည်' ? 'particle' : 'stem';
    const gloss = role === 'particle' ? 'sentence marker' : undefined;
    return {
      wordIndex: token.index,
      word: token.text,
      parts: [{ text: token.text, role, ...(gloss ? { gloss } : {}) }],
    };
  });
  const labelByWord: Record<string, [string, string, string]> = {
    'မောင်မောင်': ['PROPN', 'နာမ်', 'Proper noun'],
    'သည်': ['PART', 'ဝါကျအမှတ်', 'Sentence particle'],
    'ရန်ကုန်မြို့တွင်': ['NOUN+POSTP', 'နေရာပြနာမ်', 'Locative noun'],
    'စာအုပ်ကို': ['NOUN+PART', 'အရာဝတ္ထု', 'Object noun'],
    'ဖတ်ရှုခဲ့သည်။': ['VERB', 'ကြိယာ', 'Verb phrase'],
  };
  const posTags = tokens.map((token) => {
    const [tag, burmeseLabel, englishLabel] = knownSample
      ? labelByWord[token.text] ?? ['NOUN', 'နာမ်', 'Noun']
      : ['TOKEN', 'စကားလုံး', 'Token'];
    return { tokenIndex: token.index, word: token.text, tag, burmeseLabel, englishLabel };
  });
  const removedIndices = stopwordCategories.includes('particles')
    ? tokens.filter((token) => token.text === 'သည်').map((token) => token.index)
    : [];
  const chunkRanges: Array<{ start: number; end: number; label: 'NC' | 'VC' | 'PP' | 'OTHER' }> = knownSample
    ? [{ start: 0, end: 0, label: 'NC' }, { start: 1, end: 1, label: 'OTHER' }, { start: 2, end: 3, label: 'NC' }, { start: 4, end: 4, label: 'VC' }]
    : tokens.map((token, index) => ({ start: index, end: index, label: token.text.startsWith('ဖတ်') ? 'VC' as const : 'NC' as const }));
  const chunks = chunkRanges.map(({ start, end, label }, index) => ({
    id: `chunk-${index}`,
    label,
    text: tokens.slice(start, end + 1).map((token) => token.text).join(' '),
    startToken: start,
    endToken: end,
    bioTags: Array.from({ length: end - start + 1 }, (_, offset) => `${offset === 0 ? 'B' : 'I'}-${label}`),
  }));
  const entities: PipelineResponse['entities'] = [];
  if (knownSample) {
    const personStart = codePointOffset(text, text.indexOf('မောင်မောင်'));
    const placeStart = codePointOffset(text, text.indexOf('ရန်ကုန်မြို့'));
    entities.push(
      { id: 'entity-person-1', label: 'PER', text: 'မောင်မောင်', startChar: personStart, endChar: personStart + 'မောင်မောင်'.length, confidence: 0.96 },
      { id: 'entity-location-1', label: 'LOC', text: 'ရန်ကုန်မြို့', startChar: placeStart, endChar: placeStart + 'ရန်ကုန်မြို့'.length, confidence: 0.91 },
    );
  }
  return pipelineResponseSchema.parse({
    normalizedText: text,
    detectedEncoding: 'unicode',
    syllables,
    tokens,
    morphology,
    posTags,
    stopwords: {
      removedIndices,
      keptTokens: tokens.filter((token) => !removedIndices.includes(token.index)).map((token) => token.text),
      meaningShiftWarning: removedIndices.length > 0,
      ...(removedIndices.length ? { warningReason: 'Removing grammatical particles can change emphasis and sentence structure.' } : {}),
    },
    chunks,
    entities,
  });
}
