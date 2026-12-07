import { useCallback, useEffect, useState } from 'react';
import LoginPage, { AuthUser } from './components/LoginPage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SponsorList from './components/SponsorList';
import SponsorChatInterface from './components/SponsorChatInterface';
import SettingsPage from './components/SettingsPage';
import DonorDiscovery from './components/DonorDiscovery';
import BotLeadsPage from './components/BotLeadsPage';
import ExternalInquiriesPage from './components/ExternalInquiriesPage';
import OutreachPage from './components/OutreachPage';
import { HandHeart } from 'lucide-react';
import { Sponsor } from './types/sponsor';
import type { StaffInquiry } from './lib/staffInquiries';
import { clearLegacyLogin, loadStaffUser, signOut } from './lib/auth';
import { supabase } from './lib/supabase';

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedSponsor, setSelectedSponsor] = useState<Sponsor | null>(null);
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
    setSelectedSponsor(null);
    void signOut();
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab !== 'sponsors') setSelectedSponsor(null);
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
        return <Dashboard />;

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

      case 'sponsors':
        return (
          <div className="flex h-full">
            <SponsorList onSponsorSelect={setSelectedSponsor} selectedSponsor={selectedSponsor} />
            {selectedSponsor ? (
              <SponsorChatInterface sponsor={selectedSponsor} />
            ) : (
              <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-slate-950">
                <div className="text-center">
                  <div className="w-16 h-16 bg-pedi-50 dark:bg-slate-800 border border-pedi-100 dark:border-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <HandHeart className="w-7 h-7 text-pedi-500 dark:text-pedi-400" />
                  </div>
                  <h3 className="text-base font-semibold text-gray-800 dark:text-slate-200 mb-1.5">No sponsor selected</h3>
                  <p className="text-sm text-gray-500 dark:text-slate-500 max-w-xs">
                    Choose a sponsor from the list to manage partnership communications
                  </p>
                </div>
              </div>
            )}
          </div>
        );

      case 'bot_leads':
        return <BotLeadsPage />;

      case 'settings':
        return (
          <SettingsPage
            user={user!}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode(!darkMode)}
          />
        );

      default:
        return <Dashboard />;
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
