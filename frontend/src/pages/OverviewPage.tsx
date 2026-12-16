import { AlertTriangle, ArrowDown, ArrowRight, BookmarkPlus, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LoadingLink } from '../components/ui/LoadingLink';
import { useState } from 'react';
import { ActiveSentenceBar } from '../components/ActiveSentenceBar';
import { BurmeseTokenChip } from '../components/ui/BurmeseTokenChip';
import { MyanmarMotif } from '../components/ui/MyanmarMotif';
import { PipelineStepper } from '../components/ui/PipelineStepper';
import { FoundationsStrip, StageDirectory } from '../components/landing/LandingSections';
import { usePipeline } from '../context/usePipeline';
import { saveAnalysis } from '../services/firebase/analyses';
import { useFirebaseAuth } from '../services/firebase/useFirebaseAuth';

export function OverviewPage() {
  const { activeSentence, response, status, error } = usePipeline();
  const navigate = useNavigate();
  const { user } = useFirebaseAuth();
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  async function saveCurrentAnalysis() {
    if (!user || !response) return;
    setSaveMessage('');
    setSaveError('');
    try {
      await saveAnalysis(user.uid, activeSentence, response);
      setSaveMessage('Analysis saved to your account.');
    } catch (cause) {
      setSaveError(cause instanceof Error ? cause.message : 'Could not save this analysis.');
    }
  }

  return (
    <main className="landing-page">
      <section className="page-heading hero-heading" aria-labelledby="landing-title">
        <div className="hero-copy">
          <span className="eyebrow"><span className="myanmar">မြန်မာဘာသာ</span><span className="eyebrow-divider">/</span> BURMESE NLP LINGUISTIC LAB</span>
          <h1 id="landing-title" className="hero-title">
            <span className="myanmar hero-title-burmese">မြန်မာဘာသာ စမ်းသပ်ခန်း</span>
            <span className="hero-title-english">Burmese, from script to structure.</span>
          </h1>
          <p>Explore a six-stage pipeline: segment syllables and words, inspect morphology and POS, filter function words, form phrase chunks, and recognize named entities.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#quick-sentence">Choose a sentence <ArrowDown size={16} /></a>
            <LoadingLink className="button button-quiet" to="/pipeline" loadingId="explore-pipeline">Explore the pipeline <ArrowRight size={16} /></LoadingLink>
          </div>
        </div>
        <div className="hero-art">
          <MyanmarMotif className="hero-motif" />
          <span className="hero-art-label myanmar">စာ · သဒ္ဒါ · အဓိပ္ပာယ်</span>
        </div>
      </section>

      <section className="quick-start-section" aria-labelledby="quick-start-title">
        <div className="quick-start-heading">
          <span className="eyebrow"><span className="myanmar">စာကြောင်းရွေးပါ</span><span className="eyebrow-divider">/</span> QUICK SENTENCE</span>
          <h2 id="quick-start-title">Start with one sentence.</h2>
        </div>
        <ActiveSentenceBar id="quick-sentence" onAnalyzeStart={() => navigate('/pipeline')} />
      </section>

      <PipelineStepper />
      {status === 'error' && <div className="error-box landing-error" role="alert"><AlertTriangle size={18} /><p>Analysis failed. {error ?? 'Please retry the analysis.'}</p></div>}
      <StageDirectory />
      <FoundationsStrip />

      {response && status === 'ready' && (
        <section className="analysis-snapshot" aria-labelledby="snapshot-title">
          <div className="snapshot-heading">
            <div>
              <span className="eyebrow">CURRENT SENTENCE</span>
              <h2 id="snapshot-title">Pipeline snapshot</h2>
            </div>
            {user && <button className="button" onClick={() => void saveCurrentAnalysis()}><BookmarkPlus size={16} /> Save analysis</button>}
          </div>
          <div className="data-grid">
            <SnapshotStat value={response.syllables.length} label="Syllables" />
            <SnapshotStat value={response.tokens.length} label="Word tokens" />
            <SnapshotStat value={response.entities.length} label="Entities" />
          </div>
          <div className="snapshot-tokens">
            <span className="field-label">Tokenized sentence</span>
            <div className="token-stream">{response.tokens.map((token) => <BurmeseTokenChip key={token.index} text={token.text} index={token.index} />)}</div>
          </div>
          <div className="snapshot-footer">
            <span className="field-note">Encoding: {response.detectedEncoding.replace('_', ' ')}</span>
            {saveMessage && <span className="success-box"><CheckCircle2 size={16} />{saveMessage}</span>}
            {saveError && <span className="error-box" role="alert"><AlertTriangle size={16} />{saveError}</span>}
          </div>
        </section>
      )}
    </main>
  );
}

function SnapshotStat({ value, label }: { value: number; label: string }) {
  return <div className="stat-card"><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>;
}
