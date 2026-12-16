import type { LoaderBlock } from '../../constants/stageLoader';

interface StageLoaderBlocksProps {
  blocks: LoaderBlock[];
  compact?: boolean;
}

/** Shimmering skeleton blocks shaped like the incoming stage's output. */
export function StageLoaderBlocks({ blocks, compact = false }: StageLoaderBlocksProps) {
  return (
    <div className={`stage-loader-blocks${compact ? ' is-compact' : ''}`} aria-hidden="true">
      {blocks.map((block, blockIndex) => (
        <LoaderBlockView key={blockIndex} block={block} />
      ))}
    </div>
  );
}

function LoaderBlockView({ block }: { block: LoaderBlock }) {
  const items = Array.from({ length: block.count }, (_, index) => index);
  switch (block.kind) {
    case 'chips':
      return <div className="loader-chips">{items.map((i) => <span key={i} className="skeleton skeleton-chip" />)}</div>;
    case 'lines':
      return <div className="loader-lines">{items.map((i) => <span key={i} className="skeleton skeleton-line" />)}</div>;
    case 'rows':
      return (
        <div className="loader-rows">
          {items.map((i) => (
            <div className="loader-row" key={i}>
              <span className="skeleton skeleton-word" />
              <span className="skeleton skeleton-affix" />
            </div>
          ))}
        </div>
      );
    case 'table':
      return (
        <div className="loader-table">
          {items.map((i) => (
            <div className="loader-table-row" key={i}>
              <span className="skeleton skeleton-cell" />
              <span className="skeleton skeleton-cell" />
              <span className="skeleton skeleton-cell" />
            </div>
          ))}
        </div>
      );
    case 'cards':
      return <div className="loader-cards">{items.map((i) => <span key={i} className="skeleton skeleton-card" />)}</div>;
  }
}
