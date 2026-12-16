import { usePipeline } from '../context/usePipeline';
import { BurmeseTokenChip } from '../components/ui/BurmeseTokenChip';
import { StagePage } from '../components/ui/StagePage';

export function TokenizationPage() {
  const { response } = usePipeline();
  const output = response;
  return (
    <StagePage index={0} title="Syllable & word segmentation" description="Explore the two tokenization layers used to represent Burmese text: syllable boundaries and word-level units.">
      {output && <div className="content-stack">
        <div className="data-grid">
          <Metric value={output.syllables.length} label="Syllable units" />
          <Metric value={output.tokens.length} label="Word tokens" />
          <Metric value={output.tokens.reduce((total, token) => total + token.syllableIndices.length, 0)} label="Syllables mapped" />
        </div>
        <div><h3>Syllable segmentation</h3>{output.syllables.length ? <div className="token-stream">{output.syllables.map((item) => <BurmeseTokenChip key={item.index} text={item.text} role="syllable" index={item.index} title={`Character offsets ${item.start}–${item.end}`} />)}</div> : <p className="field-note">No syllables detected.</p>}</div>
        <div><h3>Word segmentation</h3>{output.tokens.length ? <div className="token-stream">{output.tokens.map((item) => <BurmeseTokenChip key={item.index} text={item.text} role="word" index={item.index} title={`Syllable indices: ${item.syllableIndices.join(', ')}`} />)}</div> : <p className="field-note">No word tokens detected.</p>}</div>
      </div>}
    </StagePage>
  );
}

function Metric({ value, label }: { value: number; label: string }) {
  return <div className="stat-card"><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>;
}
