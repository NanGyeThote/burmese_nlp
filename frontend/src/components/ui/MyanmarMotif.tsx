interface MyanmarMotifProps {
  className?: string;
}

export function MyanmarMotif({ className = '' }: MyanmarMotifProps) {
  return (
    <svg
      className={`myanmar-motif ${className}`}
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="motif-orbit" cx="80" cy="82" r="67" />
      <circle className="motif-orbit motif-orbit-inner" cx="80" cy="82" r="55" />
      <path className="motif-highlight" d="M80 18 74 31l6 8 6-8-6-13Z" />
      <path d="M80 39 66 54h28L80 39Z" />
      <path d="M80 53 59 69h42L80 53Z" />
      <path d="M80 68 49 86h62L80 68Z" />
      <path d="M80 84 39 104h82L80 84Z" />
      <path d="M53 105v23h54v-23M62 112v16m18-16v16m18-16v16" />
      <path className="motif-highlight" d="M31 130h98M39 137h82" />
      <path d="M80 40v64M47 86h66M58 69h44M65 54h30" />
    </svg>
  );
}
