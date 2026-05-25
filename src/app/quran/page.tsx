import { getSurah, getSurahList } from '@/lib/quran';
import QuranShell from '@/components/QuranShell';
import { notFound } from 'next/navigation';

interface QuranPageProps {
  searchParams: Promise<{ surah?: string }>;
}

export default async function QuranPage({ searchParams }: QuranPageProps) {
  const params = await searchParams;

  const surahNumber = params.surah ? parseInt(params.surah, 10) : 1;
  if (isNaN(surahNumber) || surahNumber < 1 || surahNumber > 114) notFound();

  // Both calls are now synchronous (cached after first read)
  const surahList = getSurahList();
  const surah     = getSurah(surahNumber);
  if (!surah) notFound();

  const bismillahMap: Record<number, string> = {};
  if (surah.ayahs[0]?.bismillah) {
    bismillahMap[surah.surahNumber] = surah.ayahs[0].bismillah;
  }

  return (
    <QuranShell
      surahList={surahList}
      initialSurah={surah}
      initialBismillahMap={bismillahMap}
    />
  );
}

export async function generateMetadata({ searchParams }: QuranPageProps) {
  const params      = await searchParams;
  const surahNumber = params.surah ? parseInt(params.surah, 10) : 1;
  const surah       = getSurah(surahNumber);
  return {
    title: surah ? `${surah.surahName} — Tasmie` : 'القرآن الكريم — Tasmie',
  };
}
