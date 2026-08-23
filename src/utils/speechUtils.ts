/**
 * Nigerian Voice & Speech Synthesis Utility
 * Provides authentic, high-quality Text-To-Speech with prioritized Nigerian accents
 * (en-NG, pcm, African/Commonwealth voices) and phonetic smoothing for Nigerian Pidgin.
 */

export interface SpeechOptions {
  locale?: string;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
  onPause?: () => void;
  onResume?: () => void;
}

let cachedVoices: SpeechSynthesisVoice[] = [];

// Initialize voices cache
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const loadVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
  loadVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

/**
 * Get all available system voices
 */
export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  if (cachedVoices.length === 0) {
    cachedVoices = window.speechSynthesis.getVoices();
  }
  return cachedVoices;
}

/**
 * Find the most authentic Nigerian voice available on the client device
 */
export function getBestNigerianVoice(locale: string = 'en'): SpeechSynthesisVoice | null {
  const voices = getAvailableVoices();
  if (!voices || voices.length === 0) return null;

  // 1. Direct Nigerian locale match (en-NG or pcm)
  const ngExactVoice = voices.find(
    (v) =>
      v.lang.toLowerCase() === 'en-ng' ||
      v.lang.toLowerCase() === 'pcm' ||
      v.lang.toLowerCase().startsWith('en-ng')
  );
  if (ngExactVoice) return ngExactVoice;

  // 2. Named Nigerian voices in Chrome/Edge/Windows/Android (e.g. "Google English (Nigeria)", "Microsoft Ebele", "Microsoft Elohor", "Naija", "African")
  const ngNamedVoice = voices.find((v) => {
    const name = v.name.toLowerCase();
    return (
      name.includes('nigeria') ||
      name.includes('ebele') ||
      name.includes('elohor') ||
      name.includes('lagos') ||
      name.includes('naija') ||
      name.includes('african')
    );
  });
  if (ngNamedVoice) return ngNamedVoice;

  // 3. West African / African English accents (e.g. en-GH, en-ZA, en-KE)
  const africanVoice = voices.find((v) => {
    const lang = v.lang.toLowerCase();
    return lang.startsWith('en-gh') || lang.startsWith('en-za') || lang.startsWith('en-ke');
  });
  if (africanVoice) return africanVoice;

  // 4. Commonwealth / British English (en-GB) which provides the closest melodic phonetics to West African English
  const gbVoice = voices.find((v) => v.lang.toLowerCase().startsWith('en-gb'));
  if (gbVoice) return gbVoice;

  // 5. Default English voice fallback
  const defaultEnglish = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  return defaultEnglish || voices[0] || null;
}

/**
 * Clean and normalize text for speech synthesis, optimizing for Nigerian Pidgin phonetics
 */
export function prepareTextForSpeech(text: string, locale: string = 'en'): string {
  if (!text) return '';

  let cleaned = text
    .replace(/\*\*(.*?)\*\*/g, '$1') // remove bold asterisks
    .replace(/\*(.*?)\*/g, '$1')     // remove italic asterisks
    .replace(/#{1,6}\s?/g, '')       // remove markdown headers
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // markdown links
    .replace(/`{1,3}.*?`{1,3}/g, '') // code blocks
    .replace(/⚠️/g, 'Warning: ')
    .replace(/✅/g, '')
    .replace(/•/g, ', ')
    .replace(/\n\n+/g, '. ')
    .replace(/\n/g, ' ')
    .trim();

  // If Pidgin, expand some terms to sound more natural when spoken by synthesized voices
  if (locale === 'pcm') {
    cleaned = cleaned
      .replace(/\bPHC\b/g, 'Primary Health Centre')
      .replace(/\bNCDC\b/g, 'N C D C')
      .replace(/\bORS\b/g, 'O R S solution')
      .replace(/\b112\b/g, 'one one two')
      .replace(/\b6232\b/g, 'six two three two');
  }

  return cleaned;
}

/**
 * Speak text with Nigerian voice priorities and cadence tuning
 */
export function speakNigerianVoice(text: string, options: SpeechOptions = {}): SpeechSynthesisUtterance | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (options.onError) options.onError(new Error('SpeechSynthesis not supported'));
    return null;
  }

  // Cancel any existing utterance
  window.speechSynthesis.cancel();

  const preparedText = prepareTextForSpeech(text, options.locale);
  if (!preparedText) return null;

  const utterance = new SpeechSynthesisUtterance(preparedText);
  const bestVoice = getBestNigerianVoice(options.locale);

  if (bestVoice) {
    utterance.voice = bestVoice;
    utterance.lang = bestVoice.lang;
  } else {
    utterance.lang = options.locale === 'pcm' ? 'en-NG' : 'en-GB';
  }

  // Tuning cadence for natural Nigerian conversational flow:
  // Pidgin and West African English is best understood at slightly reduced rate (0.92 - 0.96) with warm pitch (1.02 - 1.06)
  utterance.rate = options.rate !== undefined ? options.rate : (options.locale === 'pcm' ? 0.92 : 0.95);
  utterance.pitch = options.pitch !== undefined ? options.pitch : 1.04;

  if (options.onStart) utterance.onstart = options.onStart;
  if (options.onEnd) utterance.onend = options.onEnd;
  if (options.onError) utterance.onerror = options.onError;
  if (options.onPause) utterance.onpause = options.onPause;
  if (options.onResume) utterance.onresume = options.onResume;

  window.speechSynthesis.speak(utterance);
  return utterance;
}

/**
 * Stop any active speech immediately
 */
export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Check if speech synthesis is currently active
 */
export function isSpeaking(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  return window.speechSynthesis.speaking;
}
