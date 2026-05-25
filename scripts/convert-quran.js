/**
 * convert-quran.js
 *
 * Converts quran-uthmani.xml into per-surah JSON files for fast loading.
 *
 * Output:
 *   public/surah-list.json          — lightweight list of {surahNumber, surahName}
 *   public/surahs/1.json … 114.json — one file per surah, loaded on demand
 *
 * Run once after any change to the source XML:
 *   node scripts/convert-quran.js
 */

'use strict';

const fs   = require('fs');
const path = require('path');

// ─── Source ───────────────────────────────────────────────────────────────────

const xmlContent = fs.readFileSync(
  path.join(__dirname, '../quran-uthmani.xml'),
  'utf8',
);

// ─── Normalisation (must stay in sync with quran-engine.ts) ──────────────────

function removeDiacritics(text) {
  return text
    .replace(/[\u0610-\u061A]/g, '')
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/\u0640/g, '')
    .replace(/\u0670/g, '')
    .replace(/[\u06D6-\u06DC]/g, '')
    .replace(/\u06DE/g, '')
    .replace(/[\u06DF-\u06E4]/g, '')
    .replace(/[\u06E5-\u06E6]/g, '')
    .replace(/[\u06E7-\u06E8]/g, '')
    .replace(/\u06E9/g, '')
    .replace(/[\u06EA-\u06ED]/g, '')
    .replace(/[\u0671\u0622\u0623\u0625]/g, '\u0627')
    .trim();
}

// ─── Word splitting ───────────────────────────────────────────────────────────

function splitIntoWords(text) {
  if (!text || !text.trim()) return [];
  return text
    .trim()
    .split(/\s+/)
    .filter(w => w.length > 0)
    .map((word, idx) => ({
      index:      idx + 1,
      text:       word,
      normalized: removeDiacritics(word),
    }));
}

// ─── XML parsing ──────────────────────────────────────────────────────────────

function parseQuranXML(xml) {
  const surahs = [];
  const surahRe = /<sura index="(\d+)" name="([^"]+)">([\s\S]*?)<\/sura>/g;
  const ayahRe  = /<aya index="(\d+)" text="([^"]*)"(?:\s+bismillah="([^"]*)")?[^/]*\/>/g;

  let sm;
  while ((sm = surahRe.exec(xml)) !== null) {
    const surahNumber = parseInt(sm[1], 10);
    const surahName   = sm[2];
    const body        = sm[3];
    const ayahs       = [];

    let am;
    while ((am = ayahRe.exec(body)) !== null) {
      const ayahNumber = parseInt(am[1], 10);
      const text       = am[2];
      const bismillah  = am[3] || null;

      const ayah = {
        ayahNumber,
        text,
        words: splitIntoWords(text),
      };
      if (bismillah) ayah.bismillah = bismillah;
      ayahs.push(ayah);
    }

    surahs.push({ surahNumber, surahName, ayahs });
  }

  return surahs;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

console.log('Parsing Quran XML…');
const surahs = parseQuranXML(xmlContent);
console.log(`Parsed ${surahs.length} surahs`);

// Validate totals
let totalAyahs = 0;
let totalWords = 0;
for (const s of surahs) {
  totalAyahs += s.ayahs.length;
  for (const a of s.ayahs) totalWords += a.words.length;
}
console.log(`Total ayahs: ${totalAyahs}`);
console.log(`Total words: ${totalWords}`);

// Create output directory
const surahsDir = path.join(__dirname, '../public/surahs');
fs.mkdirSync(surahsDir, { recursive: true });

// Write one file per surah
for (const surah of surahs) {
  const filePath = path.join(surahsDir, `${surah.surahNumber}.json`);
  fs.writeFileSync(filePath, JSON.stringify(surah), 'utf8');
}
console.log(`Written ${surahs.length} surah files to public/surahs/`);

// Write lightweight surah list (names only — used by the sidebar)
const surahList = surahs.map(({ surahNumber, surahName }) => ({
  surahNumber,
  surahName,
}));
const listPath = path.join(__dirname, '../public/surah-list.json');
fs.writeFileSync(listPath, JSON.stringify(surahList), 'utf8');
console.log(`Written surah list to public/surah-list.json`);

console.log('Done.');
