import type { ReactNode } from 'react';

export type TokenRole = 'syllable' | 'word' | 'stem' | 'affix' | 'noun' | 'verb' | 'modifier' | 'stopword' | 'entity';

interface BurmeseTokenChipProps {
  text: string;
  role?: TokenRole;
  label?: string;
  index?: number;
  animationIndex?: number;
  title?: string;
  children?: ReactNode;
}

export function BurmeseTokenChip({ text, role = 'word', label, index, animationIndex, title, children }: BurmeseTokenChipProps) {
  const revealIndex = animationIndex ?? index;
  const animationDelay = revealIndex === undefined
    ? undefined
    : `calc(var(--motion-stagger) * ${Math.min(Math.max(revealIndex, 0), 7)})`;

  return (
    <span className={`token-chip role-${role}`} title={title} style={{ animationDelay }}>
      {index !== undefined && <small>{index + 1}</small>}
      <span className="myanmar">{text}</span>
      {label && <span className="tag">{label}</span>}
      {children}
    </span>
  );
}
