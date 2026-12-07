import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Loaded separately so public visitors never download the staff app.
const App = lazy(() => import('./App.tsx'));
const SiteBot = lazy(() => import('./components/SiteBot.tsx'));

// Staff app lives at /staff (sign-in required). Everything else is the public site bot,
// including / and the older /site-bot link.
const isStaffRoute = /^\/staff(\/|$)/.test(window.location.pathname);

// Password-reset emails link back to /staff#...type=recovery. Note it before the Supabase
// client reads (and clears) the link, so the app asks for a new password first.
// Keys match RECOVERY_KEY and AUTH_LINK_ERROR_KEY in src/lib/auth.ts.
if (isStaffRoute && window.location.hash) {
  const params = new URLSearchParams(window.location.hash.slice(1));
  try {
    if (params.get('type') === 'recovery') sessionStorage.setItem('pediplace_password_recovery', '1');
    const linkError = params.get('error_code') ?? params.get('error');
    if (linkError) {
      sessionStorage.setItem('pediplace_auth_link_error', linkError);
      window.history.replaceState(null, '', window.location.pathname);
    }
  } catch { /* storage blocked: the user can request a new link */ }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>{isStaffRoute ? <App /> : <SiteBot />}</Suspense>
  </StrictMode>
);
