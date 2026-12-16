// @vitest-environment jsdom

import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ActiveSentenceBar } from '../components/ActiveSentenceBar';
import { PipelineProvider } from '../context/PipelineContext';
import { usePipeline } from '../context/usePipeline';
import { apiClient } from '../services/apiClient';
import { buildMockPipeline } from '../services/mockPipeline';
import type { PipelineResponse } from '../schemas/pipeline';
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

let container: HTMLDivElement;
let root: Root | undefined;

function FlowState() {
  const { pathname } = useLocation();
  const { status } = usePipeline();
  return (
    <>
      <output data-testid="route">{pathname}</output>
      <output data-testid="status">{status}</output>
    </>
  );
}

function FlowRoutes() {
  return (
    <Routes>
      <Route path="/" element={<OverviewPage />} />
      <Route path="/pipeline" element={<><ActiveSentenceBar /><PipelinePage /></>} />
      <Route path="/tokenization" element={<><ActiveSentenceBar /><TokenizationPage /></>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => { resolve = resolvePromise; });
  return { promise, resolve };
}

async function renderAt(path: string) {
  await act(async () => {
    root = createRoot(container);
    root.render(
      <PipelineProvider>
        <MemoryRouter initialEntries={[path]}>
          <FlowState />
          <FlowRoutes />
        </MemoryRouter>
      </PipelineProvider>,
    );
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

async function clickAnalyze() {
  const button = Array.from(container.querySelectorAll('button')).find((item) => item.textContent?.includes('Analyze'));
  if (!button) throw new Error('Analyze button was not rendered.');
  await act(async () => { button.click(); });
}

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  if (root) await act(async () => { root?.unmount(); });
  root = undefined;
  container.remove();
  vi.restoreAllMocks();
});

describe('Analyze navigation flow', () => {
  it('preserves the active sentence when opening a stage directly from the landing directory', async () => {
    await renderAt('/');
    await enterSentence();
    const stageLink = container.querySelector<HTMLAnchorElement>('#stage-directory a[href="/tokenization"]');
    if (!stageLink) throw new Error('Tokenization card was not rendered.');
    await act(async () => { stageLink.click(); });

    expect(container.querySelector('[data-testid="route"]')?.textContent).toBe('/tokenization');
    expect(container.querySelector('textarea')?.value).toBe(sentence);
  });

  it('starts analysis and navigates from the landing page to the pipeline inspector', async () => {
    const request = deferred<PipelineResponse>();
    const runPipeline = vi.spyOn(apiClient, 'runPipeline').mockReturnValue(request.promise);
    await renderAt('/');
    const exploreLink = Array.from(container.querySelectorAll('a')).find((link) => link.textContent?.includes('Explore the pipeline'));
    expect(exploreLink?.getAttribute('href')).toBe('/pipeline');
    await enterSentence();
    await clickAnalyze();

    expect(container.querySelector('[data-testid="route"]')?.textContent).toBe('/pipeline');
    expect(container.querySelector('[data-testid="status"]')?.textContent).toBe('loading');
    expect(runPipeline).toHaveBeenCalledWith({ text: sentence, stopwordCategories: ['particles'] });

    await act(async () => {
      request.resolve(buildMockPipeline({ text: sentence }));
      await request.promise;
    });
    expect(container.querySelector('[data-testid="status"]')?.textContent).toBe('ready');
    expect(container.textContent).toContain('All six stages are ready');
  });

  it.each(['/pipeline', '/tokenization'])('refreshes analysis without leaving %s', async (path) => {
    const request = deferred<PipelineResponse>();
    const runPipeline = vi.spyOn(apiClient, 'runPipeline').mockReturnValue(request.promise);
    await renderAt(path);
    await enterSentence();
    await clickAnalyze();

    expect(container.querySelector('[data-testid="route"]')?.textContent).toBe(path);
    expect(container.querySelector('[data-testid="status"]')?.textContent).toBe('loading');
    expect(runPipeline).toHaveBeenCalledWith({ text: sentence, stopwordCategories: ['particles'] });
    if (path === '/tokenization') {
      expect(container.querySelector('.stage-nav a[href="/pipeline"]')?.textContent).toContain('Pipeline overview');
      expect(container.querySelector('.stage-nav a[href="/morphology"]')?.textContent).toContain('Pass Output to Next Stage: Morphology');
    }

    await act(async () => {
      request.resolve(buildMockPipeline({ text: sentence }));
      await request.promise;
    });
    expect(container.querySelector('[data-testid="status"]')?.textContent).toBe('ready');
  });
});
