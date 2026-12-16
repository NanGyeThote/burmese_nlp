import { z } from 'zod';

export const pipelineRequestSchema = z.object({
  text: z.string().trim().min(1, 'Enter Burmese text to analyze.'),
  stopwordCategories: z.array(z.string()).optional(),
});

export const syllableTokenSchema = z.object({
  index: z.number().int().nonnegative(),
  text: z.string(),
  start: z.number().int().nonnegative(),
  end: z.number().int().nonnegative(),
});

export const wordTokenSchema = z.object({
  index: z.number().int().nonnegative(),
  text: z.string(),
  syllableIndices: z.array(z.number().int().nonnegative()),
  start: z.number().int().nonnegative(),
  end: z.number().int().nonnegative(),
});

export const morphemePartSchema = z.object({
  text: z.string(),
  role: z.enum(['stem', 'prefix', 'suffix', 'particle']),
  gloss: z.string().optional(),
});

export const morphemeAnalysisSchema = z.object({
  wordIndex: z.number().int().nonnegative(),
  word: z.string(),
  parts: z.array(morphemePartSchema),
});

export const posTagSchema = z.object({
  tokenIndex: z.number().int().nonnegative(),
  word: z.string(),
  tag: z.string(),
  burmeseLabel: z.string(),
  englishLabel: z.string(),
});

export const stopwordResultSchema = z.object({
  removedIndices: z.array(z.number().int().nonnegative()),
  keptTokens: z.array(z.string()),
  meaningShiftWarning: z.boolean(),
  warningReason: z.string().optional(),
});

export const chunkSpanSchema = z.object({
  id: z.string(),
  label: z.enum(['NC', 'VC', 'PP', 'OTHER']),
  text: z.string(),
  startToken: z.number().int().nonnegative(),
  endToken: z.number().int().nonnegative(),
  bioTags: z.array(z.string()),
});

export const namedEntitySpanSchema = z.object({
  id: z.string(),
  label: z.enum(['PER', 'LOC', 'ORG', 'TIME', 'MISC']),
  text: z.string(),
  startChar: z.number().int().nonnegative(),
  endChar: z.number().int().nonnegative(),
  confidence: z.number().min(0).max(1).optional(),
});

export const pipelineResponseSchema = z.object({
  normalizedText: z.string(),
  detectedEncoding: z.enum(['unicode', 'zawgyi_suspected', 'mixed']),
  syllables: z.array(syllableTokenSchema),
  tokens: z.array(wordTokenSchema),
  morphology: z.array(morphemeAnalysisSchema),
  posTags: z.array(posTagSchema),
  stopwords: stopwordResultSchema,
  chunks: z.array(chunkSpanSchema),
  entities: z.array(namedEntitySpanSchema),
}).superRefine((response, context) => {
  const characters = Array.from(response.normalizedText);
  const checkSpan = (text: string, start: number, end: number, path: (string | number)[]) => {
    if (start >= end || end > characters.length || characters.slice(start, end).join('') !== text) {
      context.addIssue({ code: z.ZodIssueCode.custom, path, message: 'Text offsets must identify the matching half-open span.' });
    }
  };
  response.syllables.forEach((item, index) => checkSpan(item.text, item.start, item.end, ['syllables', index]));
  response.tokens.forEach((item, index) => {
    checkSpan(item.text, item.start, item.end, ['tokens', index]);
    if (item.syllableIndices.some((syllableIndex) => syllableIndex >= response.syllables.length)) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['tokens', index, 'syllableIndices'], message: 'Syllable references must exist.' });
    }
  });
  response.morphology.forEach((item, index) => {
    if (!response.tokens[item.wordIndex] || response.tokens[item.wordIndex].text !== item.word) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['morphology', index, 'wordIndex'], message: 'Morphology must reference its matching word token.' });
    }
  });
  response.posTags.forEach((item, index) => {
    if (!response.tokens[item.tokenIndex] || response.tokens[item.tokenIndex].text !== item.word) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['posTags', index, 'tokenIndex'], message: 'POS tags must reference their matching word token.' });
    }
  });
  if (response.stopwords.removedIndices.some((index) => index >= response.tokens.length)) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['stopwords', 'removedIndices'], message: 'Removed token indices must exist.' });
  }
  response.chunks.forEach((chunk, index) => {
    if (chunk.startToken > chunk.endToken || chunk.endToken >= response.tokens.length) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ['chunks', index], message: 'Chunk token spans must be valid and inclusive.' });
    }
  });
  response.entities.forEach((entity, index) => checkSpan(entity.text, entity.startChar, entity.endChar, ['entities', index]));
});

export const tokenizeResponseSchema = z.object({
  normalizedText: z.string(),
  syllables: z.array(syllableTokenSchema),
  tokens: z.array(wordTokenSchema),
});
export const morphologyResponseSchema = z.object({ normalizedText: z.string(), morphology: z.array(morphemeAnalysisSchema) });
export const posResponseSchema = z.object({ normalizedText: z.string(), posTags: z.array(posTagSchema) });
export const stopwordsResponseSchema = z.object({ normalizedText: z.string(), stopwords: stopwordResultSchema });
export const chunkResponseSchema = z.object({ normalizedText: z.string(), chunks: z.array(chunkSpanSchema) });
export const nerResponseSchema = z.object({ normalizedText: z.string(), entities: z.array(namedEntitySpanSchema) });

export const savedAnalysisSchema = z.object({
  id: z.string(),
  text: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  response: pipelineResponseSchema.optional(),
});

export type PipelineRequest = z.infer<typeof pipelineRequestSchema>;
export type PipelineResponse = z.infer<typeof pipelineResponseSchema>;
export type SyllableToken = z.infer<typeof syllableTokenSchema>;
export type WordToken = z.infer<typeof wordTokenSchema>;
export type MorphemePart = z.infer<typeof morphemePartSchema>;
export type MorphemeAnalysis = z.infer<typeof morphemeAnalysisSchema>;
export type PosTagItem = z.infer<typeof posTagSchema>;
export type StopwordResult = z.infer<typeof stopwordResultSchema>;
export type ChunkSpan = z.infer<typeof chunkSpanSchema>;
export type NamedEntitySpan = z.infer<typeof namedEntitySpanSchema>;
export type SavedAnalysis = z.infer<typeof savedAnalysisSchema>;
