import dotenv from 'dotenv';
import { google } from 'googleapis';
import { loadRawDataFromDisk, getGoogleSheetsConfig } from '../server/sheetsService.js';
import { runCleaningPipeline } from '../server/contentStore.js';

dotenv.config();

async function main() {
  console.log('===========================================================');
  console.log('KOKOODI HEALTH: REAL GOOGLE SHEET SEED & VERIFICATION SCRIPT');
  console.log('===========================================================\n');

  console.log('1. Ingesting raw source files from disk:');
  console.log('   - data/health-content.csv');
  console.log('   - data/pidgin-translations.csv');

  const { articles, translations, topics } = loadRawDataFromDisk();

  console.log(`   Found ${articles.length} raw articles.`);
  console.log(`   Found ${translations.length} raw translations (${translations.filter(t => t.locale === 'en').length} English, ${translations.filter(t => t.locale === 'pcm').length} Pidgin).`);
  console.log(`   Found ${topics.length} canonical topics.`);

  console.log('\n2. Running cleaning & deduplication pipeline over actual CSV data...');
  const cleaned = runCleaningPipeline(articles, translations, topics);

  console.log('\n===========================================================');
  console.log('PRODUCED MERGE & DROP AUDIT LEDGER FROM REAL SOURCE DATA:');
  console.log('===========================================================');
  cleaned.mergeDecisions.forEach((log) => {
    console.log(`[MERGE/DROP] Dropped ID ${log.droppedId} -> Target ID ${log.keptId}`);
    console.log(`  Raw Title: ${log.rawTitle}`);
    console.log(`  Raw Topic: ${log.rawTopic}`);
    console.log(`  Reason: ${log.reason}\n`);
  });

  console.log('-----------------------------------------------------------');
  console.log('CLEANING METRICS:');
  console.log(`  Raw Articles:          ${cleaned.stats.rawArticlesCount}`);
  console.log(`  Canonical Articles:    ${cleaned.stats.canonicalArticlesCount}`);
  console.log(`  Drafts Excluded:       ${cleaned.stats.draftsExcludedCount}`);
  console.log(`  Clusters Merged:       ${cleaned.stats.clustersMergedCount}`);
  console.log(`  Translations (en):     ${cleaned.stats.translationsEnCount}`);
  console.log(`  Translations (pcm):    ${cleaned.stats.translationsPcmCount}`);
  console.log('-----------------------------------------------------------\n');

  const config = getGoogleSheetsConfig();
  if (!config) {
    console.log('⚠️ GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, or GOOGLE_PRIVATE_KEY not set in environment.');
    console.log('  To seed a live Google Sheet:');
    console.log('  1. Create a Google Service Account in Google Cloud Console.');
    console.log('  2. Create a blank Google Sheet and share it with the service account email (Editor).');
    console.log('  3. Populate .env with GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY.');
    console.log('  4. Re-run this script.\n');
    return;
  }

  console.log(`3. Connecting to Google Sheets API for Sheet ID: ${config.sheetId}...`);
  const auth = new google.auth.JWT({
    email: config.clientEmail,
    key: config.privateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const sheets = google.sheets({ version: 'v4', auth });

  // Check existing sheet tabs
  const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId: config.sheetId });
  const existingSheetTitles = (spreadsheet.data.sheets || []).map((s) => s.properties?.title);

  // Add missing sheets if necessary
  const requiredSheets = ['Articles', 'Translations', 'Topics'];
  const requests: any[] = [];

  for (const sheetName of requiredSheets) {
    if (!existingSheetTitles.includes(sheetName)) {
      requests.push({
        addSheet: {
          properties: { title: sheetName },
        },
      });
    }
  }

  if (requests.length > 0) {
    console.log(`   Creating missing sheet tabs: ${requests.map((r) => r.addSheet.properties.title).join(', ')}...`);
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: config.sheetId,
      requestBody: { requests },
    });
  }

  // Populate Articles tab
  const articlesValues = [
    ['id', 'topic_id', 'status', 'last_updated', 'author'],
    ...articles.map((a) => [a.id, a.topic_id, a.status, a.last_updated, a.author]),
  ];

  // Populate Translations tab
  const translationsValues = [
    ['article_id', 'locale', 'title', 'summary', 'body'],
    ...translations.map((t) => [t.article_id, t.locale, t.title, t.summary, t.body]),
  ];

  // Populate Topics tab
  const topicsValues = [
    ['topic_id', 'display_name', 'aliases'],
    ...topics.map((tp) => [tp.topic_id, tp.display_name, tp.aliases]),
  ];

  console.log('4. Writing rows to Google Sheet tabs...');
  await Promise.all([
    sheets.spreadsheets.values.update({
      spreadsheetId: config.sheetId,
      range: 'Articles!A1:E' + articlesValues.length,
      valueInputOption: 'RAW',
      requestBody: { values: articlesValues },
    }),
    sheets.spreadsheets.values.update({
      spreadsheetId: config.sheetId,
      range: 'Translations!A1:E' + translationsValues.length,
      valueInputOption: 'RAW',
      requestBody: { values: translationsValues },
    }),
    sheets.spreadsheets.values.update({
      spreadsheetId: config.sheetId,
      range: 'Topics!A1:C' + topicsValues.length,
      valueInputOption: 'RAW',
      requestBody: { values: topicsValues },
    }),
  ]);

  console.log('✅ Google Sheet successfully seeded with 3 tabs and real CSV data!');
}

main().catch((err) => {
  console.error('❌ Error executing seed script:', err);
  process.exit(1);
});
