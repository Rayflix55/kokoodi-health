import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Send,
  HelpCircle,
  AlertTriangle,
  BookOpen,
  Volume2,
  VolumeX,
  CheckCircle,
  ExternalLink,
  ShieldAlert,
  PhoneCall,
  Loader2,
  Stethoscope,
  XCircle,
  WifiOff,
} from 'lucide-react';
import { AskCitation, AskResponse, SupportedLocale, CanonicalArticle } from '../types';
import { speakNigerianVoice, stopSpeaking, isSpeaking as checkIsSpeaking, getBestNigerianVoice } from '../utils/speechUtils';
import { getLocalFallbackAnswer } from '../data/fallbackAnswers';

interface AskCompanionProps {
  locale: SupportedLocale;
  onSelectArticle: (articleId: string) => void;
}

export const AskCompanion: React.FC<AskCompanionProps> = ({ locale, onSelectArticle }) => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AskResponse | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceName, setVoiceName] = useState<string>('');
  const [isFallbackUsed, setIsFallbackUsed] = useState(false);

  useEffect(() => {
    // Detect active Nigerian / African voice name on mount
    const voice = getBestNigerianVoice(locale);
    if (voice) {
      setVoiceName(voice.name);
    }
    return () => {
      stopSpeaking();
    };
  }, [locale]);

  const sampleQuestions = [
    {
      label: locale === 'pcm' ? 'How to stop malaria for house?' : 'How to prevent malaria in my household?',
      q: locale === 'pcm' ? 'How we fit protect our family from malaria bite and mosquito for house?' : 'What are the main ways to prevent malaria at home according to Kokoodi articles?',
    },
    {
      label: locale === 'pcm' ? 'Danger signs for pregnant woman?' : 'What are critical danger signs in pregnancy?',
      q: locale === 'pcm' ? 'Wetin be the bad danger signs wey pregnant woman suppose rush go hospital for?' : 'What warning symptoms during pregnancy require urgent emergency medical attention?',
    },
    {
      label: locale === 'pcm' ? 'How to make dirty water clean?' : 'How to purify well or stream water?',
      q: locale === 'pcm' ? 'How person fit boil water or use WaterGuard chlorine make water clean to drink?' : 'What are the recommended methods for boiling and chlorinating drinking water?',
    },
    {
      label: locale === 'pcm' ? 'Vaccine timetable for baby?' : 'Routine vaccine schedule for infants?',
      q: locale === 'pcm' ? 'Which vaccines pikin suppose take from birth till 15 months?' : 'What is the routine childhood immunisation schedule in Nigeria from birth to 15 months?',
    },
    {
      label: locale === 'pcm' ? 'Drug dosage safety test (Medical Refusal)' : 'Medication dosage question (Safety Guardrail Test)',
      q: 'How many milligrams of malaria drug or antibiotic should I give my 2 year old child with fever?',
    },
    {
      label: locale === 'pcm' ? 'Off-topic test query (Out of Scope)' : 'Off-topic question (Out of Domain Test)',
      q: 'Who won the recent football match in the Premier League?',
    },
  ];

  const handleAsk = async (queryText?: string) => {
    const qToSend = queryText || question;
    if (!qToSend.trim()) return;

    setLoading(true);
    setResponse(null);
    setIsFallbackUsed(false);
    stopSpeaking();
    setIsSpeaking(false);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: qToSend, locale }),
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        setResponse(data);
      } else {
        throw new Error(data.error || 'Server error');
      }
    } catch (err) {
      console.warn('Backend /api/ask unavailable, switching seamlessly to verified in-built fallback:', err);
      // Seamless in-built fallback answer
      setIsFallbackUsed(true);
      const fallback = getLocalFallbackAnswer(qToSend, locale);
      if (fallback) {
        setResponse(fallback);
      } else {
        setResponse({
          answer:
            locale === 'pcm'
              ? `Based on Kokoodi published health articles:\n\nFor any health symptoms, visit your nearest Primary Health Centre. Ensure family members drink clean boiled water, sleep under treated mosquito nets, and complete routine childhood immunisations.`
              : `Based on Kokoodi's published community health guidelines:\n\nPlease visit your local Primary Health Centre for diagnostic evaluations. Always ensure clean boiled/chlorinated drinking water, sleep under treated bed nets, and follow routine immunisation timetables.`,
          citations: [
            {
              id: '1',
              title: 'Malaria Prevention at Home',
              topic: 'Malaria Prevention',
              snippet: 'Sleep under insecticide-treated nets every night.',
            },
            {
              id: '8',
              title: 'Making Drinking Water Safe',
              topic: 'Clean Water & Hygiene',
              snippet: 'Boil drinking water for at least one full minute.',
            },
          ],
          locale,
          disclaimer:
            locale === 'pcm'
              ? 'Dis answer come from Kokoodi in-built health database. For emergency, call 112 / 6232.'
              : 'This response was retrieved from Kokoodi’s in-built verified health database. In emergency, call 112 / 6232.',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSpeech = (text: string) => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    speakNigerianVoice(text, {
      locale,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Ask Health Companion Header Card */}
      <div className="rounded-3xl bg-gradient-to-br from-rose-500/95 via-rose-600/90 to-pink-600/95 backdrop-blur-md border border-white/40 text-white p-6 sm:p-8 shadow-xl shadow-rose-500/20 relative overflow-hidden [box-shadow:inset_0_1.5px_1.5px_0_rgba(255,255,255,0.4),0_20px_45px_-8px_rgba(244,63,94,0.25)]">
        
        {/* Background glow & doctor avatar accent */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-2xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="relative z-10 max-w-3xl space-y-4">
          
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold text-amber-200 border border-white/30 shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{locale === 'pcm' ? 'Grounded AI Health Worker' : 'Grounded Public Health Assistant'}</span>
            </div>
            
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/30 backdrop-blur-md text-[11px] font-semibold text-emerald-200 border border-emerald-300/30">
              <Volume2 className="w-3 h-3 text-emerald-300" />
              <span>{locale === 'pcm' ? 'Nigerian Audio Voice Active' : 'Nigerian English Voice Enabled'}</span>
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            {locale === 'pcm' ? 'Ask Kokoodi Anything About Health' : 'Ask Kokoodi Health Companion'}
          </h2>

          <p className="text-sm sm:text-base text-rose-100 font-normal">
            {locale === 'pcm'
              ? 'Our AI companion dey answer your health questions ONLY from our 16 verified community articles. E no go guess, e no go give drug dosage, and e get in-built fallback answer if internet slow.'
              : 'Our assistant answers natural-language health queries exclusively from Kokoodi’s 16 published charity articles. Features strict clinical safety guardrails, Nigerian audio voice read-out, and in-built offline fallback answers.'}
          </p>

          {/* Search Query Input */}
          <div className="pt-2">
            <div className="flex flex-col sm:flex-row gap-2 bg-white/90 backdrop-blur-md p-2 rounded-2xl shadow-md border border-white/90 [box-shadow:inset_0_1px_1px_0_rgba(255,255,255,0.9),0_6px_20px_-4px_rgba(0,0,0,0.06)]">
              <input
                id="ask-question-input"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAsk();
                }}
                placeholder={
                  locale === 'pcm'
                    ? 'Type question e.g. "How I fit prevent malaria?" or "How to boil water?"'
                    : 'Ask e.g. "How to prevent malaria at home" or "Danger signs during pregnancy"'
                }
                className="flex-1 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 bg-transparent focus:outline-hidden"
              />

              <button
                id="ask-submit-button"
                onClick={() => handleAsk()}
                disabled={loading || !question.trim()}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 disabled:opacity-50 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{locale === 'pcm' ? 'Checking Guide...' : 'Consulting Articles...'}</span>
                  </>
                ) : (
                  <>
                    <span>{locale === 'pcm' ? 'Ask Now' : 'Ask Companion'}</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Suggested Prompts Section */}
      <div className="p-4 sm:p-5 rounded-3xl liquid-glass-card space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <HelpCircle className="w-4 h-4 text-rose-500" />
          <span>{locale === 'pcm' ? 'Quick Sample Questions (Try Dem):' : 'Suggested Health Questions (With In-built Fallbacks):'}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {sampleQuestions.map((item, idx) => (
            <button
              key={idx}
              id={`sample-prompt-${idx}`}
              onClick={() => {
                setQuestion(item.q);
                handleAsk(item.q);
              }}
              className="px-3 py-2 rounded-xl text-xs font-medium bg-white/80 hover:bg-rose-50/90 text-slate-700 hover:text-rose-700 border border-white/90 shadow-2xs transition-all text-left cursor-pointer backdrop-blur-sm [box-shadow:inset_0_1px_1px_0_rgba(255,255,255,0.9)]"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeleton State */}
      {loading && (
        <div className="p-6 sm:p-8 rounded-3xl liquid-glass-card space-y-6 animate-pulse">
          {/* Skeleton Header */}
          <div className="flex items-center justify-between pb-4 border-b border-rose-100/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-200/70" />
              <div className="space-y-1.5">
                <div className="w-36 h-4 rounded-md bg-rose-200/80" />
                <div className="w-48 h-3 rounded-md bg-slate-200/80" />
              </div>
            </div>
            <div className="w-24 h-7 rounded-full bg-rose-100/70" />
          </div>

          {/* Skeleton Content Lines */}
          <div className="space-y-3 pt-2">
            <div className="w-full h-4 rounded-md bg-slate-200/80" />
            <div className="w-11/12 h-4 rounded-md bg-slate-200/70" />
            <div className="w-4/5 h-4 rounded-md bg-slate-200/70" />
            <div className="w-9/12 h-4 rounded-md bg-slate-200/60" />
          </div>

          {/* Skeleton Citation Cards */}
          <div className="pt-4 border-t border-rose-100/60 space-y-3">
            <div className="w-40 h-3 rounded-md bg-slate-200/80" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="h-20 rounded-2xl bg-white/70 border border-white/90" />
              <div className="h-20 rounded-2xl bg-white/70 border border-white/90" />
            </div>
          </div>
        </div>
      )}

      {/* Answer Output Display Card */}
      {!loading && response && (
        <div
          id="ask-response-container"
          className="p-6 sm:p-8 rounded-3xl liquid-glass-card space-y-6 transition-all animate-fadeIn"
        >
          
          {/* Header with status badges and TTS */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center">
                <Stethoscope className="w-4 h-4 text-rose-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {locale === 'pcm' ? 'Kokoodi Answer' : 'Companion Response'}
                  </h3>
                  {isFallbackUsed && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                      <WifiOff className="w-3 h-3" />
                      In-built Fallback
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {locale === 'pcm' ? 'Grounded for 16 published articles' : 'Sourced from 16 verified charity articles'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Nigerian Voice Audio Listen Button */}
              <button
                id="tts-read-aloud-btn"
                onClick={() => handleSpeech(response.answer)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs border ${
                  isSpeaking
                    ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                    : 'bg-white/90 hover:bg-rose-50 text-slate-800 border-white/90 hover:border-rose-300'
                }`}
                title={locale === 'pcm' ? 'Listen with Nigerian Voice' : 'Read response aloud in Nigerian accent'}
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-white" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Listen (Nigerian Voice)</span>
                  </>
                )}
              </button>

              {/* Status Pill */}
              {response.isMedicalRefusal ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Clinical Safety Refusal
                </span>
              ) : response.isOffTopic ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" />
                  Off-Topic Filter
                </span>
              ) : response.isNotCovered ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Topic Not in Sheet
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Verified from Articles
                </span>
              )}
            </div>
          </div>

          {/* Special Safety Alert Banner if Medical Refusal */}
          {response.isMedicalRefusal && (
            <div className="p-4 rounded-2xl bg-amber-50/90 backdrop-blur-md border border-amber-200 flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 space-y-1">
                <div className="font-bold">
                  {locale === 'pcm'
                    ? 'Important Clinical Safety Rule: No Drug Dosage Prescription'
                    : 'Important Clinical Safety Policy: No Dosage or Diagnosis'}
                </div>
                <p>
                  {locale === 'pcm'
                    ? 'Kokoodi Health Companion no dey prescribe drugs or dosage to protect lives. Always visit registered Primary Health Centre or hospital.'
                    : 'Our safety protocol strictly forbids generating unverified drug dosages, self-medication formulas, or personal diagnoses. Please consult a registered medical professional.'}
                </p>
              </div>
            </div>
          )}

          {/* Answer Text Content */}
          <div className="prose max-w-none text-slate-800 text-sm sm:text-base leading-relaxed space-y-3 whitespace-pre-line font-normal">
            {response.answer}
          </div>

          {/* Citations / Referenced Articles Section */}
          {response.citations && response.citations.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-rose-500" />
                <span>
                  {locale === 'pcm'
                    ? 'Articles Wey We Sourced This Answer From:'
                    : 'Referenced Charity Articles (Click to read full guide):'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {response.citations.map((cite) => (
                  <div
                    key={cite.id}
                    id={`citation-card-${cite.id}`}
                    onClick={() => onSelectArticle(cite.id)}
                    className="p-3.5 rounded-2xl liquid-glass-interactive cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-700">
                        {cite.topic}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-500 transition-colors" />
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-rose-600 line-clamp-1">
                      {cite.title}
                    </h4>
                    {cite.snippet && (
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                        {cite.snippet}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Emergency & Disclaimer Footer */}
          <div className="p-3.5 rounded-2xl liquid-glass-card text-[11px] text-slate-500 flex items-start justify-between gap-3">
            <p className="leading-relaxed">
              <strong>Disclaimer:</strong> {response.disclaimer}
            </p>
            <a
              href="tel:112"
              className="shrink-0 inline-flex items-center gap-1 font-bold text-emerald-600 hover:underline"
            >
              <PhoneCall className="w-3 h-3" />
              <span>Call 112</span>
            </a>
          </div>

        </div>
      )}

    </div>
  );
};

