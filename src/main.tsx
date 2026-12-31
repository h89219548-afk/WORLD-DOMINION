import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { initNative } from './platform/native';
import { initLandscape } from './platform/landscape';
import { ErrorBoundary } from './ui/ErrorBoundary';
import 'flag-icons/css/flag-icons.min.css';
import './styles/global.css';
import './styles/country-flag.css';
import './app/app.css';
import './ui/shell.css';
import './ui/controls/controls.css';

// No long-press or right-click browser menu, except where text is typed.
window.addEventListener('contextmenu', (e) => { if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) e.preventDefault(); });

initNative();
initLandscape();

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');

createRoot(container).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
