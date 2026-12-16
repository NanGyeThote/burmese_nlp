import { AlertTriangle, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { stageIdForPath } from '../constants/stageLoader';
import { usePipeline } from '../context/usePipeline';
import { getLocalPresets, listPresets, type SentencePreset } from '../services/firebase/presets';

interface ActiveSentenceBarProps {
  id?: string;
  onAnalyzeStart?: () => void;
}

export function ActiveSentenceBar({ id = 'active-sentence-bar', onAnalyzeStart }: ActiveSentenceBarProps) {
  const { activeSentence, response, status, transition, setActiveSentence, analyze, beginStageTransition } = usePipeline();
  const { pathname } = useLocation();
  const [selectedPreset, setSelectedPreset] = useState('');
  const [presets, setPresets] = useState<SentencePreset[]>(getLocalPresets);
  const [presetError, setPresetError] = useState<string | null>(null);
  const hasEncodingWarning = response?.detectedEncoding !== undefined && response.detectedEncoding !== 'unicode';
  const analyzeLoading = status === 'loading' || transition?.loadingButtonId === 'analyze';

  useEffect(() => {
    let active = true;
    void listPresets().then((items) => {
      if (active) setPresets(items);
    }).catch((cause: unknown) => {
      if (active) setPresetError(cause instanceof Error ? cause.message : 'Could not load sentence presets.');
    });
    return () => { active = false; };
  }, []);

  function choosePreset(label: string) {
    setSelectedPreset(label);
    const preset = presets.find((item) => item.id === label);
    if (preset?.text) setActiveSentence(preset.text);
  }

  function startAnalysis() {
    const sourceStageId = stageIdForPath(pathname);
    const targetStageId = pathname === '/' ? 'pipeline' : sourceStageId;
    beginStageTransition(sourceStageId, targetStageId, 'analyze', true);
    const analysis = analyze();
    onAnalyzeStart?.();
    void analysis;
  }

  return (
    <section id={id} className="sentence-panel" aria-label="Active Burmese sentence">
      <div className="sentence-main">
        <label className="sentence-label" htmlFor="active-sentence">Active Burmese sentence</label>
        <textarea
          id="active-sentence"
          className="sentence-textarea burmese-input"
          value={activeSentence}
          onChange={(event) => {
            setSelectedPreset('');
            setActiveSentence(event.target.value);
          }}
          placeholder="ဤနေရာတွင် မြန်မာစာကြောင်းကို ရိုက်ထည့်ပါ…"
          rows={2}
        />
        {hasEncodingWarning && <div className="encoding-notice"><AlertTriangle size={15} /> Encoding detected: {response.detectedEncoding.replace('_', ' ')}. Confirm or normalize the text before interpreting results.</div>}
      </div>
      <div className="sentence-controls">
        <select className="control sentence-select" aria-label="Choose a sample sentence" value={selectedPreset} onChange={(event) => choosePreset(event.target.value)}>
          <option value="">Choose a sample</option>
          {presets.map((preset) => <option key={preset.id} value={preset.id}>{preset.title}</option>)}
        </select>
        <button
          className={`button button-primary${analyzeLoading ? ' btn-stage-loading' : ''}`}
          onClick={startAnalysis}
          disabled={status === 'loading' || !activeSentence.trim()}
        >
          {analyzeLoading ? <span className="spinner spinner-sm" /> : <Play size={16} />}
          Analyze
          {analyzeLoading && <span className="loading-sweep" aria-hidden="true" />}
        </button>
      </div>
      {presetError && <div className="encoding-notice" role="alert"><AlertTriangle size={15} /> Presets unavailable: {presetError}</div>}
    </section>
  );
}
