import React, { useState } from 'react';
import {
  PhoneCall,
  AlertTriangle,
  HeartPulse,
  ShieldAlert,
  Hospital,
  MapPin,
  Clock,
  CheckCircle,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { SupportedLocale } from '../types';

interface EmergencyHelpProps {
  locale: SupportedLocale;
  onSelectArticle: (articleId: string) => void;
}

export const EmergencyHelp: React.FC<EmergencyHelpProps> = ({ locale, onSelectArticle }) => {
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);

  const hotlines = [
    {
      title: 'Nigeria National Emergency Services',
      number: '112',
      cleanNumber: '112',
      description: 'Toll-free 24/7 national emergency dispatcher across all 36 states and FCT.',
      badge: 'Toll-Free 24/7',
      color: 'from-rose-500 to-red-600',
    },
    {
      title: 'Nigeria Centre for Disease Control (NCDC)',
      number: '6232',
      cleanNumber: '6232',
      description: 'Disease outbreak reporting (cholera, yellow fever, meningitis, lassa fever).',
      badge: 'Public Health',
      color: 'from-emerald-600 to-teal-700',
    },
    {
      title: 'National Primary Health Care Agency (NPHCDA)',
      number: '0800-100-1111',
      cleanNumber: '08001001111',
      description: 'Vaccine schedules, maternal clinic locations, and immunisation queries.',
      badge: 'Primary Health',
      color: 'from-indigo-600 to-blue-700',
    },
  ];

  const handleCopyNumber = (num: string) => {
    navigator.clipboard.writeText(num);
    setCopiedNumber(num);
    setTimeout(() => {
      setCopiedNumber(null);
    }, 2200);
  };

  const maternalRedFlags = [
    'Heavy vaginal bleeding (soaking more than 2 pads an hour)',
    'Severe persistent headache with blurred vision or spots before eyes',
    'Sudden massive swelling of face, fingers, or feet (Pre-eclampsia sign)',
    'High fever accompanied by shivering or chills',
    'Baby movement stops or drastically slows down in the third trimester',
    'Water breaking prematurely before labor contractions start',
  ];

  const childRedFlags = [
    'Convulsions or fits during fever',
    'Inability to drink or breastfeed; vomiting everything',
    'Extremely fast breathing or chest drawing inward deeply',
    'Sunken eyes and lethargy (Severe dehydration from diarrhoea)',
    'Severe burns covering hands, face, joints, or genitals',
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Emergency Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-red-600/95 via-rose-600/90 to-pink-700/95 backdrop-blur-2xl border border-white/30 text-white shadow-xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold text-white">
          <PhoneCall className="w-3.5 h-3.5 animate-bounce" />
          <span>{locale === 'pcm' ? 'Emergency Health Help for Nigeria' : 'Nigeria Emergency & Clinic Directory'}</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
          {locale === 'pcm'
            ? 'When to Rush Go Hospital Sharp Sharp'
            : 'Immediate Medical Action & Emergency Hotlines'}
        </h2>

        <p className="text-sm text-rose-100 max-w-2xl leading-relaxed">
          {locale === 'pcm'
            ? 'Kokoodi companion dey for education only. If life dey in danger, call these toll-free numbers, copy them to your dialer, or carry person go nearest Primary Health Centre immediately.'
            : 'Kokoodi provides public health educational advice. In an acute medical emergency or labor, immediately call these toll-free numbers or visit the nearest Primary Health Centre.'}
        </p>
      </div>

      {/* Emergency Toll-Free Hotlines */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {hotlines.map((h, i) => {
          const isCopied = copiedNumber === h.number;

          return (
            <div
              key={i}
              className="p-5 rounded-3xl liquid-glass-interactive flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100/90 text-slate-700">
                    {h.badge}
                  </span>
                  
                  {/* Click to Copy Badge button */}
                  <button
                    onClick={() => handleCopyNumber(h.number)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      isCopied
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs'
                        : 'bg-white/80 hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200/80 backdrop-blur-sm'
                    }`}
                    title={`Click to copy ${h.number}`}
                    aria-label={`Copy phone number ${h.number}`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                
                <h3 className="text-sm font-bold text-slate-900">
                  {h.title}
                </h3>
                <p className="text-xs text-slate-600">
                  {h.description}
                </p>
              </div>

              {/* Action Buttons: Direct Dial + Fast Copy */}
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={`tel:${h.cleanNumber}`}
                  className={`flex-1 py-2.5 px-3 rounded-2xl bg-gradient-to-r ${h.color} text-white font-bold text-center text-xs sm:text-sm shadow-md hover:opacity-95 transition-opacity flex items-center justify-center gap-2 [box-shadow:inset_0_1px_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(0,0,0,0.1)]`}
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call {h.number}</span>
                </a>
                
                <button
                  onClick={() => handleCopyNumber(h.number)}
                  className={`p-2.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-center shrink-0 ${
                    isCopied
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700 shadow-xs'
                      : 'bg-white/80 hover:bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                  title={`Click to copy ${h.number}`}
                  aria-label={`Click to copy ${h.number}`}
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Red-Flag Symptoms (When to Rush to Clinic) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Maternal Red Flags */}
        <div className="p-6 rounded-3xl liquid-glass-card space-y-4 transition-all">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-rose-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              <span>{locale === 'pcm' ? 'Pregnancy Red Flags (Rush Go Clinic)' : 'Maternal Health Warning Signs'}</span>
            </h3>
            <button
              onClick={() => onSelectArticle('6')}
              className="text-xs text-rose-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Read Guide</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-700">
            {maternalRedFlags.map((flag, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Child Red Flags */}
        <div className="p-6 rounded-3xl liquid-glass-card space-y-4 transition-all">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-amber-600 flex items-center gap-2">
              <HeartPulse className="w-5 h-5" />
              <span>{locale === 'pcm' ? 'Child Red Flags (Danger Signs)' : 'Child & Infant Danger Signs'}</span>
            </h3>
            <button
              onClick={() => onSelectArticle('1')}
              className="text-xs text-amber-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Malaria Guide</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-700">
            {childRedFlags.map((flag, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>

    </div>
  );
};

