import {
  chunkResponseSchema,
  morphologyResponseSchema,
  nerResponseSchema,
  pipelineRequestSchema,
  pipelineResponseSchema,
  posResponseSchema,
  stopwordsResponseSchema,
  tokenizeResponseSchema,
  type PipelineRequest,
  type PipelineResponse,
} from '../schemas/pipeline';
import { buildMockPipeline } from './mockPipeline';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/u, '') ?? '';

async function postJson(path: string, payload: PipelineRequest): Promise<unknown> {
  const response = await fetch(`${apiBaseUrl}/api/v1${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`NLP service returned ${response.status} for ${path}.`);
  }
  return response.json() as Promise<unknown>;
}

async function withNetworkFallback<T>(
  path: string,
  payload: PipelineRequest,
  parse: (data: unknown) => T,
  fallback: (mock: PipelineResponse) => unknown,
): Promise<T> {
  const request = pipelineRequestSchema.parse(payload);
  let data: unknown;
  if (!apiBaseUrl) {
    if (import.meta.env.DEV) console.info('VITE_API_BASE_URL is unset; using deterministic mock pipeline.', { path });
    return parse(fallback(buildMockPipeline(request)));
  }
  try {
    data = await postJson(path, request);
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    if (import.meta.env.DEV) console.info('NLP API unavailable; using deterministic mock pipeline.', { path });
    data = fallback(buildMockPipeline(request));
  }
  return parse(data);
}

export const apiClient = {
  runPipeline(payload: PipelineRequest) {
    return withNetworkFallback('/pipeline', payload, (data) => pipelineResponseSchema.parse(data), (mock) => mock);
  },
  tokenize(payload: PipelineRequest) {
    return withNetworkFallback('/tokenize', payload, (data) => tokenizeResponseSchema.parse(data), (mock) => ({ normalizedText: mock.normalizedText, syllables: mock.syllables, tokens: mock.tokens }));
  },
  morphology(payload: PipelineRequest) {
    return withNetworkFallback('/morphology', payload, (data) => morphologyResponseSchema.parse(data), (mock) => ({ normalizedText: mock.normalizedText, morphology: mock.morphology }));
  },
  pos(payload: PipelineRequest) {
    return withNetworkFallback('/pos', payload, (data) => posResponseSchema.parse(data), (mock) => ({ normalizedText: mock.normalizedText, posTags: mock.posTags }));
  },
  stopwords(payload: PipelineRequest) {
    return withNetworkFallback('/stopwords', payload, (data) => stopwordsResponseSchema.parse(data), (mock) => ({ normalizedText: mock.normalizedText, stopwords: mock.stopwords }));
  },
  chunk(payload: PipelineRequest) {
    return withNetworkFallback('/chunk', payload, (data) => chunkResponseSchema.parse(data), (mock) => ({ normalizedText: mock.normalizedText, chunks: mock.chunks }));
  },
  ner(payload: PipelineRequest) {
    return withNetworkFallback('/ner', payload, (data) => nerResponseSchema.parse(data), (mock) => ({ normalizedText: mock.normalizedText, entities: mock.entities }));
  },
};
