import { usePipeline } from '../context/usePipeline';
import { StagePage } from '../components/ui/StagePage';

export function MorphologyPage() {
  const { response } = usePipeline();
  return (
    <StagePage index={1} title="Morphological analysis" description="Inspect stems and grammatical material at the word level, including attached particles and affixes.">
      {response && (response.morphology.length ? <div className="table-wrap">
        <table>
          <thead><tr><th>Word</th><th>Morpheme</th><th>Role</th><th>Gloss</th></tr></thead>
          <tbody>{response.morphology.flatMap((analysis) => analysis.parts.map((part, partIndex) => (
            <tr key={`${analysis.wordIndex}-${partIndex}`}>
              <td className="myanmar">{analysis.word}</td>
              <td className={`myanmar role-${part.role === 'stem' ? 'stem' : 'affix'}`}>{part.text}</td>
              <td><span className="tag">{part.role}</span></td>
              <td>{part.gloss ?? '—'}</td>
            </tr>
          )))}</tbody>
        </table>
      </div> : <div className="state-panel"><p>No morpheme analyses were returned for this sentence.</p></div>)}
    </StagePage>
  );
}
