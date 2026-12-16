import { Layers3 } from 'lucide-react';
import { usePipeline } from '../context/usePipeline';
import { BurmeseTokenChip } from '../components/ui/BurmeseTokenChip';
import { StagePage } from '../components/ui/StagePage';

export function ChunkingPage() {
  const { response } = usePipeline();
  return (
    <StagePage index={4} title="Shallow phrase chunking" description="See how adjacent word tokens are grouped into useful phrase units and represented with BIO boundary labels.">
      {response && <div className="content-stack">
        <div className="token-stream">{response.chunks.map((chunk) => <BurmeseTokenChip key={chunk.id} text={chunk.text} role={chunk.label === 'VC' ? 'verb' : 'noun'} label={chunk.label} index={chunk.startToken} />)}</div>
        <div className="table-wrap"><table>
          <thead><tr><th>Chunk</th><th>Phrase</th><th>Token span</th><th>BIO tags</th></tr></thead>
          <tbody>{response.chunks.map((chunk) => <tr key={chunk.id}>
            <td><span className="tag">{chunk.label}</span></td>
            <td className="myanmar">{chunk.text}</td>
            <td>{chunk.startToken + 1}–{chunk.endToken + 1}</td>
            <td>{chunk.bioTags.map((tag, index) => <span className="tag" key={`${tag}-${index}`}>{tag}</span>)}</td>
          </tr>)}</tbody>
        </table></div>
        {!response.chunks.length && <div className="state-panel"><Layers3 size={18} /><p>No phrase chunks were detected for this input.</p></div>}
      </div>}
    </StagePage>
  );
}
