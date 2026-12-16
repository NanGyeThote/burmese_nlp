import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { STAGE_TRANSITION_MS } from '../constants/motion';
import { apiClient } from '../services/apiClient';
import type { PipelineResponse } from '../schemas/pipeline';
import { prefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { PipelineContext, type PipelineStatus, type StageTransitionInfo } from './pipelineStore';

const TRANSITION_POLL_MS = 120;

export function PipelineProvider({ children }: { children: ReactNode }) {
  const [activeSentence, setSentence] = useState('');
  const [response, setResponse] = useState<PipelineResponse | null>(null);
  const [status, setStatus] = useState<PipelineStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [stopwordCategories, setCategories] = useState(['particles']);
  const [transition, setTransition] = useState<StageTransitionInfo | null>(null);
  const requestId = useRef(0);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionAwaitsAnalysis = useRef(false);
  const statusRef = useRef<PipelineStatus>(status);
  statusRef.current = status;

  const endStageTransition = useCallback(() => {
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    transitionTimer.current = null;
    transitionAwaitsAnalysis.current = false;
    setTransition(null);
  }, []);

  // Starting a new transition clears any pending timer, so rapid clicks
  // always resolve to the latest target stage.
  const beginStageTransition = useCallback((
    sourceStageId: string,
    targetStageId: string,
    loadingButtonId: string | null = null,
    awaitsAnalysis = false,
  ) => {
    if (prefersReducedMotion()) return;
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    transitionAwaitsAnalysis.current = awaitsAnalysis;
    setTransition({ sourceStageId, targetStageId, loadingButtonId, awaitsAnalysis });
    const tick = () => {
      if (transitionAwaitsAnalysis.current && statusRef.current === 'loading') {
        transitionTimer.current = setTimeout(tick, TRANSITION_POLL_MS);
        return;
      }
      endStageTransition();
    };
    transitionTimer.current = setTimeout(tick, STAGE_TRANSITION_MS);
  }, [endStageTransition]);

  useEffect(() => () => {
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
  }, []);

  const setActiveSentence = useCallback((text: string) => {
    requestId.current += 1;
    setSentence(text);
    setResponse(null);
    setError(null);
    setStatus('idle');
  }, []);

  const setStopwordCategories = useCallback((categories: string[]) => {
    requestId.current += 1;
    setCategories(categories);
    setStatus(response ? 'ready' : 'idle');
  }, [response]);

  const analyze = useCallback(async (text = activeSentence) => {
    const submittedText = text.trim();
    setSentence(submittedText);
    if (!submittedText) {
      requestId.current += 1;
      setResponse(null);
      setError(null);
      setStatus('idle');
      return;
    }
    const currentRequest = ++requestId.current;
    setStatus('loading');
    setError(null);
    try {
      const nextResponse = await apiClient.runPipeline({ text: submittedText, stopwordCategories });
      if (currentRequest !== requestId.current) return;
      setResponse(nextResponse);
      setStatus('ready');
    } catch (cause) {
      if (currentRequest !== requestId.current) return;
      const message = cause instanceof Error ? cause.message : 'Unexpected pipeline error.';
      setError(message);
      setStatus('error');
    }
  }, [activeSentence, stopwordCategories]);

  const value = useMemo(() => ({
    activeSentence,
    response,
    status,
    error,
    stopwordCategories,
    transition,
    setActiveSentence,
    setStopwordCategories,
    analyze,
    beginStageTransition,
  }), [activeSentence, response, status, error, stopwordCategories, transition, setActiveSentence, setStopwordCategories, analyze, beginStageTransition]);

  return <PipelineContext.Provider value={value}>{children}</PipelineContext.Provider>;
}
