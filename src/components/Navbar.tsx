import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Search,
  Sparkles,
  BookOpen,
  FileCode,
  PhoneCall,
  Languages,
  CheckCircle2,
  Bell,
  LayoutGrid,
  Stethoscope,
  X,
  Menu,
  ChevronRight,
  ShieldCheck,
  Flame,
  Activity,
  FileText,
  Copy,
  Check,
  RefreshCw,
} from 'lucide-react';
import { SupportedLocale, CleaningStats } from '../types';

interface NavbarProps {
  currentTab: 'explore' | 'ask' | 'topics' | 'decision-log' | 'emergency';
  setCurrentTab: (tab: 'explore' | 'ask' | 'topics' | 'decision-log' | 'emergency') => void;
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  stats: CleaningStats | null;
  isSyncing: boolean;
  onSync: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  locale,
  setLocale,
  searchQuery,
  setSearchQuery,
  stats,
  isSyncing,
  onSync,
}) => {
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [copiedMobileNumber, setCopiedMobileNumber] = useState<string | null>(null);

  // Close mobile menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setShowSearchModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Prevent background scroll when mobile modal is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleCopyMobileNumber = (num: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(num);
    setCopiedMobileNumber(num);
    setTimeout(() => setCopiedMobileNumber(null), 2000);
  };

  const navItems = [
    { id: 'explore', label: 'Home', rawLabel: 'Home', icon: BookOpen, desc: 'Public Health Library' },
    { id: 'ask', label: 'Performance', rawLabel: 'Performance', icon: Sparkles, desc: 'AI Health Companion' },
    { id: 'decision-log', label: 'Payout', rawLabel: 'Payout', icon: FileText, desc: 'Decision Architecture & Logs' },
    { id: 'emergency', label: 'Settings', rawLabel: 'Settings', icon: PhoneCall, desc: 'Emergency Hotlines & 112' },
  ];

  const handleMobileNavClick = (tabId: 'explore' | 'ask' | 'topics' | 'decision-log' | 'emergency') => {
    setCurrentTab(tabId);
    setIsMobileMenuOpen(false);
    setShowSearchModal(false);
  };

  return (
    <header className="w-full pt-3 sm:pt-4 pb-2 px-3 sm:px-6 lg:px-8 transition-colors duration-200 relative z-40">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
        
        {/* Left: Stethoscope Heart Logo + Search Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Custom Stethoscope Heart outline logo matching image */}
          <div
            id="brand-logo"
            onClick={() => {
              setCurrentTab('explore');
              setIsMobileMenuOpen(false);
            }}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white shadow-xs border border-rose-100/90 flex items-center justify-center cursor-pointer group hover:scale-105 transition-all duration-300 relative shrink-0"
            title="Kokoodi Health"
          >
            <div className="relative flex items-center justify-center">
              {/* Stylized SVG Stethoscope Heart logo */}
              <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  stroke="url(#logo-grad)"
                  strokeWidth="1.8"
                  fill="none"
                />
                <circle cx="12" cy="11" r="2.2" stroke="#ec4899" strokeWidth="1.5" fill="#fff" />
                <path d="M12 13.2v3.5" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" />
                <defs>
                  <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f43f5e" />
                    <stop offset="60%" stopColor="#ec4899" />
                    <stop offset="100%" stopColor="#a855f7" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          {/* Search Button */}
          <div className="relative">
            <button
              id="header-search-btn"
              onClick={() => {
                setShowSearchModal(!showSearchModal);
                if (isMobileMenuOpen) setIsMobileMenuOpen(false);
              }}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center shadow-2xs transition-all cursor-pointer ${
                showSearchModal || searchQuery
                  ? 'bg-rose-50 border-rose-300 text-rose-600'
                  : 'bg-white hover:bg-slate-50 border-slate-200/80 text-slate-600'
              }`}
              title="Search health topics"
            >
              <Search className="w-4 h-4 stroke-[2.2]" />
            </button>

            {/* Quick Popout Search Box */}
            {showSearchModal && (
              <div className="absolute left-0 top-11 sm:top-12 z-50 w-72 sm:w-80 p-2.5 rounded-3xl liquid-glass-card border border-rose-100 shadow-xl space-y-2 animate-fadeIn">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search malaria, baby, water..."
                    autoFocus
                    className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-white/90 text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-rose-400 shadow-2xs border border-white/90"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center Desktop Navigation Capsule */}
        <nav
          aria-label="Main Navigation"
          className="hidden md:flex items-center gap-3 px-6 py-2.5 rounded-full bg-white/95 backdrop-blur-xl border border-slate-200/70 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)]"
        >
          {navItems.map((item, index) => {
            const isActive =
              (item.rawLabel === 'Home' && currentTab === 'explore' && !searchQuery) ||
              (item.rawLabel === 'Performance' && currentTab === 'ask') ||
              (item.rawLabel === 'Payout' && currentTab === 'decision-log') ||
              (item.rawLabel === 'Settings' && currentTab === 'emergency');

            return (
              <React.Fragment key={index}>
                {index > 0 && (
                  <span className="text-slate-300 text-xs select-none">·</span>
                )}
                <button
                  id={`nav-capsule-${item.rawLabel.toLowerCase()}`}
                  onClick={() => setCurrentTab(item.id as any)}
                  className={`text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                    isActive
                      ? 'text-rose-500 font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />}
                  <span>{item.label}</span>
                </button>
              </React.Fragment>
            );
          })}
        </nav>

        {/* Right Cluster: Language Switch, Notifications, Avatar + Animated Mobile Hamburger */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          
          {/* Dual-Language Toggle Pill (Compact ENG / PG) */}
          <div className="flex items-center bg-white p-0.5 sm:p-1 rounded-full border border-slate-200/90 shadow-2xs">
            <button
              id="lang-btn-en"
              onClick={() => setLocale('en')}
              className={`px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                locale === 'en'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              ENG
            </button>
            <button
              id="lang-btn-pcm"
              onClick={() => setLocale('pcm')}
              className={`px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                locale === 'pcm'
                  ? 'bg-rose-500 text-white shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              PG
            </button>
          </div>

          {/* Sync Pill: triggers /api/sync to re-fetch the live Google Sheet */}
          <button
            id="nav-sync-pill"
            onClick={onSync}
            disabled={isSyncing}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 text-slate-600 flex items-center justify-center shadow-2xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            title="Re-sync content from Google Sheets"
          >
            <RefreshCw className={`w-4 h-4 stroke-[2] ${isSyncing ? 'animate-spin' : ''}`} />
          </button>

          {/* Bell Icon Pill */}
          <div className="relative">
            <button
              id="nav-bell-pill"
              onClick={() => {
                setCurrentTab('emergency');
                setIsMobileMenuOpen(false);
              }}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-slate-50 border border-slate-200/80 text-slate-600 flex items-center justify-center shadow-2xs transition-all cursor-pointer"
              title="Emergency Hotlines"
            >
              <Bell className="w-4 h-4 stroke-[2]" />
            </button>
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          </div>

          {/* Joined Capsule: 2x2 Grid Icon + Profile Picture */}
          <div className="hidden sm:flex items-center bg-white p-1 pl-2.5 sm:pl-3 rounded-full border border-slate-200/80 shadow-2xs gap-2">
            <button
              id="nav-grid-pill"
              onClick={() => setCurrentTab('decision-log')}
              className="text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              title="Decision Architecture & Logs"
            >
              <LayoutGrid className="w-4 h-4 stroke-[2]" />
            </button>

            {/* Profile Avatar */}
            <div
              onClick={() => setCurrentTab('ask')}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-rose-200 shrink-0 cursor-pointer overflow-hidden shadow-2xs hover:scale-105 transition-transform"
              title="Profile / AI Companion"
            >
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                alt="User Profile"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Animated Hamburger Toggle Button (Mobile Only) */}
          <button
            id="mobile-hamburger-toggle"
            onClick={() => {
              setIsMobileMenuOpen(!isMobileMenuOpen);
              setShowSearchModal(false);
            }}
            aria-label="Toggle Navigation Menu"
            className={`md:hidden w-9 h-9 rounded-full flex items-center justify-center border shadow-2xs transition-all cursor-pointer ${
              isMobileMenuOpen
                ? 'bg-slate-950 text-white border-slate-950 shadow-md scale-105'
                : 'bg-white text-slate-800 border-slate-200/90 hover:bg-slate-50'
            }`}
          >
            {isMobileMenuOpen ? (
              <X className="w-4 h-4 stroke-[2.5] animate-in spin-in-90 duration-200" />
            ) : (
              <Menu className="w-4 h-4 stroke-[2.2]" />
            )}
          </button>

        </div>

      </div>

      {/* Animated Glassmorphic Popup Modal Overlay for Mobile (Fluid open/close without pushing page content) */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div
            id="mobile-nav-modal-backdrop"
            className="fixed inset-0 z-50 md:hidden flex flex-col justify-start"
          >
            {/* Background Dim & Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/45 backdrop-blur-md"
              aria-hidden="true"
            />

            {/* Floating Glassmorphic Modal Dialog */}
            <motion.div
              id="mobile-glassmorphic-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation Menu"
              initial={{ opacity: 0, scale: 0.94, y: -14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -14 }}
              transition={{ type: 'spring', damping: 26, stiffness: 350, mass: 0.8 }}
              className="relative z-10 mx-3.5 sm:mx-6 mt-20 max-h-[82vh] overflow-y-auto rounded-3xl liquid-glass-card shadow-[0_25px_70px_-10px_rgba(240,100,100,0.35)] p-4 sm:p-5 space-y-4"
            >
              {/* Quick Profile & Status Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100/80 px-1">
                <div className="flex items-center gap-2.5">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                    alt="Profile"
                    className="w-9 h-9 rounded-full border border-rose-200 object-cover shadow-2xs"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="text-xs font-black text-slate-900 leading-tight">Kokoodi Member</div>
                    <div className="text-[10px] font-semibold text-rose-500">Public Health Companion</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>NCDC Verified</span>
                  </div>

                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                    aria-label="Close navigation menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Language Selection Bar inside Mobile Modal */}
              <div className="p-3 rounded-2xl liquid-glass-card flex items-center justify-between shadow-2xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Languages className="w-4 h-4 text-rose-500" />
                  <span>{locale === 'pcm' ? 'Language (Tok)' : 'Language'}</span>
                </div>
                <div className="flex items-center bg-slate-100/90 p-0.5 rounded-full border border-slate-200/80">
                  <button
                    id="mobile-lang-btn-en"
                    onClick={() => setLocale('en')}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      locale === 'en'
                        ? 'bg-slate-900 text-white shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    English
                  </button>
                  <button
                    id="mobile-lang-btn-pcm"
                    onClick={() => setLocale('pcm')}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      locale === 'pcm'
                        ? 'bg-rose-500 text-white shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Pidgin
                  </button>
                </div>
              </div>

              {/* Navigation Links Grid */}
              <div className="space-y-1.5">
                {navItems.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive =
                    (item.rawLabel === 'Home' && currentTab === 'explore' && !searchQuery) ||
                    (item.rawLabel === 'Performance' && currentTab === 'ask') ||
                    (item.rawLabel === 'Payout' && currentTab === 'decision-log') ||
                    (item.rawLabel === 'Settings' && currentTab === 'emergency');

                  return (
                    <button
                      key={idx}
                      id={`mobile-modal-nav-${item.rawLabel.toLowerCase()}`}
                      onClick={() => handleMobileNavClick(item.id as any)}
                      className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all text-left cursor-pointer ${
                        isActive
                          ? 'bg-rose-50 text-rose-700 font-bold border border-rose-200/80 shadow-2xs'
                          : 'text-slate-700 hover:bg-white/95 bg-white/60 border border-white/80 font-semibold'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                            isActive ? 'bg-rose-500 text-white shadow-xs' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold leading-tight">{item.label}</div>
                          <div className="text-[10px] text-slate-400 font-normal leading-tight">{item.desc}</div>
                        </div>
                      </div>

                      <ChevronRight className={`w-4 h-4 ${isActive ? 'text-rose-500' : 'text-slate-300'}`} />
                    </button>
                  );
                })}
              </div>

              {/* Fast Emergency Call & Copy Shortcut inside Mobile Drawer */}
              <div className="pt-2 border-t border-slate-100/80 grid grid-cols-2 gap-2 px-1">
                <div className="flex items-center gap-1 bg-rose-500 rounded-xl p-1 shadow-xs">
                  <a
                    href="tel:112"
                    className="flex-1 py-1.5 px-2 text-white text-[11px] font-black text-center flex items-center justify-center gap-1 hover:opacity-90 transition-opacity"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call 112</span>
                  </a>
                  <button
                    type="button"
                    onClick={(e) => handleCopyMobileNumber('112', e)}
                    className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer"
                    title="Copy 112"
                    aria-label="Copy 112"
                  >
                    {copiedMobileNumber === '112' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-200" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-1 bg-slate-900 rounded-xl p-1 shadow-xs">
                  <a
                    href="tel:6232"
                    className="flex-1 py-1.5 px-2 text-white text-[11px] font-bold text-center flex items-center justify-center gap-1 hover:opacity-90 transition-opacity"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Call 6232</span>
                  </a>
                  <button
                    type="button"
                    onClick={(e) => handleCopyMobileNumber('6232', e)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
                    title="Copy 6232"
                    aria-label="Copy 6232"
                  >
                    {copiedMobileNumber === '6232' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </header>
  );
};