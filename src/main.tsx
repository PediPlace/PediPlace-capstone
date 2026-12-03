import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Loaded separately so visitors to the public bot never download the staff app.
const App = lazy(() => import('./App.tsx'));
const SiteBot = lazy(() => import('./components/SiteBot.tsx'));

const isSiteBotRoute = /^\/site-bot\/?$/.test(window.location.pathname);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>{isSiteBotRoute ? <SiteBot /> : <App />}</Suspense>
  </StrictMode>
);
