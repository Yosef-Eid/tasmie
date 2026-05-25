/**
 * surah-meta.ts
 *
 * Static metadata for all 114 surahs.
 * Source: standard Islamic scholarship (Meccan/Medinan classification).
 * Does NOT contain any Quran text — only structural metadata.
 */

export type SurahType = 'meccan' | 'medinan';

export interface SurahMeta {
  number: number;
  nameTranslit: string;   // transliterated name for non-Arabic display
  type: SurahType;
}

export const SURAH_META: Record<number, SurahMeta> = {
  1:   { number: 1,   nameTranslit: 'Al-Fatihah',       type: 'meccan'  },
  2:   { number: 2,   nameTranslit: 'Al-Baqarah',       type: 'medinan' },
  3:   { number: 3,   nameTranslit: 'Ali \'Imran',      type: 'medinan' },
  4:   { number: 4,   nameTranslit: 'An-Nisa\'',        type: 'medinan' },
  5:   { number: 5,   nameTranslit: 'Al-Ma\'idah',      type: 'medinan' },
  6:   { number: 6,   nameTranslit: 'Al-An\'am',        type: 'meccan'  },
  7:   { number: 7,   nameTranslit: 'Al-A\'raf',        type: 'meccan'  },
  8:   { number: 8,   nameTranslit: 'Al-Anfal',         type: 'medinan' },
  9:   { number: 9,   nameTranslit: 'At-Tawbah',        type: 'medinan' },
  10:  { number: 10,  nameTranslit: 'Yunus',            type: 'meccan'  },
  11:  { number: 11,  nameTranslit: 'Hud',              type: 'meccan'  },
  12:  { number: 12,  nameTranslit: 'Yusuf',            type: 'meccan'  },
  13:  { number: 13,  nameTranslit: 'Ar-Ra\'d',         type: 'medinan' },
  14:  { number: 14,  nameTranslit: 'Ibrahim',          type: 'meccan'  },
  15:  { number: 15,  nameTranslit: 'Al-Hijr',          type: 'meccan'  },
  16:  { number: 16,  nameTranslit: 'An-Nahl',          type: 'meccan'  },
  17:  { number: 17,  nameTranslit: 'Al-Isra\'',        type: 'meccan'  },
  18:  { number: 18,  nameTranslit: 'Al-Kahf',          type: 'meccan'  },
  19:  { number: 19,  nameTranslit: 'Maryam',           type: 'meccan'  },
  20:  { number: 20,  nameTranslit: 'Ta-Ha',            type: 'meccan'  },
  21:  { number: 21,  nameTranslit: 'Al-Anbiya\'',      type: 'meccan'  },
  22:  { number: 22,  nameTranslit: 'Al-Hajj',          type: 'medinan' },
  23:  { number: 23,  nameTranslit: 'Al-Mu\'minun',     type: 'meccan'  },
  24:  { number: 24,  nameTranslit: 'An-Nur',           type: 'medinan' },
  25:  { number: 25,  nameTranslit: 'Al-Furqan',        type: 'meccan'  },
  26:  { number: 26,  nameTranslit: 'Ash-Shu\'ara\'',   type: 'meccan'  },
  27:  { number: 27,  nameTranslit: 'An-Naml',          type: 'meccan'  },
  28:  { number: 28,  nameTranslit: 'Al-Qasas',         type: 'meccan'  },
  29:  { number: 29,  nameTranslit: 'Al-\'Ankabut',     type: 'meccan'  },
  30:  { number: 30,  nameTranslit: 'Ar-Rum',           type: 'meccan'  },
  31:  { number: 31,  nameTranslit: 'Luqman',           type: 'meccan'  },
  32:  { number: 32,  nameTranslit: 'As-Sajdah',        type: 'meccan'  },
  33:  { number: 33,  nameTranslit: 'Al-Ahzab',         type: 'medinan' },
  34:  { number: 34,  nameTranslit: 'Saba\'',           type: 'meccan'  },
  35:  { number: 35,  nameTranslit: 'Fatir',            type: 'meccan'  },
  36:  { number: 36,  nameTranslit: 'Ya-Sin',           type: 'meccan'  },
  37:  { number: 37,  nameTranslit: 'As-Saffat',        type: 'meccan'  },
  38:  { number: 38,  nameTranslit: 'Sad',              type: 'meccan'  },
  39:  { number: 39,  nameTranslit: 'Az-Zumar',         type: 'meccan'  },
  40:  { number: 40,  nameTranslit: 'Ghafir',           type: 'meccan'  },
  41:  { number: 41,  nameTranslit: 'Fussilat',         type: 'meccan'  },
  42:  { number: 42,  nameTranslit: 'Ash-Shura',        type: 'meccan'  },
  43:  { number: 43,  nameTranslit: 'Az-Zukhruf',       type: 'meccan'  },
  44:  { number: 44,  nameTranslit: 'Ad-Dukhan',        type: 'meccan'  },
  45:  { number: 45,  nameTranslit: 'Al-Jathiyah',      type: 'meccan'  },
  46:  { number: 46,  nameTranslit: 'Al-Ahqaf',         type: 'meccan'  },
  47:  { number: 47,  nameTranslit: 'Muhammad',         type: 'medinan' },
  48:  { number: 48,  nameTranslit: 'Al-Fath',          type: 'medinan' },
  49:  { number: 49,  nameTranslit: 'Al-Hujurat',       type: 'medinan' },
  50:  { number: 50,  nameTranslit: 'Qaf',              type: 'meccan'  },
  51:  { number: 51,  nameTranslit: 'Adh-Dhariyat',     type: 'meccan'  },
  52:  { number: 52,  nameTranslit: 'At-Tur',           type: 'meccan'  },
  53:  { number: 53,  nameTranslit: 'An-Najm',          type: 'meccan'  },
  54:  { number: 54,  nameTranslit: 'Al-Qamar',         type: 'meccan'  },
  55:  { number: 55,  nameTranslit: 'Ar-Rahman',        type: 'medinan' },
  56:  { number: 56,  nameTranslit: 'Al-Waqi\'ah',      type: 'meccan'  },
  57:  { number: 57,  nameTranslit: 'Al-Hadid',         type: 'medinan' },
  58:  { number: 58,  nameTranslit: 'Al-Mujadila',      type: 'medinan' },
  59:  { number: 59,  nameTranslit: 'Al-Hashr',         type: 'medinan' },
  60:  { number: 60,  nameTranslit: 'Al-Mumtahanah',    type: 'medinan' },
  61:  { number: 61,  nameTranslit: 'As-Saf',           type: 'medinan' },
  62:  { number: 62,  nameTranslit: 'Al-Jumu\'ah',      type: 'medinan' },
  63:  { number: 63,  nameTranslit: 'Al-Munafiqun',     type: 'medinan' },
  64:  { number: 64,  nameTranslit: 'At-Taghabun',      type: 'medinan' },
  65:  { number: 65,  nameTranslit: 'At-Talaq',         type: 'medinan' },
  66:  { number: 66,  nameTranslit: 'At-Tahrim',        type: 'medinan' },
  67:  { number: 67,  nameTranslit: 'Al-Mulk',          type: 'meccan'  },
  68:  { number: 68,  nameTranslit: 'Al-Qalam',         type: 'meccan'  },
  69:  { number: 69,  nameTranslit: 'Al-Haqqah',        type: 'meccan'  },
  70:  { number: 70,  nameTranslit: 'Al-Ma\'arij',      type: 'meccan'  },
  71:  { number: 71,  nameTranslit: 'Nuh',              type: 'meccan'  },
  72:  { number: 72,  nameTranslit: 'Al-Jinn',          type: 'meccan'  },
  73:  { number: 73,  nameTranslit: 'Al-Muzzammil',     type: 'meccan'  },
  74:  { number: 74,  nameTranslit: 'Al-Muddaththir',   type: 'meccan'  },
  75:  { number: 75,  nameTranslit: 'Al-Qiyamah',       type: 'meccan'  },
  76:  { number: 76,  nameTranslit: 'Al-Insan',         type: 'medinan' },
  77:  { number: 77,  nameTranslit: 'Al-Mursalat',      type: 'meccan'  },
  78:  { number: 78,  nameTranslit: 'An-Naba\'',        type: 'meccan'  },
  79:  { number: 79,  nameTranslit: 'An-Nazi\'at',      type: 'meccan'  },
  80:  { number: 80,  nameTranslit: '\'Abasa',          type: 'meccan'  },
  81:  { number: 81,  nameTranslit: 'At-Takwir',        type: 'meccan'  },
  82:  { number: 82,  nameTranslit: 'Al-Infitar',       type: 'meccan'  },
  83:  { number: 83,  nameTranslit: 'Al-Mutaffifin',    type: 'meccan'  },
  84:  { number: 84,  nameTranslit: 'Al-Inshiqaq',      type: 'meccan'  },
  85:  { number: 85,  nameTranslit: 'Al-Buruj',         type: 'meccan'  },
  86:  { number: 86,  nameTranslit: 'At-Tariq',         type: 'meccan'  },
  87:  { number: 87,  nameTranslit: 'Al-A\'la',         type: 'meccan'  },
  88:  { number: 88,  nameTranslit: 'Al-Ghashiyah',     type: 'meccan'  },
  89:  { number: 89,  nameTranslit: 'Al-Fajr',          type: 'meccan'  },
  90:  { number: 90,  nameTranslit: 'Al-Balad',         type: 'meccan'  },
  91:  { number: 91,  nameTranslit: 'Ash-Shams',        type: 'meccan'  },
  92:  { number: 92,  nameTranslit: 'Al-Layl',          type: 'meccan'  },
  93:  { number: 93,  nameTranslit: 'Ad-Duha',          type: 'meccan'  },
  94:  { number: 94,  nameTranslit: 'Ash-Sharh',        type: 'meccan'  },
  95:  { number: 95,  nameTranslit: 'At-Tin',           type: 'meccan'  },
  96:  { number: 96,  nameTranslit: 'Al-\'Alaq',        type: 'meccan'  },
  97:  { number: 97,  nameTranslit: 'Al-Qadr',          type: 'meccan'  },
  98:  { number: 98,  nameTranslit: 'Al-Bayyinah',      type: 'medinan' },
  99:  { number: 99,  nameTranslit: 'Az-Zalzalah',      type: 'medinan' },
  100: { number: 100, nameTranslit: 'Al-\'Adiyat',      type: 'meccan'  },
  101: { number: 101, nameTranslit: 'Al-Qari\'ah',      type: 'meccan'  },
  102: { number: 102, nameTranslit: 'At-Takathur',      type: 'meccan'  },
  103: { number: 103, nameTranslit: 'Al-\'Asr',         type: 'meccan'  },
  104: { number: 104, nameTranslit: 'Al-Humazah',       type: 'meccan'  },
  105: { number: 105, nameTranslit: 'Al-Fil',           type: 'meccan'  },
  106: { number: 106, nameTranslit: 'Quraysh',          type: 'meccan'  },
  107: { number: 107, nameTranslit: 'Al-Ma\'un',        type: 'meccan'  },
  108: { number: 108, nameTranslit: 'Al-Kawthar',       type: 'meccan'  },
  109: { number: 109, nameTranslit: 'Al-Kafirun',       type: 'meccan'  },
  110: { number: 110, nameTranslit: 'An-Nasr',          type: 'medinan' },
  111: { number: 111, nameTranslit: 'Al-Masad',         type: 'meccan'  },
  112: { number: 112, nameTranslit: 'Al-Ikhlas',        type: 'meccan'  },
  113: { number: 113, nameTranslit: 'Al-Falaq',         type: 'meccan'  },
  114: { number: 114, nameTranslit: 'An-Nas',           type: 'meccan'  },
};

export function getSurahMeta(surahNumber: number): SurahMeta | undefined {
  return SURAH_META[surahNumber];
}

// ─── Juz (Part) lookup ────────────────────────────────────────────────────────
// Maps each surah number to the juz it starts in.
// A surah may span multiple juz; this gives the juz of its first ayah.

export const SURAH_JUZ: Record<number, number> = {
  1:1, 2:1, 3:3, 4:4, 5:6, 6:7, 7:8, 8:9, 9:10, 10:11,
  11:11, 12:12, 13:13, 14:13, 15:14, 16:14, 17:15, 18:15, 19:16, 20:16,
  21:17, 22:17, 23:18, 24:18, 25:18, 26:19, 27:19, 28:20, 29:20, 30:21,
  31:21, 32:21, 33:21, 34:22, 35:22, 36:22, 37:23, 38:23, 39:23, 40:24,
  41:24, 42:25, 43:25, 44:25, 45:25, 46:26, 47:26, 48:26, 49:26, 50:26,
  51:26, 52:27, 53:27, 54:27, 55:27, 56:27, 57:27, 58:28, 59:28, 60:28,
  61:28, 62:28, 63:28, 64:28, 65:28, 66:28, 67:29, 68:29, 69:29, 70:29,
  71:29, 72:29, 73:29, 74:29, 75:29, 76:29, 77:29, 78:30, 79:30, 80:30,
  81:30, 82:30, 83:30, 84:30, 85:30, 86:30, 87:30, 88:30, 89:30, 90:30,
  91:30, 92:30, 93:30, 94:30, 95:30, 96:30, 97:30, 98:30, 99:30, 100:30,
  101:30, 102:30, 103:30, 104:30, 105:30, 106:30, 107:30, 108:30, 109:30,
  110:30, 111:30, 112:30, 113:30, 114:30,
};

// Arabic ordinal names for juz 1–30
export const JUZ_ARABIC: Record<number, string> = {
  1:'الأول', 2:'الثاني', 3:'الثالث', 4:'الرابع', 5:'الخامس',
  6:'السادس', 7:'السابع', 8:'الثامن', 9:'التاسع', 10:'العاشر',
  11:'الحادي عشر', 12:'الثاني عشر', 13:'الثالث عشر', 14:'الرابع عشر',
  15:'الخامس عشر', 16:'السادس عشر', 17:'السابع عشر', 18:'الثامن عشر',
  19:'التاسع عشر', 20:'العشرون', 21:'الحادي والعشرون',
  22:'الثاني والعشرون', 23:'الثالث والعشرون', 24:'الرابع والعشرون',
  25:'الخامس والعشرون', 26:'السادس والعشرون', 27:'السابع والعشرون',
  28:'الثامن والعشرون', 29:'التاسع والعشرون', 30:'الثلاثون',
};

export function getJuzForSurah(surahNumber: number): number {
  return SURAH_JUZ[surahNumber] ?? 1;
}

export function getJuzArabic(juz: number): string {
  return JUZ_ARABIC[juz] ?? String(juz);
}
