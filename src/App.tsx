import { useCallback, useEffect, useState } from 'react';
import LoginPage, { AuthUser } from './components/LoginPage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SettingsPage from './components/SettingsPage';
import ExternalInquiriesPage from './components/ExternalInquiriesPage';
import OutreachPage from './components/OutreachPage';
import type { StaffInquiry } from './lib/staffInquiries';
import SetNewPasswordPage from './components/SetNewPasswordPage';
import {
  cancelPasswordRecovery,
  clearLegacyLogin,
  isPasswordRecovery,
  loadStaffUser,
  signOut,
  takeAuthLinkError,
} from './lib/auth';
import { supabase } from './lib/supabase';

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  /* Set by "Draft email" on an inquiry; the Outreach page picks it up once */
  const [draftForInquiry, setDraftForInquiry] = useState<StaffInquiry | null>(null);
  const clearDraftForInquiry = useCallback(() => setDraftForInquiry(null), []);
  /* Opened from a password-reset email: ask for a new password before anything else */
  const [recovering, setRecovering] = useState(isPasswordRecovery);
  const [loginNotice, setLoginNotice] = useState<string | undefined>(() =>
    takeAuthLinkError() ? 'That email link has expired or was already used. Request a new one with "Forgot password?".' : undefined
  );

  // Restore the Supabase session on load so a refresh doesn't bounce staff back to login,
  // and drop back to the public page if the session ends (sign-out in another tab, expiry).
  useEffect(() => {
    clearLegacyLogin();
    let cancelled = false;
    loadStaffUser()
      .then((u) => { if (!cancelled) setUser(u); })
      .catch(() => { /* treat as signed out */ })
      .finally(() => { if (!cancelled) setAuthChecked(true); });
    const subscription = supabase?.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setUser(null);
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
    }).data.subscription;
    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, []);

  // A reset link that didn't sign anyone in (expired, used, or not a staff account)
  useEffect(() => {
    if (authChecked && recovering && !user) {
      cancelPasswordRecovery();
      setRecovering(false);
      setLoginNotice('That reset link is no longer valid. Request a new one with "Forgot password?".');
    }
  }, [authChecked, recovering, user]);

  const handleLogin = (u: AuthUser) => {
    setUser(u);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('dashboard');
    void signOut();
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  /* Wait for the session check so signed-in staff don't see the login page flash first */
  if (!authChecked) return null;

  /* ── Password reset link ── */
  if (recovering) {
    if (!user) return null; // handled by the effect above
    return (
      <SetNewPasswordPage
        email={user.email}
        onDone={() => setRecovering(false)}
        onCancel={() => {
          cancelPasswordRecovery();
          setRecovering(false);
          handleLogout();
        }}
      />
    );
  }

  /* ── Staff sign-in (/staff). The public site bot is at / ── */
  if (!user) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <LoginPage
          onLogin={handleLogin}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode(!darkMode)}
          onBack={() => window.location.assign('/')}
          notice={loginNotice}
        />
      </div>
    );
  }

  /* ── Admin portal (logged in) ── */
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={user} onNavigate={handleTabChange} />;

      case 'inquiries':
        return (
          <ExternalInquiriesPage
            user={user}
            onDraftEmail={(inquiry) => {
              setDraftForInquiry(inquiry);
              setActiveTab('outreach');
            }}
          />
        );

      case 'outreach':
        return <OutreachPage user={user} startFromInquiry={draftForInquiry} onStartHandled={clearDraftForInquiry} />;

      case 'settings':
        return (
          <SettingsPage
            user={user}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode(!darkMode)}
          />
        );

      default:
        return <Dashboard user={user} onNavigate={handleTabChange} />;
    }
  };

  return (
    <div className={`${darkMode ? 'dark' : ''} h-screen flex`}>
      <div className="h-full flex w-full bg-gray-50 dark:bg-slate-950 transition-colors duration-200">
        <Sidebar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          user={user}
          onLogout={handleLogout}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode(!darkMode)}
        />
        <div className="flex-1 flex flex-col overflow-hidden">{renderContent()}</div>
      </div>
    </div>
  );
}

export default App;
