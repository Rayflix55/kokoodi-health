import React, { useState, useEffect } from 'react';
import {
  X,
  Clock,
  Calendar,
  User,
  Volume2,
  VolumeX,
  Share2,
  Check,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  ArrowLeft,
  GitMerge,
  ShieldCheck,
  Stethoscope,
  Heart,
  Globe,
  Sparkles,
} from 'lucide-react';
import { CanonicalArticle, SupportedLocale } from '../types';
import { speakNigerianVoice, stopSpeaking } from '../utils/speechUtils';

interface ArticleDetailModalProps {
  isOpen?: boolean;
  isLoading?: boolean;
  article: CanonicalArticle | null;
  locale: SupportedLocale;
  onClose: () => void;
  onSelectArticle: (articleId: string) => void;
  allArticles: CanonicalArticle[];
}

export const ArticleDetailModal: React.FC<ArticleDetailModalProps> = ({
  isOpen = true,
  isLoading = false,
  article,
  locale,
  onClose,
  onSelectArticle,
  allArticles,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Stop speaking when modal closes or article changes
  useEffect(() => {
    stopSpeaking();
    setIsSpeaking(false);
  }, [article?.id, isOpen]);

  // If modal is not open, don't render anything
  if (!isOpen && !article) return null;

  const handleSpeech = () => {
    if (!article) return;

    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    const textToRead = `${article.title}. Summary: ${article.summary}. Full Guide: ${article.body}`;
    speakNigerianVoice(textToRead, {
      locale,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const relatedArticles = article
    ? allArticles
        .filter((a) => a.topicId === article.topicId && a.id !== article.id)
        .slice(0, 3)
    : [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      
      {/* Modal Container */}
      <div
        id="article-detail-modal"
        className="relative w-full max-w-3xl rounded-3xl liquid-glass-card border border-white/90 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col max-h-[90vh]"
      >
        
        {/* ========================================================================= */}
        {/* TOP STICKY HEADER                                                         */}
        {/* ========================================================================= */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/85 backdrop-blur-md border-b border-white/80 [box-shadow:inset_0_1px_1px_0_rgba(255,255,255,0.9)]">
          {isLoading || !article ? (
            /* Skeleton Header */
            <div className="flex items-center gap-2.5">
              <div className="h-6 w-28 rounded-full skeleton-shimmer-rose" />
              <div className="h-4 w-20 rounded-md skeleton-shimmer" />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-100/90 text-rose-700">
                {article.topicDisplayName}
              </span>
              <span className="text-xs text-slate-400">Canonical #{article.id}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            {isLoading || !article ? (
              /* Skeleton Actions */
              <>
                <div className="w-8 h-8 rounded-full skeleton-shimmer" />
                <div className="w-8 h-8 rounded-full skeleton-shimmer" />
              </>
            ) : (
              <>
                {/* Audio Listen */}
                <button
                  onClick={handleSpeech}
                  className="p-2 rounded-full bg-white/80 hover:bg-slate-100 text-slate-700 border border-slate-200/80 transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer shadow-2xs"
                  title="Listen to article"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-4 h-4 text-rose-500" />
                      <span className="hidden sm:inline">Stop Audio</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-emerald-600" />
                      <span className="hidden sm:inline">Listen</span>
                    </>
                  )}
                </button>

                {/* Share / Copy */}
                <button
                  onClick={handleCopyLink}
                  className="p-2 rounded-full bg-white/80 hover:bg-slate-100 text-slate-700 border border-slate-200/80 transition-colors text-xs font-medium flex items-center gap-1 cursor-pointer shadow-2xs"
                  title="Copy share link"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
                </button>
              </>
            )}

            {/* Close Button */}
            <button
              id="close-article-modal-btn"
              onClick={() => {
                if (isSpeaking) window.speechSynthesis.cancel();
                onClose();
              }}
              className="p-2 rounded-full bg-white/80 hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200/80 transition-colors cursor-pointer shadow-2xs"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SCROLLABLE BODY (SKELETON OR ACTUAL CONTENT)                              */}
        {/* ========================================================================= */}
        <div className="overflow-y-auto px-6 py-6 sm:px-8 space-y-6">
          
          {isLoading || !article ? (
            /* ===================================================================== */
            /* CONTENT-SPECIFIC SKELETON LOADER                                      */
            /* ===================================================================== */
            <div id="article-skeleton-loader" className="space-y-6 animate-fadeIn">
              
              {/* 1. Status Banner Skeleton */}
              <div className="p-3.5 rounded-2xl border border-rose-100/80 bg-rose-50/30 flex items-center gap-3">
                <div className="w-5 h-5 rounded-full skeleton-shimmer-rose shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3.5 w-48 rounded-md skeleton-shimmer-rose" />
                  <div className="h-3 w-3/4 rounded-md skeleton-shimmer" />
                </div>
              </div>

              {/* 2. Article Title Skeleton (Multi-line bold headline) */}
              <div className="space-y-2.5 pt-1">
                <div className="h-8 sm:h-9 w-11/12 rounded-xl skeleton-shimmer" />
                <div className="h-8 sm:h-9 w-3/5 rounded-xl skeleton-shimmer" />
              </div>

              {/* 3. Metadata Row Skeleton (Author, Date, Reading time) */}
              <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full skeleton-shimmer-rose" />
                  <div className="h-3.5 w-28 rounded-md skeleton-shimmer" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full skeleton-shimmer" />
                  <div className="h-3.5 w-24 rounded-md skeleton-shimmer" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full skeleton-shimmer" />
                  <div className="h-3.5 w-20 rounded-md skeleton-shimmer" />
                </div>
              </div>

              {/* 4. Key Takeaway / Executive Summary Box Skeleton */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-50/80 to-pink-50/40 border border-rose-100 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full skeleton-shimmer-rose" />
                  <div className="h-3.5 w-44 rounded-md skeleton-shimmer-rose" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-full rounded-md skeleton-shimmer" />
                  <div className="h-4 w-11/12 rounded-md skeleton-shimmer" />
                  <div className="h-4 w-4/5 rounded-md skeleton-shimmer" />
                </div>
              </div>

              {/* 5. Detailed Body Article Content Skeleton (Realistic paragraphs & lists) */}
              <div className="space-y-4 pt-1">
                {/* Paragraph 1 */}
                <div className="space-y-2.5">
                  <div className="h-4 w-full rounded-md skeleton-shimmer" />
                  <div className="h-4 w-full rounded-md skeleton-shimmer" />
                  <div className="h-4 w-11/12 rounded-md skeleton-shimmer" />
                  <div className="h-4 w-2/3 rounded-md skeleton-shimmer" />
                </div>

                {/* Subheading placeholder */}
                <div className="pt-2">
                  <div className="h-5 w-48 rounded-lg skeleton-shimmer-rose" />
                </div>

                {/* Bullet items placeholder */}
                <div className="space-y-3 pl-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full skeleton-shimmer-rose shrink-0" />
                    <div className="h-4 w-5/6 rounded-md skeleton-shimmer" />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full skeleton-shimmer-rose shrink-0" />
                    <div className="h-4 w-4/5 rounded-md skeleton-shimmer" />
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-2 h-2 rounded-full skeleton-shimmer-rose shrink-0" />
                    <div className="h-4 w-3/4 rounded-md skeleton-shimmer" />
                  </div>
                </div>

                {/* Paragraph 2 */}
                <div className="space-y-2.5 pt-2">
                  <div className="h-4 w-full rounded-md skeleton-shimmer" />
                  <div className="h-4 w-11/12 rounded-md skeleton-shimmer" />
                  <div className="h-4 w-4/5 rounded-md skeleton-shimmer" />
                </div>
              </div>

              {/* 6. Clinical Verification Badge Skeleton */}
              <div className="p-4 rounded-2xl bg-white/70 border border-white/90 flex items-start gap-3">
                <div className="w-5 h-5 rounded-full skeleton-shimmer shrink-0 mt-0.5" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3.5 w-1/2 rounded-md skeleton-shimmer" />
                  <div className="h-3 w-4/5 rounded-md skeleton-shimmer" />
                </div>
              </div>

              {/* 7. Related Articles Grid Skeleton */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="h-4 w-40 rounded-md skeleton-shimmer" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-white/70 border border-white/90 space-y-2">
                    <div className="h-4 w-3/4 rounded-md skeleton-shimmer" />
                    <div className="h-3 w-full rounded-md skeleton-shimmer" />
                    <div className="h-3 w-2/3 rounded-md skeleton-shimmer" />
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/70 border border-white/90 space-y-2">
                    <div className="h-4 w-3/4 rounded-md skeleton-shimmer" />
                    <div className="h-3 w-full rounded-md skeleton-shimmer" />
                    <div className="h-3 w-2/3 rounded-md skeleton-shimmer" />
                  </div>
                </div>
              </div>

            </div>
          ) : (
            /* ===================================================================== */
            /* LOADED ARTICLE CONTENT                                                */
            /* ===================================================================== */
            <>
              {/* Fallback Notice Banner (Mandatory requirement) */}
              {locale === 'pcm' && article.isFallback && (
                <div
                  id="article-fallback-banner"
                  className="p-4 rounded-2xl bg-amber-50/90 backdrop-blur-md border border-amber-200/80 flex items-start gap-3 animate-fadeIn"
                >
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-amber-900 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-amber-700" />
                      <span>English Fallback Active</span>
                    </div>
                    <p>
                      No Nigerian Pidgin translation row exists in the Google Sheet for this article yet.
                      Showing verified English original while volunteer translations are in progress.
                    </p>
                  </div>
                </div>
              )}

              {locale === 'pcm' && !article.isFallback && (
                <div className="p-3 rounded-2xl bg-emerald-50/90 backdrop-blur-md border border-emerald-200/80 flex items-center gap-2 text-xs text-emerald-900 font-medium animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Verified Authentic Nigerian Pidgin Translation (locale: pcm)</span>
                </div>
              )}

              {/* Title */}
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                {article.title}
              </h1>

              {/* Metadata Row */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-rose-500" />
                  <span>{article.author || 'Clinical Editorial Team'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Last Updated: {article.lastUpdated || '2024-07-01'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{article.readingTimeMinutes} min read</span>
                </div>
              </div>

              {/* Summary / Key Takeaway Card */}
              {article.summary && (
                <div className="p-4 sm:p-5 rounded-2xl liquid-glass-rose space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-800 uppercase tracking-wider">
                    <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                    <span>{locale === 'pcm' ? 'Main Health Message (Summary)' : 'Executive Summary'}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed font-medium">
                    {article.summary}
                  </p>
                </div>
              )}

              {/* Full Article Content */}
              <div className="prose max-w-none text-slate-800 text-base leading-relaxed space-y-4">
                <p className="whitespace-pre-line font-normal">{article.body}</p>
              </div>

              {/* Merge Details Info (if applicable) */}
              {article.mergedFromIds && article.mergedFromIds.length > 0 && (
                <div className="p-4 rounded-2xl liquid-glass-card text-xs text-slate-600 space-y-1">
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <GitMerge className="w-3.5 h-3.5 text-rose-500" />
                    <span>Ingest Merge History (Rule #5)</span>
                  </div>
                  <p>
                    This canonical article combines raw near-duplicate advice from source IDs #{article.mergedFromIds.join(', #')} to provide a single comprehensive guide.
                  </p>
                </div>
              )}

              {/* Clinical Verification Notice */}
              <div className="p-4 rounded-2xl liquid-glass-card flex items-start gap-3 text-xs text-slate-500">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="leading-relaxed">
                    <strong>Kokoodi Public Health Standard:</strong> Sourced from Nigeria National Primary Health Care Development Agency (NPHCDA) guidelines and WHO Nigeria maternal/child protocols.
                  </p>
                </div>
              </div>

              {/* Related Articles from Topic */}
              {relatedArticles.length > 0 && (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                    {locale === 'pcm' ? 'More Articles on This Topic:' : 'Related Articles in this Domain:'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {relatedArticles.map((rel) => (
                      <div
                        key={rel.id}
                        onClick={() => onSelectArticle(rel.id)}
                        className="p-3.5 rounded-2xl liquid-glass-interactive cursor-pointer group"
                      >
                        <h4 className="text-xs font-bold text-slate-900 group-hover:text-rose-600 line-clamp-1">
                          {rel.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                          {rel.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

        </div>

      </div>

    </div>
  );
};

