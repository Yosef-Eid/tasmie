import type { Surah } from '@/lib/quran';
import MushafFrame from '@/components/MushafFrame';
import { getSurahMeta, getJuzForSurah, getJuzArabic } from '@/lib/surah-meta';

function toEastern(n: number): string {
  return n.toString().replace(/\d/g, d => String.fromCharCode(0x0660 + +d));
}

// ─── Ornamental rule with Islamic pattern ──────────────────────────────────────────────────────────

function OrnamentalRule() {
  return (
    <div className="flex items-center gap-3 my-4 select-none" aria-hidden>
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#C5A059]/60 to-[#C5A059]/40" />
      <span className="text-[#C5A059] text-sm animate-pulse-gentle">۞</span>
      <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#C5A059]/60 to-[#C5A059]/40" />
    </div>
  );
}

// ─── Surah header with Islamic architecture ─────────────────────────────────────────────────────────────

function SurahHeader({ surah }: { surah: Surah }) {
  const meta      = getSurahMeta(surah.surahNumber);
  const typeLabel = meta?.type === 'meccan' ? 'مكية' : 'مدنية';
  const typeEn    = meta?.type === 'meccan' ? 'Meccan' : 'Medinan';

  return (
    <header className="text-center mb-8 select-none relative">
      <OrnamentalRule />

      {/* Islamic arch shape background */}
      <div className="relative mx-auto px-8 py-6 max-w-md">
        {/* Decorative arch background */}
        <div className="absolute inset-0 rounded-t-full border-t-2 border-x-2 border-[#C5A059]/30" 
             style={{ borderRadius: '50% 50% 0 0 / 100% 100% 0 0' }} />
        
        <div className="
          relative 
          mx-auto px-6 py-5 
          border border-[#C5A059]/40
          bg-gradient-to-br from-[#0D1F36]/90 to-[#0A1628]/90
          backdrop-blur-sm
          shadow-[0_8px_32px_rgba(0,0,0,0.3)]
        ">
          {/* Corner Islamic flourishes */}
          <span className="absolute top-2 right-3 text-[#C5A059]/50 text-sm leading-none">﴿</span>
          <span className="absolute top-2 left-3  text-[#C5A059]/50 text-sm leading-none">﴾</span>
          <span className="absolute bottom-2 right-3 text-[#C5A059]/50 text-sm leading-none">﴿</span>
          <span className="absolute bottom-2 left-3  text-[#C5A059]/50 text-sm leading-none">﴾</span>

          {/* Juz indicator */}
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-[#1A3555] px-4 py-1 rounded-full border border-[#C5A059]/40">
            <span className="text-[9px] text-[#C5A059] tracking-wider font-sans">الجزء {toEastern(getJuzForSurah(surah.surahNumber))}</span>
          </div>

          {/* Surah number */}
          <p className="text-[10px] tracking-[0.2em] text-[#C5A059]/70 mb-3 font-sans uppercase">
            سورة {toEastern(surah.surahNumber)}
          </p>

          {/* Arabic name with special styling */}
          <div className="relative inline-block">
            <h1
              className="font-uthmani text-3xl sm:text-4xl md:text-[2.8rem] text-[#F5E6C8] leading-normal"
              dir="rtl"
              lang="ar"
              style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}
            >
              {surah.surahName}
            </h1>
            <div className="absolute -bottom-1 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />
          </div>

          {/* Transliterated name */}
          {meta && (
            <p className="text-[11px] text-[#8BA5C9] mt-2 tracking-wide font-sans">
              {meta.nameTranslit}
            </p>
          )}

          {/* Metadata row with Islamic styling */}
          <div className="flex items-center justify-center gap-4 mt-4 text-[11px] text-[#B8C9E5] font-sans">
            <div className="flex items-center gap-2">
              <span className="text-[#C5A059] text-xs">۞</span>
              <span>{toEastern(surah.ayahs.length)} آيات</span>
            </div>
            <span className="text-[#C5A059]/30">•</span>
            <div className="flex items-center gap-2">
              <span>{surah.ayahs.length} verses</span>
              <span className="text-[#C5A059] text-xs">✦</span>
            </div>
            <span className="text-[#C5A059]/30">•</span>
            <div className={`px-2 py-0.5 rounded-full text-[9px] ${meta?.type === 'meccan' ? 'bg-[#1A3555]' : 'bg-[#2C4A7A]'} text-[#C5A059]/80`}>
              <span title={typeEn}>{typeLabel}</span>
            </div>
          </div>
        </div>
      </div>

      <OrnamentalRule />
    </header>
  );
}

// ─── Bismillah with Islamic ornamentation ────────────────────────────────────────────────────────────────

function BismillahLine({ text }: { text: string }) {
  return (
    <div className="relative text-center my-6">
      <div className="absolute left-1/2 transform -translate-x-1/2 -top-2 w-12 h-px bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />
      <span
        className="font-uthmani text-2xl md:text-3xl text-[#D4C5A0] leading-loose inline-block px-6 py-2 relative"
        dir="rtl"
        lang="ar"
        style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}
      >
        {text}
      </span>
      <div className="absolute left-1/2 transform -translate-x-1/2 -bottom-2 w-12 h-px bg-gradient-to-r from-transparent via-[#C5A059] to-transparent" />
    </div>
  );
}

// ─── Ayah end marker with enhanced design ──────────────────────────────────────────────────────────

function AyahMarker({ number }: { number: number }) {
  return (
    <span className="inline-flex items-center justify-center mx-1 align-middle group">
      <span
        className="
          inline-flex items-center justify-center
          w-7 h-7 sm:w-8 sm:h-8
          rounded-full
          border border-[#C5A059]/50
          bg-gradient-to-br from-[#0D1F36] to-[#0A1628]
          text-[#C5A059]
          text-[11px] select-none font-sans
          transition-all duration-300
          group-hover:scale-110 group-hover:border-[#C5A059]
          group-hover:shadow-[0_0_8px_rgba(197,160,89,0.5)]
        "
        aria-label={`نهاية الآية ${number}`}
      >
        {toEastern(number)}
      </span>
    </span>
  );
}

// ─── Ayah text with enhanced styling ────────────────────────────────────────────────────────────────

function AyahText({
  ayahNumber,
  words,
}: {
  ayahNumber: number;
  words: Surah['ayahs'][0]['words'];
}) {
  return (
    <>
      {words.map((word, wi) => (
        <span
          key={wi}
          data-ayah={ayahNumber}
          data-word={word.index}
          className="font-uthmani text-[#F5E6C8] transition-all duration-200 hover:text-[#D4C5A0]"
          style={{ textShadow: '0 1px 2px rgba(0,0,0,0.15)' }}
        >
          {word.text}
          {wi < words.length - 1 && ' '}
        </span>
      ))}
      <AyahMarker number={ayahNumber} />
    </>
  );
}

// ─── Main component with Islamic pattern background ─────────────────────────────────────────────────────────────

interface MushafPageProps {
  surah: Surah;
  pageNumber?: number;
}

export default function MushafPage({ surah, pageNumber = 1 }: MushafPageProps) {
  const isFatiha     = surah.surahNumber === 1;
  const hasBismillah = !isFatiha && surah.surahNumber !== 9 && !!surah.ayahs[0]?.bismillah;
  const juz          = getJuzForSurah(surah.surahNumber);
  const juzLabel     = `الجزء ${getJuzArabic(juz)}`;

  return (
    <MushafFrame
      surahName={surah.surahName}
      juzLabel={juzLabel}
      pageNumber={pageNumber}
    >
      {/* Islamic geometric background pattern */}
      <div className="relative">
        <div className="absolute inset-0 pointer-events-none opacity-5">
          <div className="absolute inset-0"
            style={{
              backgroundImage: `
                repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(197, 160, 89, 0.1) 40px, rgba(197, 160, 89, 0.1) 80px)
              `,
            }}
          />
          <div className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, rgba(197, 160, 89, 0.08) 1px, transparent 1px)`,
              backgroundSize: '20px 20px',
            }}
          />
        </div>

        <div className="relative z-10">
          <SurahHeader surah={surah} />

          {hasBismillah && <BismillahLine text={surah.ayahs[0].bismillah!} />}

          <div className="relative">
            {/* Side ornaments */}
            <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#C5A059]/30 to-transparent" />
            <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#C5A059]/30 to-transparent" />
            
            <p
              className="
                font-uthmani
                text-xl sm:text-2xl md:text-[1.7rem]
                leading-[2.9] md:leading-[3.2]
                text-right
                px-4
              "
              dir="rtl"
              lang="ar"
            >
              {surah.ayahs.map(ayah => (
                <AyahText
                  key={ayah.ayahNumber}
                  ayahNumber={ayah.ayahNumber}
                  words={ayah.words}
                />
              ))}
            </p>
          </div>

          <OrnamentalRule />
        </div>
      </div>

      {/* Custom animations */}
      <style jsx global>{`
        @keyframes pulse-gentle {
          0%, 100% { opacity: 0.6; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
        }
        .animate-pulse-gentle {
          animation: pulse-gentle 3s ease-in-out infinite;
        }
      `}</style>
    </MushafFrame>
  );
}