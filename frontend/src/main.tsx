import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { PipelineProvider } from './context/PipelineContext';
import { ChunkingPage } from './pages/ChunkingPage';
import { MorphologyPage } from './pages/MorphologyPage';
import { NerPage } from './pages/NerPage';
import { OverviewPage } from './pages/OverviewPage';
import { PipelinePage } from './pages/PipelinePage';
import { PosTaggingPage } from './pages/PosTaggingPage';
import { StopwordsPage } from './pages/StopwordsPage';
import { TokenizationPage } from './pages/TokenizationPage';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PipelineProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<OverviewPage />} />
            <Route path="pipeline" element={<PipelinePage />} />
            <Route path="tokenization" element={<TokenizationPage />} />
            <Route path="morphology" element={<MorphologyPage />} />
            <Route path="pos-tagging" element={<PosTaggingPage />} />
            <Route path="stopwords" element={<StopwordsPage />} />
            <Route path="chunking" element={<ChunkingPage />} />
            <Route path="ner" element={<NerPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PipelineProvider>
  </React.StrictMode>,
);
