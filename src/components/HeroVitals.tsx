import React, { useEffect, useState } from 'react';
import {
  Activity,
  Sparkles,
  ArrowRight,
  MoreHorizontal,
  ExternalLink,
  ChevronRight,
  Heart,
  CheckCircle2,
  Stethoscope,
  Flame,
  Brain,
  User,
  Users,
  Compass,
} from 'lucide-react';
import { SupportedLocale, CleaningStats } from '../types';

interface HeroVitalsProps {
  locale: SupportedLocale;
  setLocale?: (locale: SupportedLocale) => void;
  stats: CleaningStats | null;
  selectedTopic: string;
  setSelectedTopic: (topic: string) => void;
  onOpenAsk: () => void;
  onExploreAll?: () => void;
}

export const HeroVitals: React.FC<HeroVitalsProps> = ({
  locale,
  setLocale,
  stats,
  selectedTopic,
  setSelectedTopic,
  onOpenAsk,
  onExploreAll,
}) => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY || window.pageYOffset || 0);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Compute smooth, subtle parallax offset & gradual fade out as user scrolls past hero
  const nurseOffsetY = Math.min(scrollY * 0.08, 28);
  const nurseScale = 1 + Math.min(scrollY * 0.00008, 0.015);
  // Gradually fade opacity from 1 down to 0 between 180px and 620px scroll
  const nurseOpacity = Math.max(0, Math.min(1, 1 - Math.max(0, scrollY - 180) / 440));

  return (
    <section className="relative overflow-hidden rounded-[24px] sm:rounded-[36px] lg:rounded-[44px] bg-white/80 backdrop-blur-2xl border border-white/90 shadow-[0_20px_50px_rgba(240,160,160,0.16)] p-4 sm:p-7 lg:p-10 transition-all duration-300 min-h-[580px] sm:min-h-[640px] lg:min-h-[680px] flex flex-col justify-between">
      
      {/* Background 4-Pointed Star Sparkle Grid Pattern */}
      <div className="absolute inset-0 bg-sparkle-grid pointer-events-none opacity-85" />

      {/* Top-Right Ambient Glow Aura matching the reference image */}
      <div className="absolute -top-16 -right-16 w-72 sm:w-[420px] h-72 sm:h-[420px] rounded-full bg-gradient-to-br from-pink-300/40 via-rose-200/30 to-purple-300/15 blur-3xl pointer-events-none" />

      {/* ========================================================================= */}
      {/* SEAMLESS STATIC BACKGROUND NURSE ELEMENT (With Smooth Scroll Parallax & Fade) */}
      {/* ========================================================================= */}
      <div
        id="hero-nurse-background-layer"
        className="absolute inset-0 bg-nurse-hero pointer-events-none select-none z-10"
        style={{
          '--nurse-scroll-y': `${nurseOffsetY}px`,
          '--nurse-scroll-scale': `${nurseScale}`,
          '--nurse-scroll-opacity': `${nurseOpacity}`,
        } as React.CSSProperties}
        aria-hidden="true"
      />

      {/* ========================================================================= */}
      {/* CORAL SINE-WAVE PULSE GRAPH SPANNING ACROSS THE CANVAS                    */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        <svg
          className="absolute top-4 sm:top-8 left-0 w-full h-[400px] sm:h-[520px]"
          viewBox="0 0 1200 480"
          fill="none"
          preserveAspectRatio="none"
        >
          {/* Main Coral Sine-Wave Path */}
          <path
            d="M 80 320 Q 300 370 460 290 T 720 230 Q 800 150 880 130 Q 950 115 1010 220 T 1180 310"
            stroke="url(#coral-line-grad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Dotted Vertical Guide Drop Line from Peak to Base */}
          <line
            x1="880"
            y1="130"
            x2="880"
            y2="320"
            stroke="#f43f5e"
            strokeWidth="1.8"
            strokeDasharray="4 5"
            opacity="0.8"
          />

          {/* Glowing Anchor Point Circle on Peak */}
          <circle cx="880" cy="130" r="10" fill="#f43f5e" />
          <circle cx="880" cy="130" r="5" fill="#ffffff" />

          <defs>
            <linearGradient id="coral-line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fecdd3" stopOpacity="0.4" />
              <stop offset="35%" stopColor="#fb7185" stopOpacity="0.9" />
              <stop offset="70%" stopColor="#f43f5e" stopOpacity="1" />
              <stop offset="88%" stopColor="#fb923c" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#fda4af" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* ========================================================================= */}
      {/* MAIN 2-SECTION / 12-COL CONTENT GRID                                      */}
      {/* ========================================================================= */}
      <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-stretch">
        
        {/* ======================= LEFT COLUMN (5 COLS) ======================= */}
        <div className="lg:col-span-5 xl:col-span-5 flex flex-col justify-between space-y-4 sm:space-y-6">
          
          {/* Main Hero Headline & Primary CTA Buttons (Flexbox Centered & Clear) */}
          <div className="flex flex-col justify-center items-start space-y-3 sm:space-y-4 py-1 sm:py-2 anim-hero-top-left">
            
            <div className="space-y-2 sm:space-y-3">
              <h1 className="text-3xl sm:text-5xl lg:text-[54px] xl:text-[60px] font-black tracking-tight text-slate-950 leading-[1.08] sm:leading-[1.05]">
                Always in touch with your{' '}
                <span className="font-serif italic font-normal text-[#f05365]">well-being</span>
              </h1>
              <p className="text-xs sm:text-base font-medium text-slate-600 max-w-md leading-relaxed">
                {locale === 'pcm'
                  ? 'Now, we get feature to monitor pulse. Correct health information wey dey easy to understand for everyone.'
                  : 'Now, we have feature to pulse monitoring. Verified public health guidance in plain English and Nigerian Pidgin.'}
              </p>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1 w-full sm:w-auto">
              <button
                id="hero-primary-ask-btn"
                onClick={onOpenAsk}
                className="flex-1 sm:flex-initial px-4 sm:px-5 py-2.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group"
              >
                <span>{locale === 'pcm' ? 'Ask AI Health Companion' : 'Ask AI Companion'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </button>
              <button
                id="hero-secondary-explore-btn"
                onClick={onExploreAll}
                className="px-4 sm:px-5 py-2.5 rounded-full bg-white hover:bg-rose-50/50 text-slate-800 border border-slate-200 text-xs sm:text-sm font-bold shadow-2xs hover:border-rose-200 transition-all cursor-pointer text-center"
              >
                {locale === 'pcm' ? 'Check Topics' : 'Explore Topics'}
              </button>
            </div>
          </div>

          {/* ================================================================= */}
          {/* WIDGET 1: 791/ms R-R interval with 4 striped metric bars         */}
          {/* ================================================================= */}
          <div className="p-4 rounded-3xl liquid-glass-card space-y-3 anim-hero-top-left" style={{ animationDelay: '0.12s' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shadow-2xs">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-black text-slate-900 flex items-baseline gap-0.5">
                    <span>791</span>
                    <span className="text-[10px] text-slate-400 font-medium">/ms</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold leading-none">
                    R-R interval
                  </div>
                </div>
              </div>
              
              <button className="text-slate-400 hover:text-slate-600 p-1">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Striped Progress Interval Blocks (1st is Diagonal Green Stripe) */}
            <div className="grid grid-cols-4 gap-2 pt-1">
              {/* Bar 1: Green Diagonal Stripe Hatch */}
              <div className="space-y-1 text-center">
                <div className="h-6 w-full rounded-md bg-diagonal-hatch-green border border-emerald-200/80 overflow-hidden shadow-2xs" />
                <div className="text-[10px] font-bold text-slate-700 leading-none">
                  850ms
                </div>
              </div>

              {/* Bar 2: Slate Diagonal Stripe Hatch */}
              <div className="space-y-1 text-center">
                <div className="h-6 w-full rounded-md bg-diagonal-hatch-slate border border-slate-200/80 overflow-hidden" />
                <div className="text-[10px] font-medium text-slate-400 leading-none">
                  841ms
                </div>
              </div>

              {/* Bar 3: Slate Diagonal Stripe Hatch */}
              <div className="space-y-1 text-center">
                <div className="h-6 w-full rounded-md bg-diagonal-hatch-slate border border-slate-200/80 overflow-hidden" />
                <div className="text-[10px] font-medium text-slate-400 leading-none">
                  871ms
                </div>
              </div>

              {/* Bar 4: Slate Diagonal Stripe Hatch */}
              <div className="space-y-1 text-center">
                <div className="h-6 w-full rounded-md bg-diagonal-hatch-slate border border-slate-200/80 overflow-hidden" />
                <div className="text-[10px] font-medium text-slate-400 leading-none">
                  881ms
                </div>
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* WIDGET 2: Following categories with 2 rows of pill badges        */}
          {/* ================================================================= */}
          <div className="p-4 rounded-3xl liquid-glass-rose space-y-3 anim-hero-bottom-left">
            
            {/* Row 1: Medical Knowledge, Fitness, Health (Black Active), Diet, Run, Fat */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSelectedTopic('all')}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ffb9ad] hover:bg-[#ffad9e] text-slate-800 transition-colors cursor-pointer"
              >
                Medical Knowledge
              </button>
              <button
                onClick={() => setSelectedTopic('malaria')}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ffb9ad] hover:bg-[#ffad9e] text-slate-800 transition-colors cursor-pointer"
              >
                Fitness
              </button>
              <button
                onClick={() => setSelectedTopic('maternal-health')}
                className="px-3 py-1 rounded-full text-[10px] font-bold bg-slate-950 text-white shadow-xs cursor-pointer"
              >
                Health
              </button>
              <button
                onClick={() => setSelectedTopic('nutrition')}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ffb9ad] hover:bg-[#ffad9e] text-slate-800 transition-colors cursor-pointer"
              >
                Diet
              </button>
              <button
                onClick={() => setSelectedTopic('clean-water')}
                className="px-2 py-1 rounded-full text-[10px] font-bold bg-[#ffb9ad] hover:bg-[#ffad9e] text-slate-800 transition-colors cursor-pointer"
              >
                Run
              </button>
              <button
                onClick={() => setSelectedTopic('hygiene')}
                className="px-2 py-1 rounded-full text-[10px] font-bold bg-[#ffb9ad] hover:bg-[#ffad9e] text-slate-800 transition-colors cursor-pointer"
              >
                Fat
              </button>
            </div>

            {/* Row 2: Reggie Food, Sickness (Black Active), Life Style, Lose weight, Immunity */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSelectedTopic('nutrition')}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ffb9ad] hover:bg-[#ffad9e] text-slate-800 transition-colors cursor-pointer"
              >
                Reggie Food
              </button>
              <button
                onClick={() => setSelectedTopic('first-aid')}
                className="px-3 py-1 rounded-full text-[10px] font-bold bg-slate-950 text-white shadow-xs cursor-pointer"
              >
                Sickness
              </button>
              <button
                onClick={() => setSelectedTopic('maternal-health')}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ffb9ad] hover:bg-[#ffad9e] text-slate-800 transition-colors cursor-pointer"
              >
                Life Style
              </button>
              <button
                onClick={() => setSelectedTopic('family-planning')}
                className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#ffb9ad] hover:bg-[#ffad9e] text-slate-800 transition-colors cursor-pointer"
              >
                Lose weight
              </button>
              <button
                onClick={() => setSelectedTopic('immunisation')}
                className="px-2 py-1 rounded-full text-[10px] font-bold bg-[#ffb9ad] hover:bg-[#ffad9e] text-slate-800 transition-colors cursor-pointer"
              >
                Immunity
              </button>
            </div>

            {/* Bottom Row: Following categories + Circle Arrow Button */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-black text-slate-900">
                Following categories
              </span>
              <button
                onClick={onExploreAll}
                className="w-8 h-8 rounded-full bg-white shadow-xs border border-white flex items-center justify-center text-slate-800 hover:scale-105 transition-transform cursor-pointer"
                title="View all topics"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>


        {/* ======================= RIGHT / CENTER HERO AREA (7 COLS) ======================= */}
        <div className="lg:col-span-7 xl:col-span-7 flex flex-col justify-between pt-2 space-y-8">
          
          {/* TOP RIGHT: 63 Mid range + "Your friends already here!" aligned with wave peak */}
          <div className="flex items-start justify-between pl-2 sm:pl-20 md:pl-36 lg:pl-48 anim-hero-top-right">
            
            {/* 63 Mid range directly at wave peak */}
            <div>
              <div className="text-3xl sm:text-5xl lg:text-[56px] font-black text-slate-900 leading-none">
                63
              </div>
              <div className="text-[11px] sm:text-xs font-semibold text-slate-500 pt-1">
                Mid range
              </div>
            </div>

            {/* "Your friends already here!" + Small Profile Pictures stack */}
            <div className="text-right space-y-1 sm:space-y-1.5">
              <div className="text-[10px] sm:text-[11px] font-bold text-slate-800 flex items-center justify-end gap-1 sm:gap-1.5">
                <Users className="w-3 h-3 text-rose-500 shrink-0" />
                <span>Your friends already here!</span>
              </div>
              <div className="flex items-center justify-end -space-x-1.5 sm:-space-x-2">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt="Friend 1"
                  className="w-5 h-5 sm:w-7 sm:h-7 rounded-full border-2 border-white object-cover shadow-2xs"
                  referrerPolicy="no-referrer"
                />
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
                  alt="Friend 2"
                  className="w-5 h-5 sm:w-7 sm:h-7 rounded-full border-2 border-white object-cover shadow-2xs"
                  referrerPolicy="no-referrer"
                />
                <img
                  src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
                  alt="Friend 3"
                  className="w-5 h-5 sm:w-7 sm:h-7 rounded-full border-2 border-white object-cover shadow-2xs"
                  referrerPolicy="no-referrer"
                />
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80"
                  alt="Friend 4"
                  className="w-5 h-5 sm:w-7 sm:h-7 rounded-full border-2 border-white object-cover shadow-2xs"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

          </div>


          {/* BOTTOM CLUSTER OVER NURSE SCRUBS: Cyan liquid glass card + 2 White widgets side-by-side */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 items-end pt-8 lg:pt-16">
            
            {/* 1. FLOATING LIQUID CYAN GLASS CARD: Diagnosis / Circulation / Option */}
            <div className="md:col-span-7 rounded-3xl liquid-glass-cyan p-4 sm:p-5 space-y-3.5 relative z-30 shadow-2xl anim-hero-bottom-left" style={{ animationDelay: '0.2s' }}>
              
              {/* Top Sub-Nav Tabs: Diagnosis (Active), Circulation, Option */}
              <div className="flex items-center justify-between gap-1.5">
                <button
                  onClick={onOpenAsk}
                  className="px-3.5 py-1 rounded-full bg-white/90 border border-rose-400 text-rose-600 text-[11px] font-bold shadow-xs cursor-pointer"
                >
                  Diagnosis
                </button>
                <button
                  onClick={() => setSelectedTopic('maternal-health')}
                  className="px-3 py-1 text-slate-700 text-[11px] font-semibold hover:text-slate-900 cursor-pointer"
                >
                  Circulation
                </button>
                <button
                  onClick={() => setSelectedTopic('all')}
                  className="px-3 py-1 text-slate-700 text-[11px] font-semibold hover:text-slate-900 cursor-pointer"
                >
                  Option
                </button>
              </div>

              {/* Middle Section: Avatar Stack + Share you result + Explore Button */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  {/* Avatars Stack */}
                  <div className="flex -space-x-2 shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=100&auto=format&fit=crop&q=80"
                      alt="Doctor 1"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white object-cover shadow-2xs"
                      referrerPolicy="no-referrer"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=100&auto=format&fit=crop&q=80"
                      alt="Doctor 2"
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white object-cover shadow-2xs"
                      referrerPolicy="no-referrer"
                    />
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-cyan-700 border-2 border-white flex items-center justify-center text-[9px] text-white font-black shadow-2xs">
                      +13
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-black text-slate-900 leading-tight">
                      Share you result
                    </div>
                    <div className="text-[10px] text-slate-600 leading-tight line-clamp-1">
                      Quick share your result with your best friends via app
                    </div>
                  </div>
                </div>

                {/* Explore Button */}
                <button
                  onClick={onOpenAsk}
                  className="px-3 py-1.5 rounded-full bg-slate-950 text-white text-[11px] font-bold flex items-center gap-1 hover:bg-slate-800 transition-colors shadow-xs shrink-0 cursor-pointer"
                >
                  <span>Explore</span>
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {/* Bottom Equalizer Spectrum Bars + Goal 784bp */}
              <div className="pt-2 border-t border-cyan-300/50 space-y-1.5">
                <div className="flex items-center justify-end">
                  <div className="flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Goal 784bp</span>
                  </div>
                </div>

                {/* Equalizer Frequency Bar Graph */}
                <div className="flex items-end justify-between h-9 px-1 gap-[2px]">
                  {[
                    30, 45, 60, 35, 70, 85, 40, 65, 50, 75, 90, 45, 60, 70, 85, 95, 60, 75, 80, 100, 70, 55, 65, 45, 35
                  ].map((height, idx) => {
                    const isGoal = idx >= 18 && idx <= 21;
                    return (
                      <div
                        key={idx}
                        className={`w-[3px] rounded-full transition-all ${
                          isGoal ? 'bg-emerald-500 h-full animate-pulse' : 'bg-slate-900'
                        }`}
                        style={{ height: `${height}%` }}
                      />
                    );
                  })}
                </div>
              </div>

            </div>


            {/* 2. RIGHT SUB-GRID: Running 7.2 KM & Mindfulness 4/7 side-by-side */}
            <div className="md:col-span-5 grid grid-cols-2 gap-3 relative z-30 anim-hero-bottom-right" style={{ animationDelay: '0.28s' }}>
              
              {/* CARD A: Running 7.2 KM with purple wavy line */}
              <div
                onClick={onOpenAsk}
                className="p-3.5 rounded-3xl liquid-glass-interactive space-y-2 cursor-pointer group flex flex-col justify-between min-h-[140px]"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-full bg-slate-950 text-amber-300 flex items-center justify-center shadow-xs">
                    <Flame className="w-4 h-4 text-amber-300" />
                  </div>
                  <button className="text-slate-400 group-hover:text-slate-700 p-0.5">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400 font-semibold leading-tight">
                    Running
                  </div>
                  <div className="text-base font-black text-slate-900 leading-tight">
                    7.2 KM
                  </div>
                </div>

                {/* Purple Wavy Sparkline Path with Nodes */}
                <div className="pt-1">
                  <svg className="w-full h-8" viewBox="0 0 200 40" fill="none">
                    <path
                      d="M 5 35 L 30 15 L 60 30 L 90 20 L 120 32 L 150 12 L 185 28"
                      stroke="#c084fc"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="30" cy="15" r="3" fill="#fff" stroke="#c084fc" strokeWidth="2" />
                    <circle cx="60" cy="30" r="3" fill="#fff" stroke="#c084fc" strokeWidth="2" />
                    <circle cx="90" cy="20" r="3" fill="#fff" stroke="#c084fc" strokeWidth="2" />
                    <circle cx="120" cy="32" r="3" fill="#fff" stroke="#c084fc" strokeWidth="2" />
                    <circle cx="150" cy="12" r="3.5" fill="#c084fc" />
                    <circle cx="185" cy="28" r="3" fill="#fff" stroke="#c084fc" strokeWidth="2" />
                  </svg>
                </div>
              </div>

              {/* CARD B: Mindfulness 4/7 with weekday orange bar graph */}
              <div
                onClick={() => setSelectedTopic('all')}
                className="p-3.5 rounded-3xl liquid-glass-interactive space-y-2 cursor-pointer group flex flex-col justify-between min-h-[140px]"
              >
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-full bg-slate-950 text-amber-300 flex items-center justify-center shadow-xs">
                    <Brain className="w-4 h-4 text-amber-300" />
                  </div>
                  <button className="text-slate-400 group-hover:text-slate-700 p-0.5">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400 font-semibold leading-tight">
                    Mindfulness
                  </div>
                  <div className="text-base font-black text-slate-900 leading-tight">
                    4/7
                  </div>
                </div>

                {/* Vertical Weekday Orange / Gray Bar Chart: S M T W T F S */}
                <div className="flex items-end justify-between pt-1 px-0.5">
                  {[
                    { day: 'S', height: 'h-3', active: false },
                    { day: 'M', height: 'h-7', active: true },
                    { day: 'T', height: 'h-2.5', active: false },
                    { day: 'W', height: 'h-8', active: true },
                    { day: 'T', height: 'h-3', active: false },
                    { day: 'F', height: 'h-6', active: false },
                    { day: 'S', height: 'h-2.5', active: false },
                  ].map((item, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1">
                      <div
                        className={`w-1.5 ${item.height} rounded-full transition-all ${
                          item.active ? 'bg-[#f97316]' : 'bg-slate-200'
                        }`}
                      />
                      <span className="text-[8px] font-semibold text-slate-400 leading-none">
                        {item.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
};
