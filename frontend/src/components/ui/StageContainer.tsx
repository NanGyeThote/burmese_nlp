import { AlertCircle, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import type { PipelineStatus } from '../../context/pipelineStore';
import { stages } from '../../constants/stages';
import { getStageMetaByPath } from '../../constants/stageLoader';
import { LoadingLink } from './LoadingLink';
import { StageLoaderBlocks } from './StageLoaderBlocks';

interface StageContainerProps {
  stageIndex: number;
  status: PipelineStatus;
  error?: string | null;
  onRetry: () => void;
  children: ReactNode;
}

export function StageContainer({ stageIndex, status, error, onRetry, children }: StageContainerProps) {
  const stage = stages[stageIndex];
  const previous = stageIndex > 0 ? stages[stageIndex - 1] : null;
  const next = stages[stageIndex + 1];
  const loaderBlocks = getStageMetaByPath(stage.path).blocks;
  return (
    <section className="stage-card" aria-labelledby="stage-title">
      <header className="stage-card-header">
        <div>
          <span className="eyebrow">Stage {String(stageIndex + 1).padStart(2, '0')} / 06</span>
          <h2 id="stage-title">{stage.title}</h2>
          <p>{stage.description}</p>
        </div>
        {status === 'ready' && <span className="tag">Ready</span>}
      </header>
      <div className="stage-card-body">
        {status === 'loading' ? (
          <div className="state-panel" role="status">
            <span className="spinner" />
            <h3>Analyzing Burmese text</h3>
            <p>Preparing this stage's linguistic output…</p>
            <StageLoaderBlocks blocks={loaderBlocks} compact />
          </div>
        ) : status === 'error' ? (
          <div className="state-panel error-panel" role="alert">
            <AlertCircle size={20} /><h3>Analysis could not be completed</h3><p>{error ?? 'An unexpected error occurred.'}</p>
            <button className="button" onClick={onRetry}><Sparkles size={16} /> Retry analysis</button>
          </div>
        ) : status === 'idle' ? (
          <div className="state-panel"><Sparkles size={20} /><h3>Ready when you are</h3><p>Enter a Burmese sentence above and select Analyze to populate this stage.</p></div>
        ) : children}
      </div>
      <nav className="stage-nav" aria-label="Stage navigation">
        {previous
          ? <LoadingLink className="button button-quiet" to={previous.path} loadingId={`stage-nav:${stage.path}:prev`}><ArrowLeft size={16} /> Previous: {previous.title}</LoadingLink>
          : <LoadingLink className="button button-quiet" to="/pipeline" loadingId={`stage-nav:${stage.path}:prev`}><ArrowLeft size={16} /> Pipeline overview</LoadingLink>}
        {next
          ? <LoadingLink className="button button-primary" to={next.path} loadingId={`stage-nav:${stage.path}:next`}>Pass Output to Next Stage: {next.title} <ArrowRight size={16} /></LoadingLink>
          : <LoadingLink className="button button-primary" to="/pipeline" loadingId={`stage-nav:${stage.path}:next`}>Pipeline overview <ArrowRight size={16} /></LoadingLink>}
      </nav>
    </section>
  );
}
