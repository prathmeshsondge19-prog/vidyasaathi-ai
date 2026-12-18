import { BookOpen, Globe, LogIn, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { NavTab } from '../types/study';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  userEmail: string | null;
  authReady: boolean;
  isSyncing: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'tutor', label: 'Ask AI Tutor' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'progress', label: 'Progress' },
];

export function Navbar({
  activeTab,
  onSelectTab,
  userEmail,
  authReady,
  isSyncing,
  onSignIn,
  onSignOut,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex shrink-0 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B365D]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B365D] text-white">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#1B365D] whitespace-nowrap shrink-0">
            VidyaSaathi AI
          </span>
        </button>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B365D] ${
                  isActive
                    ? 'text-[#1B365D] font-semibold'
                    : 'text-slate-600 hover:text-[#1B365D]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#1B365D]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: UN SDG 4 Badge, Cloud Account Action & Mobile Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F4F7FA] px-3 py-1.5 text-xs font-semibold text-[#1B365D] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#EBF0F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
            title="Aligned with United Nations Sustainable Development Goal 4: Quality Education"
          >
            <Globe className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
            <span>UN SDG 4: Quality Education</span>
          </button>

          {authReady && (
            userEmail ? (
              <button
                type="button"
                onClick={onSignOut}
                title={`Signed in as ${userEmail}. Click to sign out.`}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#1B365D] whitespace-nowrap shrink-0 transition-colors hover:border-[#1B365D] hover:bg-[#F4F7FA]"
              >
                <span className="max-w-[120px] truncate">
                  {isSyncing ? 'Syncing...' : userEmail.split('@')[0]}
                </span>
                <LogOut className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#142947]"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign In</span>
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#1B365D] md:hidden hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B365D]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EBF0F7] font-semibold text-[#1B365D]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="text-xs font-medium text-[#1B365D]">Active</span>
                  )}
                </button>
              );
            })}
          </nav>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <Globe className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
              <span>UN SDG 4: Quality Education</span>
            </div>
            {authReady && (
              userEmail ? (
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    setMobileOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#1B365D]"
                >
                  <span>Sign Out ({userEmail.split('@')[0]})</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onSignIn();
                    setMobileOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign In to Sync</span>
                </button>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
}
