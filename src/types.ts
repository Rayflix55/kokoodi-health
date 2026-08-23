export type SupportedLocale = 'en' | 'pcm' | 'ig' | 'yo' | 'ha';

export interface RawSheetArticle {
  id: string;
  topic_id: string;
  status: string;
  last_updated: string;
  author?: string;
}

export interface RawSheetTranslation {
  article_id: string;
  locale: string;
  title: string;
  summary: string;
  body: string;
}

export interface RawSheetTopic {
  topic_id: string;
  display_name: string;
  aliases: string;
}

export interface CanonicalTopic {
  id: string;
  displayName: string;
  slug: string;
  articleCount: number;
  iconName?: string;
  description?: string;
}

export interface CanonicalArticle {
  id: string;
  topicId: string;
  topicDisplayName: string;
  status: 'published';
  lastUpdated: string;
  author: string;
  title: string;
  summary: string;
  body: string;
  locale: SupportedLocale;
  isFallback: boolean;
  availableLocales: SupportedLocale[];
  mergedFromIds?: string[];
  readingTimeMinutes: number;
}

export interface DroppedLogItem {
  droppedId: string;
  keptId: string;
  reason: string;
  rawTopic: string;
  rawTitle: string;
  status: string;
}

export interface CleaningStats {
  rawArticlesCount: number;
  canonicalArticlesCount: number;
  draftsExcludedCount: number;
  clustersMergedCount: number;
  translationsEnCount: number;
  translationsPcmCount: number;
  lastSyncedAt: string;
  cacheHit: boolean;
  syncLatencyMs: number;
}

export interface AskRequest {
  question: string;
  locale?: SupportedLocale;
}

export interface AskCitation {
  id: string;
  title: string;
  topic: string;
  snippet?: string;
}

export interface AskResponse {
  answer: string;
  citations: AskCitation[];
  locale: SupportedLocale;
  isOffTopic?: boolean;
  isMedicalRefusal?: boolean;
  isNotCovered?: boolean;
  disclaimer: string;
}

export interface DecisionDocData {
  briefInterpretation: string;
  mergeDecisions: DroppedLogItem[];
  schemaExtensibilityExplanation: string;
  architectureTradeoffs: string;
  aiUsageReflection: {
    howAiWasUsed: string;
    whatAiGotWrong: string;
    nextWeekPlan: string;
  };
  stats: CleaningStats;
}
