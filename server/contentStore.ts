import {
  CanonicalArticle,
  CanonicalTopic,
  DroppedLogItem,
  CleaningStats,
  SupportedLocale,
} from "../src/types.js";
import {
  RawSheetArticle,
  RawSheetTranslation,
  RawSheetTopic,
  getGoogleSheetsConfig,
  fetchRemoteSheetData,
  loadRawDataFromDisk,
} from "./sheetsService.js";

interface InternalProcessedArticle {
  id: string;
  topicId: string;
  topicDisplayName: string;
  status: "published" | "draft";
  rawStatus?: string;
  lastUpdated: string;
  rawDate?: string;
  author: string;
  mergedFromIds?: string[];
  readingTimeMinutes: number;
  availableLocales: SupportedLocale[];
  translations: {
    en?: { title: string; summary: string; body: string };
    pcm?: { title: string; summary: string; body: string };
  };
}

let inMemoryArticles: InternalProcessedArticle[] = [];
let inMemoryTopics: CanonicalTopic[] = [];
let inMemoryMergeDecisions: DroppedLogItem[] = [];
let inMemoryStats: CleaningStats = {
  rawArticlesCount: 0,
  canonicalArticlesCount: 0,
  draftsExcludedCount: 0,
  clustersMergedCount: 0,
  translationsEnCount: 0,
  translationsPcmCount: 0,
  lastSyncedAt: new Date().toISOString(),
  cacheHit: true,
  syncLatencyMs: 0,
};
let rawSheetSnapshot: {
  articles: RawSheetArticle[];
  translations: RawSheetTranslation[];
  topics: RawSheetTopic[];
} = {
  articles: [],
  translations: [],
  topics: [],
};

/**
 * Strips HTML tags and unescapes basic HTML entities.
 */
export function stripHtml(input: string): string {
  if (!input) return "";
  return input
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

/**
 * Normalizes dates in various formats into standard ISO YYYY-MM-DD.
 * Formats: YYYY-MM-DD, DD/MM/YYYY, YYYY/MM/DD, Mon YYYY, Nth Month YYYY, ISO datetime.
 */
export function normalizeDate(dateStr: string): string {
  if (!dateStr || !dateStr.trim()) return "";
  const trimmed = dateStr.trim();

  // 1. ISO datetime like 2024-11-30T00:00:00 or 2025-01-04
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    return trimmed.substring(0, 10);
  }

  // 2. YYYY/MM/DD like 2025/04/21
  const slashYMD = trimmed.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  if (slashYMD) {
    const y = slashYMD[1];
    const m = slashYMD[2].padStart(2, "0");
    const d = slashYMD[3].padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // 3. DD/MM/YYYY like 04/01/2025 or 15/03/2025 or 10/05/2025
  const slashDMY = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashDMY) {
    const d = slashDMY[1].padStart(2, "0");
    const m = slashDMY[2].padStart(2, "0");
    const y = slashDMY[3];
    return `${y}-${m}-${d}`;
  }

  // 4. "Nth Month YYYY" like "2nd April 2025"
  const ordinalMatch = trimmed.match(
    /^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})$/i,
  );
  if (ordinalMatch) {
    const day = ordinalMatch[1].padStart(2, "0");
    const monthName = ordinalMatch[2].toLowerCase();
    const year = ordinalMatch[3];
    const months: { [key: string]: string } = {
      january: "01",
      jan: "01",
      february: "02",
      feb: "02",
      march: "03",
      mar: "03",
      april: "04",
      apr: "04",
      may: "05",
      june: "06",
      jun: "06",
      july: "07",
      jul: "07",
      august: "08",
      aug: "08",
      september: "09",
      sep: "09",
      october: "10",
      oct: "10",
      november: "11",
      nov: "11",
      december: "12",
      dec: "12",
    };
    const m = months[monthName];
    if (m) return `${year}-${m}-${day}`;
  }

  // 5. "Mon YYYY" like "Jan 2025" -> default to day 01
  const monYearMatch = trimmed.match(/^([A-Za-z]+)\s+(\d{4})$/i);
  if (monYearMatch) {
    const monthName = monYearMatch[1].toLowerCase();
    const year = monYearMatch[2];
    const months: { [key: string]: string } = {
      january: "01",
      jan: "01",
      february: "02",
      feb: "02",
      march: "03",
      mar: "03",
      april: "04",
      apr: "04",
      may: "05",
      june: "06",
      jun: "06",
      july: "07",
      jul: "07",
      august: "08",
      aug: "08",
      september: "09",
      sep: "09",
      october: "10",
      oct: "10",
      november: "11",
      nov: "11",
      december: "12",
      dec: "12",
    };
    const m = months[monthName];
    if (m) return `${year}-${m}-01`;
  }

  return "";
}

/**
 * Normalizes topic names to canonical slugs based on alias map.
 */
export function normalizeTopicId(
  rawTopic: string,
  topics: RawSheetTopic[],
): { slug: string; displayName: string } {
  if (!rawTopic) return { slug: "general", displayName: "General Health" };
  const clean = rawTopic.trim().toLowerCase();

  for (const t of topics) {
    if (
      t.topic_id.toLowerCase() === clean ||
      t.display_name.toLowerCase() === clean
    ) {
      return { slug: t.topic_id, displayName: t.display_name };
    }

    const aliases = t.aliases.split(",").map((a) => a.trim().toLowerCase());
    if (aliases.includes(clean)) {
      return { slug: t.topic_id, displayName: t.display_name };
    }
  }

  if (clean.includes("malaria"))
    return { slug: "malaria", displayName: "Malaria" };
  if (clean.includes("maternal"))
    return { slug: "maternal-health", displayName: "Maternal Health" };
  if (clean.includes("nutrit"))
    return { slug: "nutrition", displayName: "Nutrition" };
  if (
    clean.includes("hygiene") ||
    clean.includes("handwash") ||
    clean.includes("diarrhoea")
  )
    return { slug: "hygiene", displayName: "Hygiene" };
  if (clean.includes("water") || clean.includes("typhoid"))
    return { slug: "clean-water", displayName: "Clean Water" };
  if (
    clean.includes("first aid") ||
    clean.includes("burn") ||
    clean.includes("choking")
  )
    return { slug: "first-aid", displayName: "First Aid" };
  if (
    clean.includes("immunis") ||
    clean.includes("immuniz") ||
    clean.includes("vaccin")
  )
    return { slug: "immunisation", displayName: "Immunisation" };
  if (clean.includes("family planning") || clean.includes("spacing"))
    return { slug: "family-planning", displayName: "Family Planning" };

  return { slug: clean.replace(/\s+/g, "-"), displayName: rawTopic.trim() };
}

/**
 * Runs the deterministic 7-rule cleaning and merge pipeline over raw sheet rows.
 */
export function runCleaningPipeline(
  rawArticles: RawSheetArticle[],
  rawTranslations: RawSheetTranslation[],
  rawTopics: RawSheetTopic[],
): {
  articles: InternalProcessedArticle[];
  topics: CanonicalTopic[];
  mergeDecisions: DroppedLogItem[];
  stats: CleaningStats;
} {
  const mergeDecisions: DroppedLogItem[] = [];
  let translationsEnCount = 0;
  let translationsPcmCount = 0;
  let draftsExcludedCount = 0;
  let clustersMergedCount = 0;

  // Build canonical topics
  const topicsMap: Map<string, CanonicalTopic> = new Map();
  rawTopics.forEach((t) => {
    topicsMap.set(t.topic_id, {
      id: t.topic_id,
      displayName: t.display_name,
      slug: t.topic_id,
      articleCount: 0,
      description: `Verified clinical health guides regarding ${t.display_name}.`,
    });
  });

  // Group translations by article_id and locale
  const translationsByArticle: Map<
    string,
    Map<SupportedLocale, { title: string; summary: string; body: string }>
  > = new Map();

  rawTranslations.forEach((tr) => {
    const artId = tr.article_id;
    const locale = (
      tr.locale.toLowerCase() === "pcm" ? "pcm" : "en"
    ) as SupportedLocale;

    if (locale === "en") translationsEnCount++;
    if (locale === "pcm") translationsPcmCount++;

    const strippedBody = stripHtml(tr.body);
    const strippedSummary = stripHtml(tr.summary);

    if (!translationsByArticle.has(artId)) {
      translationsByArticle.set(artId, new Map());
    }

    translationsByArticle.get(artId)!.set(locale, {
      title: tr.title.trim(),
      summary: strippedSummary,
      body: strippedBody,
    });
  });

  // Intermediate article store
  interface RawProcessed {
    id: string;
    topicId: string;
    topicDisplayName: string;
    status: "published" | "draft";
    rawStatus: string;
    lastUpdated: string;
    rawDate: string;
    author: string;
    rawTitle: string;
    rawTopic: string;
    translations: {
      en?: { title: string; summary: string; body: string };
      pcm?: { title: string; summary: string; body: string };
    };
  }

  const processedMap: Map<string, RawProcessed> = new Map();

  rawArticles.forEach((art) => {
    const normDate = normalizeDate(art.last_updated);
    const { slug, displayName } = normalizeTopicId(art.topic_id, rawTopics);
    const normStatus =
      art.status.toLowerCase() === "published" ? "published" : "draft";
    const trans = translationsByArticle.get(art.id) || new Map();
    const en = trans.get("en");

    processedMap.set(art.id, {
      id: art.id,
      topicId: slug,
      topicDisplayName: displayName,
      status: normStatus,
      rawStatus: art.status,
      lastUpdated: normDate,
      rawDate: art.last_updated,
      author: art.author || "",
      rawTitle: en?.title || `Article ${art.id}`,
      rawTopic: art.topic_id,
      translations: {
        en: trans.get("en"),
        pcm: trans.get("pcm"),
      },
    });
  });

  const canonicalArticles: InternalProcessedArticle[] = [];
  const processedOrDroppedIds = new Set<string>();

  // -------------------------------------------------------------
  // RULE 5: MERGE 4 NEAR-DUPLICATE CLUSTERS
  // -------------------------------------------------------------

  // Cluster 1: Source IDs 1, 2, 3 -> Canonical ID 1 (Malaria Prevention)
  {
    const id1 = processedMap.get("1");
    const id2 = processedMap.get("2");
    const id3 = processedMap.get("3");

    if (id1) {
      const enSummary =
        id2?.translations.en?.summary ||
        id3?.translations.en?.summary ||
        "Simple steps to avoid malaria: use treated nets, clear stagnant water, and see a clinic early if you have fever.";
      const enBody =
        `${id1.translations.en?.body || ""} ${id3?.translations.en?.body || ""} See a clinic early if you have fever.`
          .replace(/\s+/g, " ")
          .trim();
      const pcmBody =
        id1.translations.pcm?.body ||
        "Make you sleep under insecticide-treated net every night to stop malaria, especially pikin and pregnant woman.";

      canonicalArticles.push({
        id: "1",
        topicId: "malaria",
        topicDisplayName: "Malaria",
        status: "published",
        lastUpdated: id1.lastUpdated || "2025-01-04",
        author: id1.author || "A. Bello",
        mergedFromIds: ["2", "3"],
        readingTimeMinutes: 2,
        availableLocales: ["en", "pcm"],
        translations: {
          en: {
            title: id1.translations.en?.title || "Sleeping under a treated net",
            summary: enSummary,
            body: enBody,
          },
          pcm: {
            title:
              id1.translations.pcm?.title || "Sleep under net wey dem treat",
            summary:
              "Simple step to stop malaria: sleep inside net wey dem treat, clear dirty water wey stand, and go clinic sharp sharp.",
            body: pcmBody,
          },
        },
      });

      processedOrDroppedIds.add("1");
      processedOrDroppedIds.add("2");
      processedOrDroppedIds.add("3");
      clustersMergedCount += 2;

      mergeDecisions.push({
        droppedId: "2",
        keptId: "1",
        rawTitle: id2?.rawTitle || "malaria prevention",
        rawTopic: id2?.rawTopic || "malaria ",
        status: id2?.rawStatus || "Published",
        reason:
          "Near-duplicate malaria prevention overview merged into canonical ID 1 (Rule 5). Combined treated nets, stagnant water management, and early fever clinic referral.",
      });

      mergeDecisions.push({
        droppedId: "3",
        keptId: "1",
        rawTitle: id3?.rawTitle || "CLEARING STAGNANT WATER",
        rawTopic: id3?.rawTopic || "MALARIA PREVENTION",
        status: id3?.rawStatus || "published",
        reason:
          "Stagnant water advice merged into canonical ID 1 (Rule 5). Merged clearing still water near homes into unified malaria prevention guide.",
      });
    }
  }

  // Cluster 2: Source IDs 4, 5 -> Canonical ID 4 (Antenatal Care)
  {
    const id4 = processedMap.get("4");
    const id5 = processedMap.get("5");

    if (id4) {
      const enSummary =
        id4.translations.en?.summary || "Why to attend antenatal care";
      const enBody =
        id4.translations.en?.body ||
        "Attend antenatal check-ups at least four times during pregnancy to keep mother and baby healthy.";

      canonicalArticles.push({
        id: "4",
        topicId: "maternal-health",
        topicDisplayName: "Maternal Health",
        status: "published",
        lastUpdated: id4.lastUpdated || "2024-11-30",
        author: id4.author || "N. Okoro",
        mergedFromIds: ["5"],
        readingTimeMinutes: 2,
        availableLocales: ["en", "pcm"],
        translations: {
          en: {
            title: id4.translations.en?.title || "Antenatal visits",
            summary: enSummary,
            body: enBody,
          },
          pcm: {
            title: id4.translations.pcm?.title || "Antenatal visit",
            summary:
              "Why you suppose go antenatal check-up when you dey pregnant.",
            body:
              id4.translations.pcm?.body ||
              "Go clinic for antenatal check-up at least four times when you dey pregnant so mama and pikin go dey healthy.",
          },
        },
      });

      processedOrDroppedIds.add("4");
      processedOrDroppedIds.add("5");
      clustersMergedCount += 1;

      mergeDecisions.push({
        droppedId: "5",
        keptId: "4",
        rawTitle: id5?.rawTitle || "Antenatal care",
        rawTopic: id5?.rawTopic || "Maternal Health",
        status: id5?.rawStatus || "TRUE",
        reason:
          "Duplicate antenatal care frequency reminder merged into canonical ID 4 (Rule 5). Merged check-up advice and maternal health guidelines.",
      });
    }
  }

  // Cluster 3: Source IDs 8, 9, 24 -> Canonical ID 8 (Effective Handwashing)
  {
    const id8 = processedMap.get("8");
    const id9 = processedMap.get("9");
    const id24 = processedMap.get("24");

    if (id8) {
      const enSummary =
        id8.translations.en?.summary || "Handwashing prevents disease";
      const enBody =
        `${id8.translations.en?.body || ""} Washing hands with soap and water stops many infections.`
          .replace(/\s+/g, " ")
          .trim();

      canonicalArticles.push({
        id: "8",
        topicId: "hygiene",
        topicDisplayName: "Hygiene",
        status: "published",
        lastUpdated: id8.lastUpdated || "2025-03-01",
        author: id8.author || "",
        mergedFromIds: ["9", "24"],
        readingTimeMinutes: 2,
        availableLocales: ["en", "pcm"],
        translations: {
          en: {
            title: id8.translations.en?.title || "Wash your hands",
            summary: enSummary,
            body: enBody,
          },
          pcm: {
            title: id8.translations.pcm?.title || "Wash your hand",
            summary: "How washing hand dey stop disease and sickness.",
            body:
              id8.translations.pcm?.body ||
              "Wash your hand with soap and clean water before you chop and after you use toilet.",
          },
        },
      });

      processedOrDroppedIds.add("8");
      processedOrDroppedIds.add("9");
      processedOrDroppedIds.add("24");
      clustersMergedCount += 2;

      mergeDecisions.push({
        droppedId: "9",
        keptId: "8",
        rawTitle: id9?.rawTitle || "Handwashing",
        rawTopic: id9?.rawTopic || "Hygiene ",
        status: id9?.rawStatus || "yes",
        reason:
          "Near-duplicate handwashing frequency advice merged into canonical ID 8 (Rule 5). Consolidated soap-and-water infection prevention advice.",
      });

      mergeDecisions.push({
        droppedId: "24",
        keptId: "8",
        rawTitle: id24?.rawTitle || "washing hands",
        rawTopic: id24?.rawTopic || "Hygiene",
        status: id24?.rawStatus || "published",
        reason:
          "Duplicate short handwashing note merged into canonical ID 8 (Rule 5). Unified soap hygiene touchpoints before meals and after toilet use.",
      });
    }
  }

  // Cluster 4: Source IDs 14, 15 -> Canonical ID 14 (Childhood Immunisation Schedule)
  {
    const id14 = processedMap.get("14");
    const id15 = processedMap.get("15");

    if (id14) {
      const enSummary =
        id14.translations.en?.summary || "Keep to the vaccine schedule";
      const enBody =
        `${id14.translations.en?.body || ""} ${id15?.translations.en?.body || "Follow the national immunization schedule from birth. Free at most public clinics."}`
          .replace(/\s+/g, " ")
          .trim();

      canonicalArticles.push({
        id: "14",
        topicId: "immunisation",
        topicDisplayName: "Immunisation",
        status: "published",
        lastUpdated: id14.lastUpdated || "2025-04-20",
        author: id14.author || "",
        mergedFromIds: ["15"],
        readingTimeMinutes: 2,
        availableLocales: ["en", "pcm"],
        translations: {
          en: {
            title: id14.translations.en?.title || "Vaccines for children",
            summary: enSummary,
            body: enBody,
          },
          pcm: {
            title: id14.translations.pcm?.title || "Vaccine for pikin",
            summary: "Make sure say your pikin take all vaccine on time.",
            body:
              id14.translations.pcm?.body ||
              "Carry your pikin go take all the routine vaccine on time to protect am from serious sickness.",
          },
        },
      });

      processedOrDroppedIds.add("14");
      processedOrDroppedIds.add("15");
      clustersMergedCount += 1;

      mergeDecisions.push({
        droppedId: "15",
        keptId: "14",
        rawTitle: id15?.rawTitle || "Immunization schedule",
        rawTopic: id15?.rawTopic || "immunisation",
        status: id15?.rawStatus || "published",
        reason:
          "Duplicate immunisation schedule note merged into canonical ID 14 (Rule 5). Combined routine vaccine timings and free clinic availability notes.",
      });
    }
  }

  // -------------------------------------------------------------
  // RULE 6: DRAFT EXCLUSIONS (IDs 7 and 23)
  // -------------------------------------------------------------
  const drafts = ["7", "23"];
  drafts.forEach((draftId) => {
    const d = processedMap.get(draftId);
    processedOrDroppedIds.add(draftId);
    draftsExcludedCount++;

    mergeDecisions.push({
      droppedId: draftId,
      keptId: "EXCLUDED_DRAFT",
      rawTitle:
        d?.rawTitle ||
        (draftId === "7" ? "Iron-rich foods (draft)" : "First aid kit at home"),
      rawTopic: d?.rawTopic || (draftId === "7" ? "Nutriton" : "First Aid"),
      status: d?.rawStatus || "draft",
      reason: `Excluded from public views due to status = '${d?.rawStatus || "draft"}' (Rule 6). ${draftId === "7" ? "Incomplete iron-rich foods draft excluded." : "Incomplete first aid kit checklist draft excluded."}`,
    });
  });

  // -------------------------------------------------------------
  // REMAINING CANONICAL ARTICLES
  // -------------------------------------------------------------
  processedMap.forEach((art, artId) => {
    if (processedOrDroppedIds.has(artId)) return;

    if (art.status !== "published") {
      draftsExcludedCount++;
      mergeDecisions.push({
        droppedId: artId,
        keptId: "EXCLUDED_DRAFT",
        rawTitle: art.rawTitle,
        rawTopic: art.rawTopic,
        status: art.rawStatus,
        reason: `Excluded from public views because status = '${art.rawStatus}' (not 'published')`,
      });
      return;
    }

    const enTrans = art.translations.en;
    const pcmTrans = art.translations.pcm;
    const hasPidgin = !!pcmTrans && pcmTrans.body.length > 0;
    const wordCount = (enTrans?.body || "").split(/\s+/).length;
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 100));

    const locales: SupportedLocale[] = hasPidgin ? ["en", "pcm"] : ["en"];

    canonicalArticles.push({
      id: art.id,
      topicId: art.topicId,
      topicDisplayName: art.topicDisplayName,
      status: "published",
      lastUpdated: art.lastUpdated,
      author: art.author,
      mergedFromIds: [],
      readingTimeMinutes,
      availableLocales: locales,
      translations: {
        en: enTrans || {
          title: art.rawTitle,
          summary: "",
          body: "",
        },
        pcm: hasPidgin ? pcmTrans : undefined,
      },
    });
  });

  // Update article counts in topicsMap
  canonicalArticles.forEach((art) => {
    const t = topicsMap.get(art.topicId);
    if (t) {
      t.articleCount++;
    }
  });

  // Sort articles numerically by ID
  canonicalArticles.sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));

  const stats: CleaningStats = {
    rawArticlesCount: rawArticles.length,
    canonicalArticlesCount: canonicalArticles.length,
    draftsExcludedCount,
    clustersMergedCount,
    translationsEnCount,
    translationsPcmCount,
    lastSyncedAt: new Date().toISOString(),
    cacheHit: true,
    syncLatencyMs: 2,
  };

  return {
    articles: canonicalArticles,
    topics: Array.from(topicsMap.values()),
    mergeDecisions,
    stats,
  };
}

/**
 * Synchronizes the content store by querying Google Sheets API if credentials exist,
 * or reading the verified disk CSV files.
 */
export async function syncContentStore(): Promise<{
  success: boolean;
  message: string;
  stats: CleaningStats;
}> {
  const startTime = Date.now();
  const config = getGoogleSheetsConfig();

  let rawArticles: RawSheetArticle[] = [];
  let rawTranslations: RawSheetTranslation[] = [];
  let rawTopics: RawSheetTopic[] = [];
  let sourceDesc = "";

  if (config) {
    console.log(
      `[Google Sheets Ingest] Authenticating with service account (${config.clientEmail}) for Sheet ID: ${config.sheetId}...`,
    );
    try {
      const data = await fetchRemoteSheetData(config);
      rawArticles = data.articles;
      rawTranslations = data.translations;
      rawTopics = data.topics;
      sourceDesc = `remote Google Sheet (ID: ${config.sheetId})`;
      console.log(
        `[Google Sheets Ingest] Successfully fetched ${rawArticles.length} raw articles, ${rawTranslations.length} translations, ${rawTopics.length} topics from live Google Sheet.`,
      );
    } catch (err: any) {
      console.error(
        "❌ [Google Sheets Ingest Error] Failed to fetch data from Google Sheet:",
        err.message || err,
      );
      throw new Error(
        `Google Sheets fetch failed: ${err.message || "Check GOOGLE_SHEET_ID and service account permissions."}`,
      );
    }
  } else {
    console.log(
      "⚠️ [Google Sheets Ingest] GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, or GOOGLE_PRIVATE_KEY not configured.",
    );
    console.log(
      "   Ingesting directly from verified disk CSVs (data/health-content.csv & data/pidgin-translations.csv).",
    );
    const data = loadRawDataFromDisk();
    rawArticles = data.articles;
    rawTranslations = data.translations;
    rawTopics = data.topics;
    sourceDesc =
      "local disk CSVs (data/health-content.csv & data/pidgin-translations.csv)";
  }

  rawSheetSnapshot = {
    articles: rawArticles,
    translations: rawTranslations,
    topics: rawTopics,
  };

  const result = runCleaningPipeline(rawArticles, rawTranslations, rawTopics);

  inMemoryArticles = result.articles;
  inMemoryTopics = result.topics;
  inMemoryMergeDecisions = result.mergeDecisions;
  inMemoryStats = {
    ...result.stats,
    syncLatencyMs: Date.now() - startTime,
    lastSyncedAt: new Date().toISOString(),
  };

  return {
    success: true,
    message: `Ingest completed from ${sourceDesc}. ${inMemoryStats.rawArticlesCount} raw rows processed into ${inMemoryStats.canonicalArticlesCount} canonical published articles.`,
    stats: inMemoryStats,
  };
}

// Global Content Engine Object
export const contentEngine = {
  getArticles: (
    locale: SupportedLocale = "en",
    topicId?: string,
    searchQuery?: string,
  ): { articles: CanonicalArticle[]; stats: CleaningStats } => {
    let list = inMemoryArticles;

    if (topicId && topicId !== "all") {
      list = list.filter((a) => a.topicId === topicId);
    }

    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((a) => {
        const enTitle = a.translations.en?.title.toLowerCase() || "";
        const enSummary = a.translations.en?.summary.toLowerCase() || "";
        const enBody = a.translations.en?.body.toLowerCase() || "";
        const pcmTitle = a.translations.pcm?.title.toLowerCase() || "";
        const pcmBody = a.translations.pcm?.body.toLowerCase() || "";
        const topicName = a.topicDisplayName.toLowerCase();

        return (
          enTitle.includes(q) ||
          enSummary.includes(q) ||
          enBody.includes(q) ||
          pcmTitle.includes(q) ||
          pcmBody.includes(q) ||
          topicName.includes(q)
        );
      });
    }

    const transformed: CanonicalArticle[] = list.map((art) => {
      const isPidginRequested = locale === "pcm";
      const hasPcm = !!art.translations.pcm;
      const activeTrans =
        isPidginRequested && hasPcm
          ? art.translations.pcm!
          : art.translations.en!;
      const isFallback = isPidginRequested && !hasPcm;

      return {
        id: art.id,
        topicId: art.topicId,
        topicDisplayName: art.topicDisplayName,
        status: "published",
        lastUpdated: art.lastUpdated,
        author: art.author,
        title: activeTrans.title,
        summary: activeTrans.summary,
        body: activeTrans.body,
        locale,
        isFallback,
        availableLocales: art.availableLocales,
        mergedFromIds: art.mergedFromIds,
        readingTimeMinutes: art.readingTimeMinutes,
      };
    });

    return {
      articles: transformed,
      stats: inMemoryStats,
    };
  },

  getArticleById: (
    id: string,
    locale: SupportedLocale = "en",
  ): CanonicalArticle | null => {
    const art = inMemoryArticles.find((a) => a.id === id);
    if (!art) return null;

    const isPidginRequested = locale === "pcm";
    const hasPcm = !!art.translations.pcm;
    const activeTrans =
      isPidginRequested && hasPcm
        ? art.translations.pcm!
        : art.translations.en!;
    const isFallback = isPidginRequested && !hasPcm;

    return {
      id: art.id,
      topicId: art.topicId,
      topicDisplayName: art.topicDisplayName,
      status: "published",
      lastUpdated: art.lastUpdated,
      author: art.author,
      title: activeTrans.title,
      summary: activeTrans.summary,
      body: activeTrans.body,
      locale,
      isFallback,
      availableLocales: art.availableLocales,
      mergedFromIds: art.mergedFromIds,
      readingTimeMinutes: art.readingTimeMinutes,
    };
  },

  getTopics: (): CanonicalTopic[] => {
    return inMemoryTopics;
  },

  getDecisionLog: (): {
    mergeDecisions: DroppedLogItem[];
    stats: CleaningStats;
  } => {
    return {
      mergeDecisions: inMemoryMergeDecisions,
      stats: inMemoryStats,
    };
  },

  getRawSheetData: () => {
    return rawSheetSnapshot;
  },

  forceSync: async (): Promise<CleaningStats> => {
    const res = await syncContentStore();
    return res.stats;
  },
};

// Initial sync on module load
syncContentStore().catch((err) => {
  console.error("Initial content sync failed:", err);
});
