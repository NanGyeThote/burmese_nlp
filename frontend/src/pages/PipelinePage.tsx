import { AlertCircle, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { BurmeseTokenChip } from '../components/ui/BurmeseTokenChip';
import { LoadingLink } from '../components/ui/LoadingLink';
import { StageLoaderBlocks } from '../components/ui/StageLoaderBlocks';
import { getStageMetaByPath } from '../constants/stageLoader';
import { usePipeline } from '../context/usePipeline';

export function PipelinePage() {
  const { activeSentence, response, status, error, analyze } = usePipeline();
  const removedTokens = response?.tokens.filter((token) => response.stopwords.removedIndices.includes(token.index)) ?? [];

  return (
    <main>
      <div className="page-heading">
        <span className="eyebrow"><span className="myanmar">အဆင့်ဆင့်</span><span className="eyebrow-divider">/</span> FULL PIPELINE</span>
        <h1>Pipeline overview</h1>
        <p>Inspect the connected output from syllable boundaries through named entities. Open any stage for its detailed view.</p>
      </div>

      {status === 'loading' && (
        <div className="state-panel pipeline-state" role="status">
          <span className="spinner" />
          <h2>Analyzing all six stages</h2>
          <p>Refreshing the pipeline for the active Burmese sentence…</p>
          <StageLoaderBlocks blocks={getStageMetaByPath('/pipeline').blocks} compact />
        </div>
      )}
      {status === 'error' && (
        <div className="state-panel error-panel pipeline-state" role="alert">
          <AlertCircle size={20} />
          <h2>Pipeline analysis could not be completed</h2>
          <p>{error ?? 'An unexpected error occurred.'}</p>
          <button className="button" onClick={() => void analyze()}><Sparkles size={16} /> Retry analysis</button>
        </div>
      )}
      {status === 'idle' && (
        <div className="state-panel pipeline-state">
          <Sparkles size={20} />
          <h2>Ready to inspect the pipeline</h2>
          <p>{activeSentence.trim() ? 'Select Analyze above to generate outputs for this sentence.' : 'Enter a Burmese sentence above, then select Analyze.'}</p>
        </div>
      )}
      {status === 'ready' && response && (
        <>
          <div className="pipeline-result-summary" role="status">
            <CheckCircle2 size={19} />
            <div>
              <strong>All six stages are ready</strong>
              <p className="myanmar">{response.normalizedText}</p>
              <span className="field-note">Encoding: {response.detectedEncoding.replace('_', ' ')}</span>
            </div>
          </div>
          <div className="pipeline-grid">
            <PipelineStageSummary index={1} title="Tokenization" path="/tokenization">
              <p className="field-note">{response.syllables.length} syllables · {response.tokens.length} word tokens</p>
              <TokenStream tokens={response.tokens.map((token) => ({ text: token.text, index: token.index }))} />
            </PipelineStageSummary>
            <PipelineStageSummary index={2} title="Morphology" path="/morphology">
              {response.morphology.length ? response.morphology.map((analysis) => (
                <div
                  className="pipeline-output-row"
                  key={analysis.wordIndex}
                  style={{ animationDelay: `calc(var(--motion-stagger) * ${Math.min(analysis.wordIndex, 7)})` }}
                >
                  <span className="myanmar">{analysis.word}</span>
                  <div className="token-stream">{analysis.parts.map((part, partIndex) => (
                    <BurmeseTokenChip key={`${analysis.wordIndex}-${partIndex}`} text={part.text} role={part.role === 'stem' ? 'stem' : 'affix'} label={part.role} animationIndex={partIndex} />
                  ))}</div>
                </div>
              )) : <p className="field-note">No morpheme analyses were returned.</p>}
            </PipelineStageSummary>
            <PipelineStageSummary index={3} title="POS tagging" path="/pos-tagging">
              {response.posTags.length ? response.posTags.map((item) => (
                <BurmeseTokenChip key={item.tokenIndex} text={item.word} label={item.tag} index={item.tokenIndex} title={`${item.englishLabel} · ${item.burmeseLabel}`} />
              )) : <p className="field-note">No part-of-speech tags were returned.</p>}
            </PipelineStageSummary>
            <PipelineStageSummary index={4} title="Stopwords" path="/stopwords">
              <p className="field-note">{response.stopwords.keptTokens.length} kept · {removedTokens.length} removed</p>
              {response.stopwords.meaningShiftWarning && <p className="warning-box">Removing function words may shift sentence meaning.</p>}
              <TokenStream tokens={removedTokens.map((token) => ({ text: token.text, index: token.index }))} role="stopword" emptyLabel="No tokens removed." />
            </PipelineStageSummary>
            <PipelineStageSummary index={5} title="Chunking" path="/chunking">
              {response.chunks.length ? response.chunks.map((chunk) => (
                <BurmeseTokenChip key={chunk.id} text={chunk.text} role={chunk.label === 'VC' ? 'verb' : 'noun'} label={chunk.label} index={chunk.startToken} title={`BIO: ${chunk.bioTags.join(', ')}`} />
              )) : <p className="field-note">No phrase chunks were detected.</p>}
            </PipelineStageSummary>
            <PipelineStageSummary index={6} title="Named entities" path="/ner">
              {response.entities.length ? response.entities.map((entity, index) => (
                <BurmeseTokenChip key={entity.id} text={entity.text} role="entity" label={entity.label} animationIndex={index} title={`Character offsets ${entity.startChar}–${entity.endChar}`} />
              )) : <p className="field-note">No named entities were identified.</p>}
            </PipelineStageSummary>
          </div>
        </>
      )}
    </main>
  );
}

function PipelineStageSummary({ index, title, path, children }: { index: number; title: string; path: string; children: ReactNode }) {
  return (
    <section
      className="card pipeline-stage-summary"
      style={{ animationDelay: `calc(var(--motion-stagger) * ${Math.min(index - 1, 7)})` }}
    >
      <header className="pipeline-stage-heading">
        <div>
          <span className="eyebrow">STAGE {String(index).padStart(2, '0')} / 06</span>
          <h2>{title}</h2>
        </div>
        <LoadingLink to={path} loadingId={`summary:${path}`} aria-label={`Open ${title} stage`}><ArrowRight size={17} /></LoadingLink>
      </header>
      <div className="pipeline-stage-content">{children}</div>
    </section>
  );
}

function TokenStream({ tokens, role = 'word', emptyLabel = 'No word tokens detected.' }: {
  tokens: Array<{ text: string; index: number }>;
  role?: 'word' | 'stopword';
  emptyLabel?: string;
}) {
  return tokens.length
    ? <div className="token-stream">{tokens.map((token) => <BurmeseTokenChip key={token.index} text={token.text} role={role} index={token.index} />)}</div>
    : <p className="field-note">{emptyLabel}</p>;
}
