import { AlertTriangle, RotateCw } from 'lucide-react';
import { usePipeline } from '../context/usePipeline';
import { BurmeseTokenChip } from '../components/ui/BurmeseTokenChip';
import { StagePage } from '../components/ui/StagePage';

const categories = [
  { value: 'particles', label: 'Particles' },
  { value: 'auxiliaries', label: 'Auxiliaries' },
  { value: 'discourse', label: 'Discourse markers' },
];

export function StopwordsPage() {
  const { response, stopwordCategories, setStopwordCategories, analyze, status } = usePipeline();
  const stopwords = response?.stopwords;

  function toggleCategory(value: string) {
    const next = stopwordCategories.includes(value)
      ? stopwordCategories.filter((item) => item !== value)
      : [...stopwordCategories, value];
    setStopwordCategories(next);
  }

  return (
    <StagePage index={3} title="Stopword analysis" description="Review function-word filtering by category. Burmese particles can carry grammatical meaning, so removal is never treated as context-free.">
      {response && stopwords && <div className="content-stack">
        <div>
          <span className="field-label">Stopword categories</span>
          <div className="filter-row">{categories.map((category) => <label className="filter-option" key={category.value}>
            <input type="checkbox" checked={stopwordCategories.includes(category.value)} onChange={() => toggleCategory(category.value)} />
            {category.label}
          </label>)}
            <button className="button" onClick={() => void analyze()} disabled={status === 'loading'}><RotateCw size={15} /> Re-run stage</button>
          </div>
          <p className="field-note">Changing categories updates the pipeline when you re-run analysis.</p>
        </div>
        {stopwords.meaningShiftWarning && <div className="warning-box" role="status"><AlertTriangle size={18} /><p><strong>Meaning-shift warning.</strong> {stopwords.warningReason ?? 'Removing grammatical function words may alter emphasis or sentence structure.'}</p></div>}
        <div><h3>Input tokens</h3><div className="token-stream">{response.tokens.map((token) => {
          const removed = stopwords.removedIndices.includes(token.index);
          return <BurmeseTokenChip key={token.index} text={token.text} role={removed ? 'stopword' : 'word'} index={token.index} label={removed ? 'removed' : undefined} />;
        })}</div></div>
        <div><h3>Kept after filtering ({stopwords.keptTokens.length})</h3>{stopwords.keptTokens.length ? <div className="token-stream">{stopwords.keptTokens.map((token, index) => <BurmeseTokenChip key={`${index}-${token}`} text={token} role="word" animationIndex={index} />)}</div> : <p className="field-note">No tokens remain after applying these categories.</p>}</div>
      </div>}
    </StagePage>
  );
}
