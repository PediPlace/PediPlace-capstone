import { useCallback, useEffect, useState } from 'react';
import LoginPage, { AuthUser } from './components/LoginPage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SettingsPage from './components/SettingsPage';
import DonorDiscovery from './components/DonorDiscovery';
import ExternalInquiriesPage from './components/ExternalInquiriesPage';
import OutreachPage from './components/OutreachPage';
import DonorsFundersPage from './components/DonorsFundersPage';
import type { StaffInquiry } from './lib/staffInquiries';
import { clearLegacyLogin, loadStaffUser, signOut } from './lib/auth';
import { supabase } from './lib/supabase';

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  /* Set by "Draft email" on an inquiry; the Outreach page picks it up once */
  const [draftForInquiry, setDraftForInquiry] = useState<StaffInquiry | null>(null);
  const clearDraftForInquiry = useCallback(() => setDraftForInquiry(null), []);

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
    }).data.subscription;
    return () => {
      cancelled = true;
      subscription?.unsubscribe();
    };
  }, []);

  const handleLogin = (u: AuthUser) => {
    setUser(u);
    setShowLogin(false);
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

  /* Wait for the session check so staff don't see the public page flash first */
  if (!authChecked) return null;

  /* ── Public Donor Discovery (default, no login required) ── */
  if (!user && !showLogin) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <DonorDiscovery
          publicMode
          darkMode={darkMode}
          onToggleDark={() => setDarkMode(!darkMode)}
          onLoginClick={() => setShowLogin(true)}
        />
      </div>
    );
  }

  /* ── Login page ── */
  if (!user && showLogin) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <LoginPage
          onLogin={handleLogin}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode(!darkMode)}
          onBack={() => setShowLogin(false)}
        />
      </div>
    );
  }

  /* ── Admin portal (logged in) ── */
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard user={user!} onNavigate={handleTabChange} />;

      case 'inquiries':
        return (
          <ExternalInquiriesPage
            user={user!}
            onDraftEmail={(inquiry) => {
              setDraftForInquiry(inquiry);
              setActiveTab('outreach');
            }}
          />
        );

      case 'outreach':
        return <OutreachPage user={user!} startFromInquiry={draftForInquiry} onStartHandled={clearDraftForInquiry} />;

      case 'donor_bot':
        return (
          <div className="flex-1 overflow-y-auto">
            <DonorDiscovery darkMode={darkMode} onToggleDark={() => setDarkMode(!darkMode)} />
          </div>
        );

      case 'funders':
        return <DonorsFundersPage />;

      case 'settings':
        return (
          <SettingsPage
            user={user!}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode(!darkMode)}
          />
        );

      default:
        return <Dashboard user={user!} onNavigate={handleTabChange} />;
    }
  };

  return (
    <div className={`${darkMode ? 'dark' : ''} h-screen flex`}>
      <div className="h-full flex w-full bg-gray-50 dark:bg-slate-950 transition-colors duration-200">
        <Sidebar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          user={user!}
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
