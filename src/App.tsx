import React, { useState, useEffect } from 'react';
import {
  Heart,
  Sparkles,
  BookOpen,
  Search,
  RefreshCw,
  PhoneCall,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Languages,
  Activity,
  ArrowRight,
  Filter,
  Globe,
  Stethoscope,
  ChevronUp,
  FileText,
  Clock,
  Copy,
  Check,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroVitals } from './components/HeroVitals';
import { AskCompanion } from './components/AskCompanion';
import { ArticleCard } from './components/ArticleCard';
import { ArticleCardSkeleton } from './components/ArticleCardSkeleton';
import { ArticleDetailModal } from './components/ArticleDetailModal';
import { DecisionLogView } from './components/DecisionLogView';
import { EmergencyHelp } from './components/EmergencyHelp';
import { SplashScreen } from './components/SplashScreen';
import { CanonicalArticle, CanonicalTopic, SupportedLocale, CleaningStats } from './types';

export default function App() {
  // State
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [currentTab, setCurrentTab] = useState<'explore' | 'ask' | 'topics' | 'decision-log' | 'emergency'>('explore');
  const [locale, setLocale] = useState<SupportedLocale>(() => {
    return (localStorage.getItem('kokoodi_locale') as SupportedLocale) || 'en';
  });

  const [articles, setArticles] = useState<CanonicalArticle[]>([]);
  const [topics, setTopics] = useState<CanonicalTopic[]>([]);
  const [stats, setStats] = useState<CleaningStats | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modal & Skeleton states
  const [selectedArticle, setSelectedArticle] = useState<CanonicalArticle | null>(null);
  const [isArticleModalOpen, setIsArticleModalOpen] = useState<boolean>(false);
  const [isArticleLoading, setIsArticleLoading] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const [copiedFooterNumber, setCopiedFooterNumber] = useState<string | null>(null);

  // Persist locale
  useEffect(() => {
    localStorage.setItem('kokoodi_locale', locale);
    loadContent();
  }, [locale, selectedTopic, searchQuery]);

  // Load articles and topics from Express backend
  const loadContent = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('locale', locale);
      if (selectedTopic && selectedTopic !== 'all') {
        params.set('topic', selectedTopic);
      }
      if (searchQuery.trim()) {
        params.set('search', searchQuery.trim());
      }

      const [resContent, resTopics] = await Promise.all([
        fetch(`/api/content?${params.toString()}`),
        fetch('/api/topics'),
      ]);

      const dataContent = await resContent.json();
      const dataTopics = await resTopics.json();

      if (dataContent.success) {
        setArticles(dataContent.articles);
        setStats(dataContent.stats);
      }
      if (dataTopics.success) {
        setTopics(dataTopics.topics);
      }
    } catch (err) {
      console.error('Error fetching content:', err);
    } finally {
      setLoading(false);
    }
  };

  // Real-time synchronization trigger
  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/sync', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        await loadContent();
        showToast(
          locale === 'pcm'
            ? 'Google Sheets cache don re-sync and clean successfully!'
            : 'Google Sheets cache re-synced & normalized!'
        );
      }
    } catch (err) {
      console.error('Error syncing:', err);
      showToast('Sync failed. Check network connection.');
    } finally {
      setIsSyncing(false);
    }
  };

  const showToast = (msg: string) => {
    setSyncToast(msg);
    setTimeout(() => setSyncToast(null), 3500);
  };

  const handleSelectArticleById = (articleId: string) => {
    setIsArticleModalOpen(true);
    setIsArticleLoading(true);

    const art = articles.find((a) => a.id === articleId);
    if (art) {
      setSelectedArticle(art);
      // Fluid skeleton transition for perceived performance
      setTimeout(() => {
        setIsArticleLoading(false);
      }, 260);
    } else {
      // Fetch specifically
      fetch(`/api/content/${articleId}?locale=${locale}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.article) {
            setSelectedArticle(data.article);
          }
        })
        .finally(() => {
          setTimeout(() => {
            setIsArticleLoading(false);
          }, 260);
        });
    }
  };

  const handleOpenArticle = (art: CanonicalArticle) => {
    setIsArticleModalOpen(true);
    setIsArticleLoading(true);
    setSelectedArticle(art);
    setTimeout(() => {
      setIsArticleLoading(false);
    }, 240);
  };

  const handleCopyFooterNumber = (num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedFooterNumber(num);
    setTimeout(() => {
      setCopiedFooterNumber(null);
    }, 2200);
  };

  const handleScrollToArticles = (topicId?: string) => {
    setCurrentTab('explore');
    if (topicId) {
      setSelectedTopic(topicId);
    } else {
      setSelectedTopic('all');
    }
    setSearchQuery('');
    setTimeout(() => {
      const section = document.getElementById('articles-section');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  // Calculate Pidgin fallback statistics
  const fallbackCount = articles.filter((a) => a.isFallback).length;
  const nativeCount = articles.length - fallbackCount;

  return (
    <div className="min-h-screen bg-[#f7e9e4] text-slate-900 transition-colors duration-200 flex flex-col font-sans selection:bg-rose-500 selection:text-white p-2.5 sm:p-5 lg:p-7 relative overflow-x-hidden">
      
      {/* 2-Second Max Splash Screen Branding */}
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} locale={locale} />}

      {/* Top-Right Soft Atmospheric Glow Aura */}
      <div className="fixed -top-24 -right-24 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-pink-300/40 via-rose-200/25 to-purple-300/20 blur-3xl pointer-events-none z-0" />
      <div className="fixed -bottom-24 -left-24 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-amber-200/20 via-pink-200/20 to-transparent blur-3xl pointer-events-none z-0" />

      {/* Main Encapsulating App Card */}
      <div className="relative z-10 max-w-[1360px] w-full mx-auto bg-white/95 rounded-[32px] sm:rounded-[42px] lg:rounded-[48px] shadow-[0_20px_60px_-15px_rgba(235,120,120,0.16)] border border-white/90 backdrop-blur-md overflow-hidden flex flex-col min-h-[92vh]">
        
        {/* Top Sticky Navigation with pill search, dot capsule, and profile icons */}
        <Navbar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          locale={locale}
          setLocale={setLocale}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          stats={stats}
          isSyncing={isSyncing}
          onSync={handleSync}
        />

        {/* Real-time Sync Toast Notification */}
        {syncToast && (
          <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-slate-900 text-white border border-rose-500/40 shadow-2xl text-xs font-bold animate-bounce flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{syncToast}</span>
          </div>
        )}

        {/* Main Container */}
        <main className="flex-1 w-full px-3 sm:px-6 lg:px-8 py-2 sm:py-4 space-y-8">
          
          {/* Tab 1: Explore Articles */}
          {currentTab === 'explore' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* Hero & Vitals Section (Exact replica of inspiration image) */}
              <HeroVitals
                locale={locale}
                setLocale={setLocale}
                stats={stats}
                selectedTopic={selectedTopic}
                setSelectedTopic={(topic) => handleScrollToArticles(topic)}
                onOpenAsk={() => setCurrentTab('ask')}
                onExploreAll={() => handleScrollToArticles('all')}
              />

              {/* Language Fallback Notice Bar */}
              {locale === 'pcm' && (
                <div
                  id="pidgin-fallback-summary-bar"
                  className="p-4 rounded-2xl bg-white/90 border border-amber-300/60 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <Languages className="w-4 h-4 text-rose-600 shrink-0" />
                    <span className="text-slate-800 font-medium">
                      <strong>Nigerian Pidgin Active:</strong> {nativeCount} articles translated in Pidgin, with {fallbackCount} displaying English fallback.
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 font-bold">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{nativeCount} Pidgin</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      <Globe className="w-3 h-3 text-amber-600" />
                      <span>{fallbackCount} Fallback</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Articles Section Header with Topic Badges */}
              <div
                id="articles-section"
                className="scroll-mt-24 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-rose-100"
              >
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-rose-500" />
                    <span>
                      {selectedTopic === 'all'
                        ? locale === 'pcm'
                          ? 'All Community Health Articles'
                          : 'Published Community Health Articles'
                        : topics.find((t) => t.id === selectedTopic)?.displayName || 'Articles'}
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Showing {articles.length} verified public health articles
                    {searchQuery ? ` matching "${searchQuery}"` : ''}
                  </p>
                </div>

                {/* Reset Filter Button if active */}
                {(selectedTopic !== 'all' || searchQuery) && (
                  <button
                    onClick={() => {
                      setSelectedTopic('all');
                      setSearchQuery('');
                    }}
                    className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
                  >
                    <span>Reset All Filters</span>
                  </button>
                )}
              </div>

              {/* Articles Grid */}
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <ArticleCardSkeleton key={n} />
                  ))}
                </div>
              ) : articles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {articles.map((art, idx) => (
                    <ArticleCard
                      key={art.id}
                      article={art}
                      locale={locale}
                      index={idx}
                      onSelect={(a) => handleOpenArticle(a)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 px-4 rounded-3xl bg-white border border-slate-200 space-y-4">
                  <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
                  <h3 className="text-lg font-bold text-slate-900">
                    No articles found
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Try searching for general keywords like "malaria", "water", "baby", or "pregnancy".
                  </p>
                  <button
                    onClick={() => {
                      setSelectedTopic('all');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-bold hover:bg-rose-600 transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              )}

              {/* Quick Ask Teaser at bottom of article list */}
              <div className="p-6 rounded-[32px] bg-white border border-rose-100 shadow-sm text-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <Sparkles className="w-4 h-4 text-rose-500" />
                    <h3 className="text-base sm:text-lg font-black">Have a specific question about your family's health?</h3>
                  </div>
                  <p className="text-xs text-slate-500 max-w-xl">
                    Ask our AI companion to search through all 16 published charity articles in plain English or Nigerian Pidgin with strict clinical safety guardrails.
                  </p>
                </div>
                <button
                  onClick={() => setCurrentTab('ask')}
                  className="px-5 py-2.5 rounded-full bg-slate-950 text-white font-bold text-xs hover:opacity-90 transition-all shrink-0 shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Ask AI Health Companion</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          )}

          {/* Tab 2: Ask AI Health Companion */}
          {currentTab === 'ask' && (
            <div className="space-y-6 animate-fadeIn">
              <AskCompanion
                locale={locale}
                onSelectArticle={(id) => handleSelectArticleById(id)}
              />
            </div>
          )}

          {/* Tab 3: Decision Log & Schema Explorer */}
          {currentTab === 'decision-log' && (
            <DecisionLogView />
          )}

          {/* Tab 4: Emergency Hotlines & Clinic Guidance */}
          {currentTab === 'emergency' && (
            <EmergencyHelp
              locale={locale}
              onSelectArticle={(id) => handleSelectArticleById(id)}
            />
          )}

        </main>

        {/* Professional Clinical Footer matching Brand Logo */}
        <footer className="w-full bg-white/95 backdrop-blur-md border-t border-rose-100/90 mt-16 transition-colors relative z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
            
            {/* Top Grid: Brand & Logo, Quick Hubs, Emergency Hotlines */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 pb-10 border-b border-slate-100">
              
              {/* Col 1: Brand & Logo */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div
                    onClick={() => {
                      setCurrentTab('explore');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-11 h-11 rounded-full bg-white shadow-sm border border-rose-100/90 flex items-center justify-center cursor-pointer group hover:scale-105 transition-all duration-300 relative shrink-0"
                    title="Kokoodi Health"
                  >
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                        stroke="url(#logo-grad-footer)"
                        strokeWidth="1.8"
                        fill="none"
                      />
                      <circle cx="12" cy="11" r="2.2" stroke="#ec4899" strokeWidth="1.5" fill="#fff" />
                      <path d="M12 13.2v3.5" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" />
                      <defs>
                        <linearGradient id="logo-grad-footer" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#f43f5e" />
                          <stop offset="60%" stopColor="#ec4899" />
                          <stop offset="100%" stopColor="#a855f7" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-black text-slate-950 text-base tracking-tight leading-none">
                      Kokoodi Health
                    </h3>
                    <p className="text-[11px] font-semibold text-rose-500 mt-0.5">
                      Public Health Companion
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Verified clinical guidance, symptom triage, and preventative health information published in clear English and Nigerian Pidgin.
                </p>

                <div className="flex items-center gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    NCDC Aligned
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                    Doctor Verified
                  </span>
                </div>
              </div>

              {/* Col 2: Navigation & Tools */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Platform Hubs
                </h4>
                <ul className="space-y-2 text-xs">
                  <li>
                    <button
                      onClick={() => {
                        setCurrentTab('explore');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-slate-600 hover:text-rose-600 transition-colors font-medium cursor-pointer flex items-center gap-1.5"
                    >
                      <span>Explore Health Library</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setCurrentTab('ask');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-slate-600 hover:text-rose-600 transition-colors font-medium cursor-pointer flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>AI Health Companion</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setCurrentTab('emergency');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-slate-600 hover:text-rose-600 transition-colors font-medium cursor-pointer flex items-center gap-1.5"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-rose-500" />
                      <span>Emergency Hotlines</span>
                    </button>
                  </li>
                  <li>
                    <button
                      onClick={() => {
                        setCurrentTab('decision-log');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="text-slate-600 hover:text-rose-600 transition-colors font-medium cursor-pointer flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5 text-indigo-500" />
                      <span>Decision Log & Schema</span>
                    </button>
                  </li>
                </ul>
              </div>

              {/* Col 3: Health Topics */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Key Health Topics
                </h4>
                <ul className="space-y-2 text-xs">
                  {topics.slice(0, 5).map((topic) => (
                    <li key={topic.id}>
                      <button
                        onClick={() => {
                          setSelectedTopic(topic.id);
                          setCurrentTab('explore');
                          window.scrollTo({ top: 500, behavior: 'smooth' });
                        }}
                        className="text-slate-600 hover:text-rose-600 transition-colors font-medium cursor-pointer flex items-center gap-1.5 text-left"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                        <span>{topic.displayName}</span>
                      </button>
                    </li>
                  ))}
                  {topics.length === 0 && (
                    <>
                      <li className="text-slate-500">Maternal & Child Health</li>
                      <li className="text-slate-500">Malaria & Fever Care</li>
                      <li className="text-slate-500">Water Sanitation & Hygiene</li>
                      <li className="text-slate-500">Cardiovascular & Blood Pressure</li>
                    </>
                  )}
                </ul>
              </div>

              {/* Col 4: National Hotlines Card */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Nigeria Emergency Services
                </h4>
                <div className="p-3.5 rounded-2xl bg-rose-50/60 border border-rose-100 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                        <PhoneCall className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-slate-900">National Emergency Toll-Free</div>
                        <a
                          href="tel:112"
                          className="text-sm font-black text-rose-600 hover:underline inline-block"
                        >
                          Dial 112
                        </a>
                      </div>
                    </div>

                    <button
                      onClick={() => handleCopyFooterNumber('112')}
                      className="p-1.5 rounded-lg bg-white hover:bg-rose-100/70 border border-rose-200/80 text-slate-600 hover:text-rose-700 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                      title="Click to copy 112"
                      aria-label="Click to copy 112"
                    >
                      {copiedFooterNumber === '112' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-[10px] text-emerald-700 font-bold">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-slate-500" />
                          <span className="text-[10px]">Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-rose-100/80">
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-bold text-slate-900">NCDC Disease Surveillance</div>
                        <a
                          href="tel:6232"
                          className="text-sm font-black text-emerald-700 hover:underline inline-block"
                        >
                          Dial 6232 (Toll Free)
                        </a>
                      </div>
                    </div>

                    <button
                      onClick={() => handleCopyFooterNumber('6232')}
                      className="p-1.5 rounded-lg bg-white hover:bg-emerald-100/70 border border-emerald-200/80 text-slate-600 hover:text-emerald-700 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shadow-2xs"
                      title="Click to copy 6232"
                      aria-label="Click to copy 6232"
                    >
                      {copiedFooterNumber === '6232' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-[10px] text-emerald-700 font-bold">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3 text-slate-500" />
                          <span className="text-[10px]">Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Bar: Clinical Disclaimer, Dual Language Info & Back to Top */}
            <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              
              <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
                <span className="font-semibold text-slate-700">
                  © 2026 Kokoodi Health Foundation
                </span>
                <span className="hidden sm:inline text-slate-300">•</span>
                <span className="text-[11px] text-slate-500">
                  Dual English & Nigerian Pidgin (ENG / PG) Grounded Platform
                </span>
              </div>

              <div className="flex items-center gap-4">
                <p className="text-[11px] text-slate-400 text-center sm:text-right max-w-sm">
                  Clinical advice is verified for educational purposes. In life-threatening emergencies, call 112 immediately.
                </p>
                <button
                  id="footer-back-to-top"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200/80 flex items-center justify-center shadow-2xs transition-all cursor-pointer shrink-0"
                  title="Back to top"
                  aria-label="Back to top"
                >
                  <ChevronUp className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>

            </div>

          </div>
        </footer>

      </div>

      {/* Full Article Detail Modal with Content-Specific Skeleton Loader */}
      <ArticleDetailModal
        isOpen={isArticleModalOpen}
        isLoading={isArticleLoading}
        article={selectedArticle}
        locale={locale}
        onClose={() => {
          setIsArticleModalOpen(false);
          setSelectedArticle(null);
          setIsArticleLoading(false);
        }}
        onSelectArticle={(id) => handleSelectArticleById(id)}
        allArticles={articles}
      />
    </div>
  );
}
