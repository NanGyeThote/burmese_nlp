import { ArrowUpRight, Blocks, Braces, Languages } from 'lucide-react';
import { LoadingLink } from '../ui/LoadingLink';
import { stages } from '../../constants/stages';

const foundations = [
  {
    icon: Blocks,
    eyebrow: 'SEGMENTATION',
    title: 'Syllables before words',
    detail: 'Burmese spaces mark phrases more often than individual words. Reliable word segmentation starts by identifying syllable boundaries.',
  },
  {
    icon: Languages,
    eyebrow: 'SCRIPT & GRAMMAR',
    title: 'Encoding and particles matter',
    detail: 'Unicode and legacy Zawgyi text need normalization. Attached particles, tense, and negation can change how a sentence should be read.',
  },
  {
    icon: Braces,
    eyebrow: 'CONTEXT & SPANS',
    title: 'Meaning without capitals',
    detail: 'Names are not marked by capitalization. Entity extraction relies on context and accurate token boundaries.',
  },
];

export function StageDirectory() {
  return (
    <section className="landing-section" id="stage-directory" aria-labelledby="stage-directory-title">
      <header className="landing-section-heading">
        <div>
          <span className="eyebrow"><span className="myanmar">အဆင့်ဆင့်</span><span className="eyebrow-divider">/</span> THE PIPELINE</span>
          <h2 id="stage-directory-title">Six views, one sentence.</h2>
        </div>
        <p>Follow the same active sentence from its syllables to the entities and phrases it contains.</p>
      </header>
      <div className="stage-directory-grid">
        {stages.map((stage, index) => (
          <LoadingLink
            className="stage-directory-card"
            key={stage.path}
            to={stage.path}
            loadingId={`card:${stage.path}`}
            style={{ animationDelay: `calc(var(--motion-stagger) * ${Math.min(index, 7)})` }}
          >
            <div className="directory-card-meta">
              <span className="directory-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="myanmar directory-burmese">{stage.burmeseLabel}</span>
            </div>
            <h3>{stage.title}</h3>
            <p className="directory-role">{stage.role}</p>
            <p className="directory-nuance">{stage.nuance}</p>
            <span className="directory-link">Explore stage <ArrowUpRight size={16} /></span>
          </LoadingLink>
        ))}
      </div>
    </section>
  );
}

export function FoundationsStrip() {
  return (
    <section className="landing-section foundations-section" aria-labelledby="foundations-title">
      <header className="landing-section-heading">
        <div>
          <span className="eyebrow">LANGUAGE FOUNDATIONS</span>
          <h2 id="foundations-title">Designed around Burmese.</h2>
        </div>
        <p>Each stage is shaped by the structure and practical realities of Myanmar script.</p>
      </header>
      <div className="foundations-grid">
        {foundations.map(({ icon: Icon, eyebrow, title, detail }, index) => (
          <article className="foundation-card" key={title}>
            <div className="foundation-card-meta">
              <Icon size={18} />
              <span>{String(index + 1).padStart(2, '0')} / {eyebrow}</span>
            </div>
            <h3>{title}</h3>
            <p>{detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
