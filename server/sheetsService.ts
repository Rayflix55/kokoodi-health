import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { parseCsv } from './csvParser.js';

export interface RawSheetArticle {
  id: string;
  topic_id: string;
  status: string;
  last_updated: string;
  author: string;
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

export interface GoogleSheetsConfig {
  sheetId: string;
  clientEmail: string;
  privateKey: string;
}

/**
 * Returns credentials from environment variables if present.
 */
export function getGoogleSheetsConfig(): GoogleSheetsConfig | null {
  const sheetId = process.env.GOOGLE_SHEET_ID?.trim();
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  let privateKey = process.env.GOOGLE_PRIVATE_KEY?.trim();

  if (!sheetId || !clientEmail || !privateKey) {
    return null;
  }

  // Handle escaped newlines in private key string
  if (privateKey.includes('\\n')) {
    privateKey = privateKey.replace(/\\n/g, '\n');
  }

  return {
    sheetId,
    clientEmail,
    privateKey,
  };
}

/**
 * Authenticates with Google Sheets API using service account credentials.
 */
export function getSheetsClient(config: GoogleSheetsConfig) {
  const auth = new google.auth.JWT({
    email: config.clientEmail,
    key: config.privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return google.sheets({ version: 'v4', auth });
}

/**
 * Fetches the 3 tabs (Articles, Translations, Topics) from the remote Google Sheet.
 */
export async function fetchRemoteSheetData(config: GoogleSheetsConfig): Promise<{
  articles: RawSheetArticle[];
  translations: RawSheetTranslation[];
  topics: RawSheetTopic[];
}> {
  const sheets = getSheetsClient(config);

  const [articlesRes, translationsRes, topicsRes] = await Promise.all([
    sheets.spreadsheets.values.get({
      spreadsheetId: config.sheetId,
      range: 'Articles!A1:Z100',
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: config.sheetId,
      range: 'Translations!A1:Z200',
    }),
    sheets.spreadsheets.values.get({
      spreadsheetId: config.sheetId,
      range: 'Topics!A1:Z50',
    }),
  ]);

  const articlesRows = articlesRes.data.values || [];
  const translationsRows = translationsRes.data.values || [];
  const topicsRows = topicsRes.data.values || [];

  // Parse Articles tab
  const articles: RawSheetArticle[] = [];
  if (articlesRows.length > 1) {
    const headers = articlesRows[0].map((h: string) => String(h).trim().toLowerCase());
    const idIdx = headers.indexOf('id');
    const topicIdx = headers.indexOf('topic_id') !== -1 ? headers.indexOf('topic_id') : headers.indexOf('topic');
    const statusIdx = headers.indexOf('status');
    const dateIdx = headers.indexOf('last_updated');
    const authorIdx = headers.indexOf('author');

    for (let i = 1; i < articlesRows.length; i++) {
      const r = articlesRows[i];
      if (!r || r.length === 0 || !r[idIdx]) continue;
      articles.push({
        id: String(r[idIdx] || '').trim(),
        topic_id: String(r[topicIdx] || '').trim(),
        status: String(r[statusIdx] || '').trim(),
        last_updated: String(r[dateIdx] || '').trim(),
        author: String(r[authorIdx] || '').trim(),
      });
    }
  }

  // Parse Translations tab
  const translations: RawSheetTranslation[] = [];
  if (translationsRows.length > 1) {
    const headers = translationsRows[0].map((h: string) => String(h).trim().toLowerCase());
    const artIdIdx = headers.indexOf('article_id');
    const localeIdx = headers.indexOf('locale') !== -1 ? headers.indexOf('locale') : headers.indexOf('language');
    const titleIdx = headers.indexOf('title');
    const summaryIdx = headers.indexOf('summary');
    const bodyIdx = headers.indexOf('body');

    for (let i = 1; i < translationsRows.length; i++) {
      const r = translationsRows[i];
      if (!r || r.length === 0 || !r[artIdIdx]) continue;
      translations.push({
        article_id: String(r[artIdIdx] || '').trim(),
        locale: String(r[localeIdx] || '').trim(),
        title: String(r[titleIdx] || '').trim(),
        summary: summaryIdx !== -1 ? String(r[summaryIdx] || '').trim() : '',
        body: String(r[bodyIdx] || '').trim(),
      });
    }
  }

  // Parse Topics tab
  const topics: RawSheetTopic[] = [];
  if (topicsRows.length > 1) {
    const headers = topicsRows[0].map((h: string) => String(h).trim().toLowerCase());
    const topicIdIdx = headers.indexOf('topic_id');
    const displayIdx = headers.indexOf('display_name');
    const aliasesIdx = headers.indexOf('aliases');

    for (let i = 1; i < topicsRows.length; i++) {
      const r = topicsRows[i];
      if (!r || r.length === 0 || !r[topicIdIdx]) continue;
      topics.push({
        topic_id: String(r[topicIdIdx] || '').trim(),
        display_name: String(r[displayIdx] || '').trim(),
        aliases: String(r[aliasesIdx] || '').trim(),
      });
    }
  }

  return { articles, translations, topics };
}

/**
 * Loads the raw CSV files directly from disk (data/health-content.csv and data/pidgin-translations.csv)
 * and constructs the 3-tab relational schema.
 */
export function loadRawDataFromDisk(): {
  articles: RawSheetArticle[];
  translations: RawSheetTranslation[];
  topics: RawSheetTopic[];
} {
  const cwd = process.cwd();
  const healthContentPath = path.join(cwd, 'data', 'health-content.csv');
  const pidginPath = path.join(cwd, 'data', 'pidgin-translations.csv');

  if (!fs.existsSync(healthContentPath) || !fs.existsSync(pidginPath)) {
    throw new Error(
      `Source CSV files not found. Expected:\n  ${healthContentPath}\n  ${pidginPath}`
    );
  }

  const healthCsvText = fs.readFileSync(healthContentPath, 'utf-8');
  const pidginCsvText = fs.readFileSync(pidginPath, 'utf-8');

  const rawHealthRows = parseCsv(healthCsvText);
  const rawPidginRows = parseCsv(pidginCsvText);

  const articles: RawSheetArticle[] = [];
  const translations: RawSheetTranslation[] = [];

  // Construct Articles and English Translations from health-content.csv
  for (const row of rawHealthRows) {
    const id = row.id?.trim();
    if (!id) continue;

    articles.push({
      id,
      topic_id: row.topic?.trim() || '',
      status: row.status?.trim() || '',
      last_updated: row.last_updated?.trim() || '',
      author: row.author?.trim() || '',
    });

    translations.push({
      article_id: id,
      locale: 'en',
      title: row.title?.trim() || '',
      summary: row.summary?.trim() || '',
      body: row.body?.trim() || '',
    });
  }

  // Construct Pidgin Translations from pidgin-translations.csv
  for (const row of rawPidginRows) {
    const articleId = row.article_id?.trim();
    if (!articleId) continue;

    translations.push({
      article_id: articleId,
      locale: row.language?.trim() || 'pcm',
      title: row.title?.trim() || '',
      summary: '',
      body: row.body?.trim() || '',
    });
  }

  // Canonical Topics tab
  const topics: RawSheetTopic[] = [
    {
      topic_id: 'malaria',
      display_name: 'Malaria',
      aliases: 'Malaria, malaria , MALARIA PREVENTION',
    },
    {
      topic_id: 'maternal-health',
      display_name: 'Maternal Health',
      aliases: 'Maternal health, Maternal Health',
    },
    {
      topic_id: 'nutrition',
      display_name: 'Nutrition',
      aliases: 'Nutrition, Nutriton, nutrition',
    },
    {
      topic_id: 'hygiene',
      display_name: 'Hygiene',
      aliases: 'Hygiene, Hygiene ',
    },
    {
      topic_id: 'clean-water',
      display_name: 'Clean Water',
      aliases: 'Clean Water, clean water',
    },
    {
      topic_id: 'first-aid',
      display_name: 'First Aid',
      aliases: 'First Aid, First aid',
    },
    {
      topic_id: 'immunisation',
      display_name: 'Immunisation',
      aliases: 'Immunisation, immunisation',
    },
    {
      topic_id: 'family-planning',
      display_name: 'Family Planning',
      aliases: 'Family Planning',
    },
  ];

  return { articles, translations, topics };
}
