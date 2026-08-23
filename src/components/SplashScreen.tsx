import React, { useState, useEffect } from 'react';
import { ShieldCheck, Heart, Sparkles, Activity } from 'lucide-react';
import { SupportedLocale } from '../types';

interface SplashScreenProps {
  onComplete: () => void;
  locale?: SupportedLocale;
  maxDuration?: number; // default 2000ms (2 sec max)
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  locale = 'en',
  maxDuration = 2000,
}) => {
  const [progress, setProgress] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / (maxDuration - 250)) * 100));
      setProgress(pct);

      if (elapsed >= maxDuration - 300) {
        setIsFadingOut(true);
      }

      if (elapsed >= maxDuration) {
        clearInterval(interval);
        onComplete();
      }
    }, 25);

    return () => clearInterval(interval);
  }, [maxDuration, onComplete]);

  const handleSkip = () => {
    setIsFadingOut(true);
    setTimeout(onComplete, 200);
  };

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-radial from-[#fff5f5] via-[#f7e9e4] to-[#fae2dc] cursor-pointer transition-all duration-300 select-none ${
        isFadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      role="dialog"
      aria-label="Loading Kokoodi Health"
    >
      {/* Soft Ambient Aurora Background Orbs */}
      <div className="absolute w-96 h-96 rounded-full bg-gradient-to-tr from-rose-300/35 via-pink-300/25 to-purple-300/20 blur-3xl -top-20 -left-20 animate-pulse pointer-events-none" />
      <div className="absolute w-96 h-96 rounded-full bg-gradient-to-br from-amber-200/30 via-rose-200/30 to-pink-200/20 blur-3xl -bottom-20 -right-20 animate-pulse pointer-events-none" />

      {/* Main Glass Centerpiece */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-md w-full">
        
        {/* Animated Brand Emblem with Pulse Waves */}
        <div className="relative mb-6 flex items-center justify-center">
          {/* Concentric Pulse Rings */}
          <div className="absolute w-28 h-28 rounded-full bg-rose-400/20 animate-ping opacity-60 pointer-events-none" />
          <div className="absolute w-36 h-36 rounded-full border border-rose-300/40 animate-pulse pointer-events-none" />
          
          {/* Logo Badge Container */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/90 backdrop-blur-xl border border-white shadow-[0_15px_35px_rgba(244,63,94,0.22)] flex items-center justify-center relative [box-shadow:inset_0_2px_4px_0_rgba(255,255,255,1),0_16px_40px_rgba(244,63,94,0.25)]">
            
            {/* Kokoodi Heart & Stethoscope Vector Emblem */}
            <svg className="w-11 h-11 sm:w-13 sm:h-13 transition-transform transform group-hover:scale-110" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                stroke="url(#splash-logo-grad)"
                strokeWidth="1.8"
                fill="none"
              />
              <circle cx="12" cy="11" r="2.2" stroke="#ec4899" strokeWidth="1.5" fill="#fff" />
              <path d="M12 13.2v3.5" stroke="#ec4899" strokeWidth="1.5" strokeLinecap="round" />
              <defs>
                <linearGradient id="splash-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="50%" stopColor="#ec4899" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>

            {/* Sparkle Tag */}
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-tr from-amber-400 to-rose-400 flex items-center justify-center shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
        </div>

        {/* Company Title */}
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-tight mb-1">
          Kokoodi Health
        </h1>
        
        <p className="text-xs sm:text-sm font-semibold text-rose-600 mb-2 uppercase tracking-wider">
          {locale === 'pcm' ? 'Public Health Companion' : 'Public Health Information Companion'}
        </p>

        <p className="text-xs text-slate-600 max-w-xs leading-relaxed mb-6 font-normal">
          {locale === 'pcm'
            ? 'Dey load verified health guide for English & Nigerian Pidgin...'
            : 'Connecting communities to verified clinical guidance & maternal health...'}
        </p>

        {/* 2-Second Smooth Progress Bar */}
        <div className="w-48 sm:w-56 h-1.5 rounded-full bg-slate-200/80 overflow-hidden shadow-inner mb-3">
          <div
            className="h-full bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 transition-all duration-75 rounded-full shadow-xs"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* NCDC & Verified Badges */}
        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-semibold">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            NCDC & NPHCDA Aligned
          </span>
          <span>•</span>
          <span className="text-rose-500">Tap anywhere to skip</span>
        </div>

      </div>
    </div>
  );
};
