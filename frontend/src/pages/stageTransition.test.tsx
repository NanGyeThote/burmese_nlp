// @vitest-environment jsdom

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppShell } from '../components/AppShell';
import { PipelineProvider } from '../context/PipelineContext';
import { apiClient } from '../services/apiClient';
import { buildMockPipeline } from '../services/mockPipeline';
import type { PipelineResponse } from '../schemas/pipeline';
import { MorphologyPage } from './MorphologyPage';
import { OverviewPage } from './OverviewPage';
import { PipelinePage } from './PipelinePage';
import { TokenizationPage } from './TokenizationPage';

vi.mock('../services/firebase/useFirebaseAuth', () => ({
  useFirebaseAuth: () => ({ user: null }),
}));

vi.mock('../services/firebase/presets', () => ({
  getLocalPresets: () => [],
  listPresets: async () => [],
}));

const sentence = 'မင်္ဂလာပါ။';
const actEnvironment = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean };
actEnvironment.IS_REACT_ACT_ENVIRONMENT = true;

// STAGE_TRANSITION_MS (2000) + loader exit fade + polling slack.
const SETTLE_MS = 2300;

let container: HTMLDivElement;
let root: Root | undefined;

function ShellRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/pipeline" element={<PipelinePage />} />
        <Route path="/tokenization" element={<TokenizationPage />} />
        <Route path="/morphology" element={<MorphologyPage />} />
        <Route path="/stopwords" element={<div>stopwords</div>} />
        <Route path="/chunking" element={<div>chunking</div>} />
        <Route path="/ner" element={<div>ner</div>} />
        <Route path="*" element={<div>missing</div>} />
      </Route>
    </Routes>
  );
}

async function renderAt(path: string) {
  await act(async () => {
    root = createRoot(container);
    root.render(
      <PipelineProvider>
        <MemoryRouter initialEntries={[path]}>
          <ShellRoutes />
        </MemoryRouter>
      </PipelineProvider>,
    );
  });
}

async function settleTransitions() {
  // The provider clears the transition at STAGE_TRANSITION_MS; the loader's
  // exit fade timer is only scheduled after that render, so advance twice.
  await act(async () => {
    vi.advanceTimersByTime(SETTLE_MS);
  });
  await act(async () => {
    vi.advanceTimersByTime(400);
  });
}

async function enterSentence() {
  const textarea = container.querySelector('textarea');
  if (!textarea) throw new Error('Active sentence input was not rendered.');
  const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
  if (!setValue) throw new Error('Could not access the textarea value setter.');
  await act(async () => {
    setValue.call(textarea, sentence);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function clickElement(element: Element) {
  return act(async () => {
    (element as HTMLElement).click();
  });
}

function loader() {
  return container.querySelector('.stage-transition-loader');
}

beforeEach(() => {
  vi.useFakeTimers();
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  if (root) await act(async () => { root?.unmount(); });
  root = undefined;
  container.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('StageTransitionLoader loading states', () => {
  it('marks only the clicked stepper link and shows the source-to-target loader', async () => {
    await renderAt('/tokenization');
    await settleTransitions();

    const morphologyLink = container.querySelector<HTMLAnchorElement>('.step-link[href="/morphology"]');
    if (!morphologyLink) throw new Error('Morphology step link was not rendered.');
    await clickElement(morphologyLink);

    const overlay = loader();
    expect(overlay?.getAttribute('data-stage')).toBe('morphology');
    expect(overlay?.textContent).toContain('စကားလုံးဖွဲ့စည်းပုံ');
    expect(overlay?.textContent).toContain('Morphology');
    expect(overlay?.querySelectorAll('.handoff-pill')).toHaveLength(2);
    expect(overlay?.querySelector('.stage-loader-progress')).not.toBeNull();
    expect(overlay?.querySelector('.stage-loader-emblem')).not.toBeNull();
    expect(overlay?.querySelectorAll('.stage-loader-steps li')).toHaveLength(3);

    // Verify the loader is a direct child of .app-shell (full-viewport), not
    // nested inside .route-transition or .page-wrap.
    const appShell = container.querySelector('.app-shell');
    expect(appShell?.children).toContain(overlay);

    const loadingControls = container.querySelectorAll('.btn-stage-loading');
    expect(loadingControls).toHaveLength(1);
    expect(loadingControls[0].textContent).toContain('Morphology');
    expect(loadingControls[0].querySelector('.spinner-sm')).not.toBeNull();
    expect(loadingControls[0].querySelector('.loading-sweep')).not.toBeNull();

    await settleTransitions();
    expect(loader()).toBeNull();
    expect(container.querySelector('.btn-stage-loading')).toBeNull();
    expect(container.querySelector('.stage-card h2')?.textContent).toContain('Morphology');
  });

  it('re-targets the loader to the latest stage on rapid clicks', async () => {
    await renderAt('/tokenization');
    await settleTransitions();

    const chunkLink = container.querySelector<HTMLAnchorElement>('.step-link[href="/chunking"]');
    const nerLink = container.querySelector<HTMLAnchorElement>('.step-link[href="/ner"]');
    if (!chunkLink || !nerLink) throw new Error('Stage step links were not rendered.');

    await clickElement(chunkLink);
    await clickElement(nerLink);

    const overlays = container.querySelectorAll('.stage-transition-loader');
    expect(overlays).toHaveLength(1);
    expect(overlays[0].getAttribute('data-stage')).toBe('ner');
    const loadingControls = container.querySelectorAll('.btn-stage-loading');
    expect(loadingControls).toHaveLength(1);
    expect(loadingControls[0].textContent).toContain('NER');

    await settleTransitions();
    expect(loader()).toBeNull();
    expect(container.querySelector('.btn-stage-loading')).toBeNull();
  });

  it('shows the loader when a landing stage card is clicked', async () => {
    await renderAt('/');
    await settleTransitions();

    const card = container.querySelector<HTMLAnchorElement>('#stage-directory a[href="/morphology"]');
    if (!card) throw new Error('Morphology stage card was not rendered.');
    await clickElement(card);

    expect(loader()?.getAttribute('data-stage')).toBe('morphology');

    await settleTransitions();
    expect(loader()).toBeNull();
    expect(container.querySelector('.btn-stage-loading')).toBeNull();
    expect(container.querySelector('.stage-card h2')?.textContent).toContain('Morphology');
  });

  it('shows the loader when next-stage navigation is clicked', async () => {
    await renderAt('/tokenization');
    await settleTransitions();

    const nextLink = Array.from(container.querySelectorAll<HTMLAnchorElement>('.stage-nav a'))
      .find((link) => link.textContent?.includes('Pass Output to Next Stage'));
    if (!nextLink) throw new Error('Next-stage link was not rendered.');
    await clickElement(nextLink);

    expect(loader()?.getAttribute('data-stage')).toBe('morphology');

    await settleTransitions();
    expect(loader()).toBeNull();
    expect(container.querySelector('.btn-stage-loading')).toBeNull();
    expect(container.querySelector('.stage-card h2')?.textContent).toContain('Morphology');
  });

  it('keeps Analyze and the loader active until the pipeline request settles', async () => {
    const request = deferred<PipelineResponse>();
    const runPipeline = vi.spyOn(apiClient, 'runPipeline').mockReturnValue(request.promise);
    await renderAt('/pipeline');
    await settleTransitions();
    await enterSentence();

    const analyzeButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.includes('Analyze'));
    if (!analyzeButton) throw new Error('Analyze button was not rendered.');
    await clickElement(analyzeButton);

    expect(analyzeButton.classList.contains('btn-stage-loading')).toBe(true);
    expect(analyzeButton.querySelector('.spinner-sm')).not.toBeNull();
    expect(analyzeButton.querySelector('.loading-sweep')).not.toBeNull();
    expect(analyzeButton.hasAttribute('disabled')).toBe(true);
    expect(loader()?.getAttribute('data-stage')).toBe('pipeline');
    expect(runPipeline).toHaveBeenCalledWith({ text: sentence, stopwordCategories: ['particles'] });

    // Loader must outlive the minimum transition window while analysis runs.
    await act(async () => { vi.advanceTimersByTime(400); });
    expect(loader()).not.toBeNull();
    expect(analyzeButton.classList.contains('btn-stage-loading')).toBe(true);

    await act(async () => {
      request.resolve(buildMockPipeline({ text: sentence }));
      await request.promise;
    });
    await settleTransitions();

    expect(analyzeButton.classList.contains('btn-stage-loading')).toBe(false);
    expect(loader()).toBeNull();
  });
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => { resolve = resolvePromise; });
  return { promise, resolve };
}
