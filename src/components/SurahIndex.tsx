import Link from 'next/link';
import type { Surah } from '@/lib/quran';
import { getSurahMeta, getJuzForSurah, JUZ_ARABIC } from '@/lib/surah-meta';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toEastern(n: number): string {
  return n.toString().replace(/\d/g, d => String.fromCharCode(0x0660 + +d));
}

// ─── Surah card ───────────────────────────────────────────────────────────────

function SurahCard({ surah }: { surah: Pick<Surah, 'surahNumber' | 'surahName'> }) {
  const meta = getSurahMeta(surah.surahNumber);
  const typeLabel = meta?.type === 'meccan' ? 'مكية' : 'مدنية';

  return (
    <Link
      href={`/quran?surah=${surah.surahNumber}`}
      className="
        group relative flex items-center gap-3
        px-3 py-3
        border border-(--gold)/25
        bg-(--page-bg)
        hover:border-(--gold)/60
        hover:bg-(--page-bg-header)
        transition-colors duration-150
        select-none
      "
    >
      {/* Surah number badge */}
      <span
        className="
          shrink-0
          inline-flex items-center justify-center
          w-8 h-8 rounded-full
          border border-(--gold)/40
          bg-(--page-bg-header)
          text-(--gold-dark) text-[11px]
          font-sans tabular-nums
          group-hover:border-(--gold)/70
          transition-colors duration-150
        "
      >
        {toEastern(surah.surahNumber)}
      </span>

      {/* Names */}
      <span className="flex-1 min-w-0">
        <span
          className="block font-uthmani text-lg leading-snug text-(--text-quran) truncate"
          dir="rtl"
          lang="ar"
        >
          {surah.surahName}
        </span>
        {meta && (
          <span className="block text-[10px] text-(--text-muted) font-sans tracking-wide truncate">
            {meta.nameTranslit}
          </span>
        )}
      </span>

      {/* Type badge */}
      <span className="shrink-0 text-[10px] text-(--text-faint) font-sans">
        {typeLabel}
      </span>
    </Link>
  );
}

// ─── Juz section ──────────────────────────────────────────────────────────────

function JuzSection({
  juz,
  surahs,
}: {
  juz: number;
  surahs: Pick<Surah, 'surahNumber' | 'surahName'>[];
}) {
  return (
    <section>
      {/* Juz header */}
      <div className="flex items-center gap-3 mb-3 select-none">
        <div className="h-px flex-1 bg-(--gold)/20" />
        <span
          className="
            inline-flex items-center gap-1.5
            px-3 py-1 rounded-full
            border border-(--gold)/35
            bg-(--page-bg-header)
            text-(--gold-dark) text-[11px] font-sans
          "
        >
          <span className="opacity-60">الجزء</span>
          <span>{JUZ_ARABIC[juz]}</span>
        </span>
        <div className="h-px flex-1 bg-(--gold)/20" />
      </div>

      {/* Surah grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
        {surahs.map(s => (
          <SurahCard key={s.surahNumber} surah={s} />
        ))}
      </div>
    </section>
  );
}

// ─── Main index ───────────────────────────────────────────────────────────────

interface SurahIndexProps {
  surahs: Pick<Surah, 'surahNumber' | 'surahName'>[];
}

export default function SurahIndex({ surahs }: SurahIndexProps) {
  // Group surahs by juz
  const byJuz: Map<number, Pick<Surah, 'surahNumber' | 'surahName'>[]> = new Map();
  for (const s of surahs) {
    const juz = getJuzForSurah(s.surahNumber);
    if (!byJuz.has(juz)) byJuz.set(juz, []);
    byJuz.get(juz)!.push(s);
  }
  const juzList = Array.from(byJuz.entries()).sort(([a], [b]) => a - b);

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: 'var(--shell-bg)' }}
    >
      {/* Page header */}
      <header
        className="
          sticky top-0 z-20 backdrop-blur
          px-4 py-3 border-b
        "
        style={{
          backgroundColor: 'var(--bar-bg)',
          borderColor: 'var(--bar-border)',
        }}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <h1
            className="font-uthmani text-xl text-(--text-quran)"
            dir="rtl"
            lang="ar"
          >
            القرآن الكريم
          </h1>
          <span className="text-xs text-(--text-faint) font-sans">
            {toEastern(114)} سورة
          </span>
        </div>
      </header>

      {/* Surah list grouped by juz */}
      <main className="max-w-4xl mx-auto px-3 sm:px-6 py-8 space-y-8">
        {juzList.map(([juz, juzSurahs]) => (
          <JuzSection key={juz} juz={juz} surahs={juzSurahs} />
        ))}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-[11px] text-(--text-faint) font-sans select-none">
        اختر سورة للبدء في التسميع
      </footer>
    </div>
  );
}
