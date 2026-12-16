import { StageContainer } from './StageContainer';
import { usePipeline } from '../../context/usePipeline';
import type { ReactNode } from 'react';

interface StagePageProps {
  index: number;
  title: string;
  description: string;
  children: ReactNode;
}

export function StagePage({ index, title, description, children }: StagePageProps) {
  const { status, error, analyze } = usePipeline();
  return (
    <main>
      <div className="page-heading">
        <span className="eyebrow"><span className="myanmar">မြန်မာဘာသာ</span><span className="eyebrow-divider">/</span> STAGE {String(index + 1).padStart(2, '0')}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <StageContainer stageIndex={index} status={status} error={error} onRetry={() => void analyze()}>
        {children}
      </StageContainer>
    </main>
  );
}
