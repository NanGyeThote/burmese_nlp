import { stages } from './stages';

export type LoaderBlockKind = 'chips' | 'lines' | 'rows' | 'table' | 'cards';

export interface LoaderBlock {
  kind: LoaderBlockKind;
  count: number;
}

export interface StageMeta {
  id: string;
  path: string;
  eyebrow: string;
  burmese: string;
  english: string;
  steps: [string, string, string];
  blocks: LoaderBlock[];
}

const stageBlocks: LoaderBlock[][] = [
  [{ kind: 'chips', count: 10 }, { kind: 'chips', count: 6 }, { kind: 'lines', count: 3 }],
  [{ kind: 'rows', count: 4 }, { kind: 'chips', count: 8 }],
  [{ kind: 'table', count: 6 }, { kind: 'chips', count: 8 }],
  [{ kind: 'chips', count: 12 }, { kind: 'lines', count: 2 }],
  [{ kind: 'rows', count: 4 }, { kind: 'chips', count: 6 }],
  [{ kind: 'cards', count: 3 }, { kind: 'lines', count: 2 }],
];

const stageSteps: Array<[string, string, string]> = [
  ['Detect syllable boundaries', 'Resolve word tokens', 'Align token indices'],
  ['Isolate stems and affixes', 'Tag grammatical particles', 'Attach glosses'],
  ['Score tag candidates', 'Apply context rules', 'Attach Burmese labels'],
  ['Match function-word categories', 'Compute kept tokens', 'Evaluate meaning shift'],
  ['Group noun & verb phrases', 'Assign BIO boundaries', 'Label chunk spans'],
  ['Detect entity candidates', 'Classify entity labels', 'Resolve span offsets'],
];

const stageMeta: StageMeta[] = stages.map((stage, index) => ({
  id: stage.path.slice(1),
  path: stage.path,
  eyebrow: `STAGE ${String(index + 1).padStart(2, '0')} / 06`,
  burmese: stage.burmeseLabel,
  english: stage.title,
  steps: stageSteps[index] ?? ['Prepare stage input', 'Run stage analysis', 'Format output'],
  blocks: stageBlocks[index] ?? [{ kind: 'lines', count: 4 }],
}));

export const STAGE_METADATA: StageMeta[] = [
  {
    id: 'overview',
    path: '/',
    eyebrow: 'OVERVIEW',
    burmese: 'မြန်မာဘာသာ',
    english: 'Burmese NLP Lab',
    steps: ['Sync pipeline state', 'Prepare stage directory', 'Surface sentence presets'],
    blocks: [{ kind: 'lines', count: 2 }, { kind: 'cards', count: 6 }],
  },
  {
    id: 'pipeline',
    path: '/pipeline',
    eyebrow: 'PIPELINE',
    burmese: 'အဆင့်ဆင့်',
    english: 'Pipeline overview',
    steps: ['Collect stage outputs', 'Merge pipeline response', 'Validate response schema'],
    blocks: [{ kind: 'cards', count: 6 }],
  },
  ...stageMeta,
];

const metaById = new Map(STAGE_METADATA.map((meta) => [meta.id, meta]));
const metaByPath = new Map(STAGE_METADATA.map((meta) => [meta.path, meta]));

export function stageIdForPath(pathname: string): string {
  return metaByPath.get(pathname)?.id ?? 'overview';
}

export function getStageMeta(id: string): StageMeta {
  return metaById.get(id) ?? STAGE_METADATA[0];
}

export function getStageMetaByPath(pathname: string): StageMeta {
  return metaByPath.get(pathname) ?? STAGE_METADATA[0];
}
