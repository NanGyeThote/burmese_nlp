import { useMemo, useState } from 'react';
import { BurmeseTokenChip } from '../components/ui/BurmeseTokenChip';
import { StagePage } from '../components/ui/StagePage';
import { usePipeline } from '../context/usePipeline';

type PosFilter = 'all' | 'noun' | 'verb' | 'modifier';

function roleForTag(tag: string) {
  if (/NOUN|PROPN|NC/u.test(tag)) return 'noun';
  if (/VERB|VC/u.test(tag)) return 'verb';
  return 'modifier';
}

export function PosTaggingPage() {
  const { response } = usePipeline();
  const [filter, setFilter] = useState<PosFilter>('all');
  const tags = useMemo(() => (response?.posTags ?? []).filter((item) => filter === 'all' || roleForTag(item.tag) === filter), [response, filter]);
  return (
    <StagePage index={2} title="Part-of-speech tagging" description="Compare English and Burmese grammatical labels while keeping each tag attached to its sentence token.">
      {response && <div className="content-stack">
        <div className="filter-row" role="group" aria-label="Filter part-of-speech tags">
          {(['all', 'noun', 'verb', 'modifier'] as PosFilter[]).map((value) => <button key={value} className={`button${filter === value ? ' button-primary' : ''}`} onClick={() => setFilter(value)}>{value[0].toUpperCase() + value.slice(1)}</button>)}
        </div>
        <div className="token-stream">{tags.map((item) => <BurmeseTokenChip key={item.tokenIndex} text={item.word} role={roleForTag(item.tag)} index={item.tokenIndex} label={item.tag} title={`${item.englishLabel} · ${item.burmeseLabel}`} />)}</div>
        <div className="table-wrap">
          <table><thead><tr><th>Token</th><th>Tag</th><th>English label</th><th>Burmese label</th></tr></thead>
            <tbody>{tags.map((item) => <tr key={item.tokenIndex}><td className="myanmar">{item.word}</td><td><span className="tag">{item.tag}</span></td><td>{item.englishLabel}</td><td className="myanmar">{item.burmeseLabel}</td></tr>)}</tbody>
          </table>
        </div>
        {!tags.length && <div className="state-panel"><p>No tags match this filter.</p></div>}
      </div>}
    </StagePage>
  );
}
