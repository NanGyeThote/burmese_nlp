import { createContext } from 'react';
import type { PipelineResponse } from '../schemas/pipeline';

export type PipelineStatus = 'idle' | 'loading' | 'error' | 'ready';

export interface StageTransitionInfo {
  sourceStageId: string;
  targetStageId: string;
  loadingButtonId: string | null;
  awaitsAnalysis: boolean;
}

export interface PipelineContextValue {
  activeSentence: string;
  response: PipelineResponse | null;
  status: PipelineStatus;
  error: string | null;
  stopwordCategories: string[];
  transition: StageTransitionInfo | null;
  setActiveSentence: (text: string) => void;
  setStopwordCategories: (categories: string[]) => void;
  analyze: (text?: string) => Promise<void>;
  beginStageTransition: (
    sourceStageId: string,
    targetStageId: string,
    loadingButtonId?: string | null,
    awaitsAnalysis?: boolean,
  ) => void;
}

export const PipelineContext = createContext<PipelineContextValue | null>(null);
