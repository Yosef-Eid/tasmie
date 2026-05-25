'use client';

import { useState, useCallback, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Surah } from '@/lib/quran';
import { getSurahMeta } from '@/lib/surah-meta';
import MushafRenderer from '@/components/MushafRenderer';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toEastern(n: number): string {
  return n.toString().replace(/\d/g, d => String.fromCharCode(0x0660 + +d));
}

// ─── Surah row with Islamic design ────────────────────────────────────────────────

function SurahRow({
  surah,
  isActive,
  onClick,
}: {
  surah: Pick<Surah, 'surahNumber' | 'surahName'>;
  isActive: boolean;
  onClick: () => void;
}) {
  const meta = getSurahMeta(surah.surahNumber);

  return (
    <button
      onClick={onClick}
      className="w-full  group relative overflow-hidden transition-all duration-300 ease-out"
      style={{
        background: isActive 
          ? 'linear-gradient(135deg, rgba(25, 60, 110, 0.95) 0%, rgba(20, 50, 95, 0.98) 100%)'
          : 'transparent',
        borderLeft: isActive ? '4px solid #C5A059' : '4px solid transparent',
      }}
    >
      {/* Islamic geometric pattern overlay */}
      <div className="absolute inset-0 opacity-5  pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(197, 160, 89, 0.1) 20px, rgba(197, 160, 89, 0.1) 40px)`,
        }}
      />
      
      <div className="relative flex items-center gap-3 px-4 py-3 text-right">
        {/* Number badge with Islamic star design */}
        <div className="relative shrink-0">
          <div className="absolute inset-0 rounded-full blur-sm opacity-50"
            style={{
              background: isActive 
                ? 'radial-gradient(circle, #C5A059, #8B6914)'
                : 'radial-gradient(circle, #2C4A7A, #1A3555)',
            }}
          />
          <span
            className="relative inline-flex items-center justify-center w-8 h-8 rounded-full text-[11px] font-bold font-sans tabular-nums transition-all duration-300"
            style={{
              background: isActive 
                ? 'linear-gradient(135deg, #C5A059, #8B6914)'
                : 'linear-gradient(135deg, #2C4A7A, #1A3555)',
              color: 'white',
              boxShadow: isActive 
                ? '0 2px 8px rgba(197, 160, 89, 0.3)'
                : 'none',
              transform: isActive ? 'scale(1.05)' : 'scale(1)',
            }}
          >
            {toEastern(surah.surahNumber)}
          </span>
        </div>

        {/* Name and transliteration */}
        <div className="flex-1 min-w-0 text-right">
          <div className="flex items-center justify-end gap-2">
            <span
              className="font-uthmani text-lg leading-snug transition-all duration-300"
              style={{
                color: isActive ? '#F5E6C8' : '#B8C9E5',
                textShadow: isActive ? '0 1px 2px rgba(0,0,0,0.2)' : 'none',
              }}
              dir="rtl"
              lang="ar"
            >
              {surah.surahName}
            </span>
            {isActive && (
              <span className="text-[8px] text-[#C5A059] opacity-70">✦</span>
            )}
          </div>
          {meta && (
            <span className="block text-[10px] font-sans tracking-wide"
              style={{ color: isActive ? '#8BA5C9' : '#5A7A9E' }}
            >
              {meta.nameTranslit}
            </span>
          )}
        </div>
      </div>
      
      {/* Bottom border with gradient */}
      <div className="h-px bg-gradient-to-r from-transparent via-[#2C4A7A] to-transparent opacity-30" />
    </button>
  );
}

// ─── Side panel with Islamic architecture ───────────────────────────────────────────────

function SurahPanel({
  surahList,
  activeSurahNumber,
  onSelect,
  onClose,
}: {
  surahList: Pick<Surah, 'surahNumber' | 'surahName'>[];
  activeSurahNumber: number;
  onSelect: (n: number) => void;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col h-full relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #0A1A2E 0%, #0D1F36 100%)',
      }}
    >
      {/* Islamic arch pattern header */}
      <div className="absolute top-0 left-0 right-0 h-32 pointer-events-none opacity-10">
        <svg className="w-full h-full" preserveAspectRatio="none">
          <pattern id="arches" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M20 0 Q30 15 20 30 Q10 15 20 0" fill="none" stroke="#C5A059" strokeWidth="1"/>
          </pattern>
          <rect width="100%" height="100%" fill="url(#arches)" />
        </svg>
      </div>

      {/* Header with Islamic ornament */}
      <div
        className="relative flex items-center justify-between px-5 py-4 shrink-0 border-b backdrop-blur-sm"
        style={{
          borderColor: 'rgba(197, 160, 89, 0.2)',
          background: 'linear-gradient(135deg, rgba(20, 45, 70, 0.95) 0%, rgba(15, 35, 55, 0.98) 100%)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 relative">
            <div className="absolute inset-0 rounded-full border border-[#C5A059] opacity-30" />
            <div className="absolute inset-1 rounded-full bg-[#C5A059] opacity-20" />
            <span className="absolute inset-0 flex items-center justify-center text-[#C5A059] text-sm">۞</span>
          </div>
          <h2 className="font-uthmani text-xl tracking-wide"
            style={{
              color: '#F5E6C8',
              textShadow: '0 1px 3px rgba(0,0,0,0.3)',
              letterSpacing: '2px',
            }}
            dir="rtl"
            lang="ar"
          >
            فهرس السور
          </h2>
        </div>
        <button
          onClick={onClose}
          className="relative w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 hover:rotate-90 group"
          style={{
            background: 'rgba(197, 160, 89, 0.1)',
            border: '1px solid rgba(197, 160, 89, 0.3)',
          }}
          aria-label="إغلاق القائمة"
        >
          <span className="text-[#C5A059] text-lg group-hover:scale-110 transition-transform">✕</span>
        </button>
      </div>

      {/* Surah list with custom scrollbar */}
      <div className="flex-1 overflow-y-auto overscroll-contain custom-scrollbar py-2">
        {surahList.map(s => (
          <SurahRow
            key={s.surahNumber}
            surah={s}
            isActive={s.surahNumber === activeSurahNumber}
            onClick={() => {
              onSelect(s.surahNumber);
              onClose();
            }}
          />
        ))}
      </div>

      {/* Decorative bottom border */}
      <div className="h-1 bg-gradient-to-r from-transparent via-[#C5A059] to-transparent opacity-20" />
    </div>
  );
}

// ─── Main shell with enhanced Islamic design ───────────────────────────────────────────────

interface QuranShellProps {
  surahList: Pick<Surah, 'surahNumber' | 'surahName'>[];
  initialSurah: Surah;
  initialBismillahMap: Record<number, string>;
}

export default function QuranShell({
  surahList,
  initialSurah,
  initialBismillahMap,
}: QuranShellProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [activeSurah, setActiveSurah] = useState<Surah>(initialSurah);
  const [bismillahMap, setBismillahMap] = useState(initialBismillahMap);
  const [panelOpen, setPanelOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const selectSurah = useCallback(async (surahNumber: number) => {
    if (surahNumber === activeSurah.surahNumber) {
      setPanelOpen(false);
      return;
    }

    setLoading(true);
    setPanelOpen(false);

    try {
      const res  = await fetch(`/api/surah/${surahNumber}`);
      const data = await res.json() as Surah;

      const newBismillahMap: Record<number, string> = {};
      if (data.ayahs[0]?.bismillah) {
        newBismillahMap[data.surahNumber] = data.ayahs[0].bismillah;
      }

      setActiveSurah(data);
      setBismillahMap(newBismillahMap);

      startTransition(() => {
        router.push(`/quran?surah=${surahNumber}`, { scroll: false });
      });
    } finally {
      setLoading(false);
    }
  }, [activeSurah.surahNumber, router]);

  return (
    <div className="flex  h-screen overflow-hidden relative"
      style={{
        background: 'radial-gradient(circle at 20% 50%, #0A1628 0%, #061020 100%)',
      }}
    >
      {/* Islamic geometric background pattern */}
      <div className="absolute inset-0  pointer-events-none opacity-5">
        <div className="absolute inset-0"
          style={{
            backgroundImage: `
              repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(197, 160, 89, 0.05) 50px, rgba(197, 160, 89, 0.05) 100px),
              repeating-linear-gradient(0deg, transparent, transparent 50px, rgba(197, 160, 89, 0.05) 50px, rgba(197, 160, 89, 0.05) 100px)
            `,
          }}
        />
        <div className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, rgba(197, 160, 89, 0.03) 1px, transparent 1px)`,
            backgroundSize: '30px 30px',
          }}
        />
      </div>

      {/* ── Panel drawer with Islamic arch effect ───────────────────────── */}
      {panelOpen && (
        <div
          className="fixed inset-0 z-40 transition-opacity duration-300"
          onClick={() => setPanelOpen(false)}
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}
          aria-hidden
        />
      )}

      {/* Drawer with Islamic architecture */}
      <div
        className="fixed top-0 right-0 bottom-0 z-50 flex flex-col transition-all duration-400 ease-out"
        style={{
          width: '300px',
          transform: panelOpen ? 'translateX(0)' : 'translateX(100%)',
          boxShadow: panelOpen 
            ? '-8px 0 32px rgba(0, 0, 0, 0.4), -2px 0 0 rgba(197, 160, 89, 0.2)'
            : 'none',
        }}
      >
        <SurahPanel
          surahList={surahList}
          activeSurahNumber={activeSurah.surahNumber}
          onSelect={selectSurah}
          onClose={() => setPanelOpen(false)}
        />
      </div>

      {/* ── Main content area ─────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Loading overlay with Islamic animation */}
        {loading && (
          <div
            className="absolute inset-0 z-30 flex items-center justify-center backdrop-blur-sm transition-all duration-300"
            style={{ backgroundColor: 'rgba(6, 16, 32, 0.85)' }}
          >
            <div className="text-center">
              <div className="relative w-16 h-16 mx-auto mb-4">
                <div className="absolute inset-0 rounded-full border-2 border-[#C5A059] opacity-20" />
                <div className="absolute inset-0 rounded-full border-2 border-[#C5A059] border-t-transparent animate-spin" />
                <span className="absolute inset-0 flex items-center justify-center text-[#C5A059] text-2xl animate-pulse">۞</span>
              </div>
              <span className="text-sm font-sans tracking-wide" style={{ color: '#B8C9E5' }}>
                جارٍ التحميل…
              </span>
            </div>
          </div>
        )}

        {/* Typing area — key forces full remount on surah change */}
        <div className="flex-1 overflow-hidden" key={activeSurah.surahNumber}>
          <MushafRenderer
            surahs={[activeSurah]}
            bismillahMap={bismillahMap}
            onOpenPanel={() => setPanelOpen(true)}
          />
        </div>
      </div>

      {/* Custom scrollbar styles moved to globals.css */}
    </div>
  );
}