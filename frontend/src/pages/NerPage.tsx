import { MapPin, UserRound } from 'lucide-react';
import { usePipeline } from '../context/usePipeline';
import { StagePage } from '../components/ui/StagePage';

const iconByLabel = {
  PER: UserRound,
  LOC: MapPin,
  ORG: MapPin,
  TIME: MapPin,
  MISC: MapPin,
};

export function NerPage() {
  const { response } = usePipeline();
  return (
    <StagePage index={5} title="Named entity recognition" description="Inspect detected entity spans, their character offsets, and confidence scores in the normalized sentence.">
      {response && <div className="content-stack">
        <div className="card overview-card">
          <span className="field-label">Normalized sentence</span>
          <p className="myanmar" style={{ fontSize: 19, margin: 0 }}>{response.normalizedText}</p>
          <span className="field-note">Character offsets use zero-based, half-open ranges.</span>
        </div>
        {response.entities.length ? response.entities.map((entity, index) => {
          const EntityIcon = iconByLabel[entity.label];
          return <article className="entity-card" key={entity.id} style={{ animationDelay: `calc(var(--motion-stagger) * ${Math.min(index, 7)})` }}>
            <div className="inline-actions"><EntityIcon size={18} /><span className="tag">{entity.label}</span><span className="myanmar">{entity.text}</span></div>
            <div className="entity-confidence">{entity.confidence === undefined ? '—' : `${Math.round(entity.confidence * 100)}%`}<br /><span className="field-note">{entity.startChar}–{entity.endChar}</span></div>
          </article>;
        }) : <div className="state-panel"><p>No named entities were identified in this sentence.</p></div>}
      </div>}
    </StagePage>
  );
}
