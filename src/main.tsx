import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Loaded separately so public visitors never download the staff app.
const App = lazy(() => import('./App.tsx'));
const SiteBot = lazy(() => import('./components/SiteBot.tsx'));

// Staff app lives at /staff (sign-in required). Everything else is the public site bot,
// including / and the older /site-bot link.
const isStaffRoute = /^\/staff(\/|$)/.test(window.location.pathname);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>{isStaffRoute ? <App /> : <SiteBot />}</Suspense>
  </StrictMode>
);
