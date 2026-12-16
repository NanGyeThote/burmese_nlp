import { ArrowRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getStageMeta } from '../../constants/stageLoader';
import type { StageTransitionInfo } from '../../context/pipelineStore';
import { usePipeline } from '../../context/usePipeline';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { MyanmarMotif } from './MyanmarMotif';

const EXIT_FADE_MS = 160;
const STEP_INTERVAL_MS = 190;

interface StageTransitionLoaderProps {
  transition: StageTransitionInfo | null;
}

/**
 * Full-viewport loading screen shown while the pipeline outlet swaps stages.
 * Rendered as a direct child of AppShell (outside page-wrap) with position:
 * fixed; z-index: 100 so it covers the entire viewport including the topbar,
 * ActiveSentenceBar, and PipelineStepper. It keeps a snapshot of the last
 * transition so it can fade out after the context clears it, and it animates
 * a three-step live checklist for the target stage.
 */
export function StageTransitionLoader({ transition }: StageTransitionLoaderProps) {
  const { activeSentence } = usePipeline();
  const reducedMotion = usePrefersReducedMotion();
  const [snapshot, setSnapshot] = useState<StageTransitionInfo | null>(transition);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (transition) {
      setSnapshot(transition);
      setExiting(false);
      return;
    }
    if (!snapshot) return;
    setExiting(true);
    const timer = window.setTimeout(() => {
      setSnapshot(null);
      setExiting(false);
    }, EXIT_FADE_MS);
    return () => window.clearTimeout(timer);
  }, [transition, snapshot]);

  const sourceId = snapshot?.sourceStageId ?? '';
  const targetId = snapshot?.targetStageId ?? '';
  const source = sourceId ? getStageMeta(sourceId) : null;
  const target = targetId ? getStageMeta(targetId) : null;
  const stepCount = target?.steps.length ?? 0;
  const [doneCount, setDoneCount] = useState(0);

  useEffect(() => {
    if (!sourceId || !targetId) {
      setDoneCount(0);
      return;
    }
    if (reducedMotion) {
      setDoneCount(stepCount);
      return;
    }
    setDoneCount(0);
    let count = 0;
    const interval = window.setInterval(() => {
      count += 1;
      setDoneCount(count);
      if (count >= stepCount) window.clearInterval(interval);
    }, STEP_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [sourceId, targetId, reducedMotion, stepCount]);

  if (!snapshot || !source || !target) return null;

  const sentence = activeSentence.trim();

  return (
    <div
      className={`stage-transition-loader${exiting ? ' is-exit' : ''}`}
      role="status"
      aria-live="polite"
      data-stage={target.id}
    >
      <div className="stage-loader-card">
        <div className="stage-loader-progress" aria-hidden="true"><span /></div>
        <MyanmarMotif className="stage-loader-emblem" />
        <div className="stage-loader-handoff">
          {source.id !== target.id && <span className="handoff-pill">{source.english}</span>}
          {source.id !== target.id && <ArrowRight size={14} aria-hidden="true" />}
          <span className="handoff-pill handoff-pill-target">{target.english}</span>
        </div>
        <p className="stage-loader-burmese myanmar">{target.burmese}</p>
        <h2 className="stage-loader-title">{target.english}</h2>
        <p className="stage-loader-sentence myanmar" title={sentence || undefined}>
          {sentence || 'No active sentence'}
        </p>
        <ol className="stage-loader-steps">
          {target.steps.map((step, index) => (
            <li
              key={step}
              className={index < doneCount ? 'is-done' : index === doneCount ? 'is-active' : ''}
            >
              {index < doneCount
                ? <Check size={13} aria-hidden="true" />
                : index === doneCount
                  ? <span className="spinner spinner-sm" aria-hidden="true" />
                  : <span className="step-dot" aria-hidden="true" />}
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
