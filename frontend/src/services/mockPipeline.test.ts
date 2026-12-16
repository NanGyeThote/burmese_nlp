import { describe, expect, it } from 'vitest';
import { pipelineResponseSchema } from '../schemas/pipeline';
import { buildMockPipeline, sampleSentence } from './mockPipeline';

describe('mock Burmese pipeline', () => {
  it('returns connected token, syllable, and entity offsets for the sample sentence', () => {
    const result = buildMockPipeline({ text: sampleSentence });

    expect(result.tokens.map((token) => token.text)).toContain('ရန်ကုန်မြို့တွင်');
    expect(result.syllables.length).toBeGreaterThan(result.tokens.length);
    expect(result.tokens.every((token) => token.syllableIndices.every((index) => result.syllables[index]))).toBe(true);
    expect(result.entities.map((entity) => entity.text)).toEqual(['မောင်မောင်', 'ရန်ကုန်မြို့']);
    for (const entity of result.entities) {
      expect(Array.from(result.normalizedText).slice(entity.startChar, entity.endChar).join('')).toBe(entity.text);
    }
    expect(pipelineResponseSchema.safeParse(result).success).toBe(true);
  });

  it('respects disabled stopword categories and handles empty recognized spans', () => {
    const result = buildMockPipeline({ text: sampleSentence, stopwordCategories: [] });

    expect(result.stopwords.removedIndices).toEqual([]);
    expect(result.stopwords.meaningShiftWarning).toBe(false);
    expect(buildMockPipeline({ text: 'မင်္ဂလာပါ။' }).entities).toEqual([]);
  });

  it('uses code-point offsets and rejects mismatched entity spans', () => {
    const result = buildMockPipeline({ text: '🙂မောင်မောင်' });
    const characters = Array.from(result.normalizedText);

    expect(characters.slice(result.tokens[0].start, result.tokens[0].end).join('')).toBe(result.tokens[0].text);
    const invalid = {
      ...result,
      entities: [{ id: 'bad-span', label: 'PER' as const, text: 'မောင်မောင်', startChar: 0, endChar: 1 }],
    };
    expect(pipelineResponseSchema.safeParse(invalid).success).toBe(false);
  });
});
