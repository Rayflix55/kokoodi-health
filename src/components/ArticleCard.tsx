import React, { useRef, useEffect, useState } from 'react';
import {
  Clock,
  Calendar,
  User,
  ArrowUpRight,
  Sparkles,
  Languages,
  AlertCircle,
  CheckCircle2,
  Share2,
  GitMerge,
} from 'lucide-react';
import { CanonicalArticle, SupportedLocale } from '../types';

interface ArticleCardProps {
  article: CanonicalArticle;
  locale: SupportedLocale;
  onSelect: (article: CanonicalArticle) => void;
  index?: number;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article, locale, onSelect, index = 0 }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const getTopicColor = (topicId: string) => {
    switch (topicId) {
      case 'malaria':
        return 'bg-amber-100 text-amber-800 border-amber-200/60';
      case 'maternal-health':
        return 'bg-rose-100 text-rose-800 border-rose-200/60';
      case 'nutrition':
        return 'bg-orange-100 text-orange-800 border-orange-200/60';
      case 'hygiene':
        return 'bg-teal-100 text-teal-800 border-teal-200/60';
      case 'clean-water':
        return 'bg-blue-100 text-blue-800 border-blue-200/60';
      case 'first-aid':
        return 'bg-red-100 text-red-800 border-red-200/60';
      case 'immunisation':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200/60';
      case 'family-planning':
        return 'bg-purple-100 text-purple-800 border-purple-200/60';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200/60';
    }
  };

  return (
    <div
      ref={cardRef}
      id={`article-card-${article.id}`}
      onClick={() => onSelect(article)}
      style={{
        transitionDelay: `${(index % 3) * 80}ms`,
      }}
      className={`scroll-reveal-card ${
        isVisible ? 'is-visible' : ''
      } liquid-glass-interactive group relative flex flex-col justify-between p-5 sm:p-6 rounded-3xl cursor-pointer overflow-hidden transform hover:-translate-y-1`}
    >
      
      {/* Top Header: Topic Tag & Language Status Badge */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${getTopicColor(
              article.topicId
            )}`}
          >
            {article.topicDisplayName}
          </span>

          {/* Fallback vs Native Language Badge */}
          {locale === 'pcm' && article.isFallback ? (
            <span
              id={`fallback-badge-${article.id}`}
              className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60"
              title="No Nigerian Pidgin translation in sheet; falling back to English"
            >
              <AlertCircle className="w-3 h-3 text-amber-500" />
              <span>English Fallback</span>
            </span>
          ) : locale === 'pcm' && !article.isFallback ? (
            <span
              className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60"
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              <span>Pidgin Translation</span>
            </span>
          ) : (
            <span className="text-[10px] font-medium text-slate-400">
              ID #{article.id}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-rose-600 transition-colors line-clamp-2">
          {article.title}
        </h3>

        {/* Summary Snippet */}
        <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
          {article.summary}
        </p>

        {/* Merged Cluster Indicator (if applicable) */}
        {article.mergedFromIds && article.mergedFromIds.length > 0 && (
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-medium text-slate-600">
            <GitMerge className="w-3 h-3 text-rose-500" />
            <span>Merged near-duplicates #{article.mergedFromIds.join(', #')}</span>
          </div>
        )}
      </div>

      {/* Footer: Metadata and Read Action */}
      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{article.readingTimeMinutes} min read</span>
          </div>
          <div className="flex items-center gap-1 hidden sm:flex">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{article.lastUpdated || '2024-07-01'}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 font-bold text-rose-600 group-hover:translate-x-0.5 transition-transform">
          <span>{locale === 'pcm' ? 'Read Guide' : 'Read Guide'}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </div>
      </div>

    </div>
  );
};

