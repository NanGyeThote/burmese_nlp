import { useContext } from 'react';
import { PipelineContext } from './pipelineStore';

export function usePipeline() {
  const context = useContext(PipelineContext);
  if (!context) throw new Error('usePipeline must be used within PipelineProvider.');
  return context;
}
