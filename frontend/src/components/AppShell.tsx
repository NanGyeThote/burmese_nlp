import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ActiveSentenceBar } from './ActiveSentenceBar';
import { FirebaseAccountButton } from './FirebaseAccountButton';
import { MyanmarMotif } from './ui/MyanmarMotif';
import { PipelineStepper } from './ui/PipelineStepper';
import { StageTransitionLoader } from './ui/StageTransitionLoader';
import { usePipeline } from '../context/usePipeline';

type ThemeMode = 'light' | 'dark' | 'system';
const themeModes: ThemeMode[] = ['light', 'dark', 'system'];

function readTheme(): ThemeMode {
  const saved = localStorage.getItem('burmese-nlp-theme');
  return themeModes.includes(saved as ThemeMode) ? saved as ThemeMode : 'system';
}

export function AppShell() {
  const [theme, setTheme] = useState<ThemeMode>(readTheme);
  const location = useLocation();
  const { transition } = usePipeline();
  const isLanding = location.pathname === '/';

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('burmese-nlp-theme', theme);
  }, [theme]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/" aria-label="Burmese NLP Lab home">
          <span className="brand-mark"><MyanmarMotif /></span>
          <span className="brand-copy">
            <strong>Burmese NLP Lab</strong>
            <small className="myanmar">မြန်မာဘာသာ စမ်းသပ်ခန်း</small>
          </span>
        </Link>
        <div className="topbar-actions">
          <label className="sr-only" htmlFor="theme-mode">Color theme</label>
          <select id="theme-mode" className="control" value={theme} onChange={(event) => setTheme(event.target.value as ThemeMode)} aria-label="Color theme">
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
          <FirebaseAccountButton />
        </div>
      </header>
      <div className="page-wrap">
        {!isLanding && <ActiveSentenceBar />}
        {!isLanding && <PipelineStepper />}
        <div className="route-transition" key={location.pathname}>
          <Outlet />
        </div>
      </div>
      <StageTransitionLoader transition={transition} />
    </div>
  );
}
