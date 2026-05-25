'use client';

import { useEffect, useMemo, memo, useRef, useState } from 'react';
import { useTypingStore } from '@/lib/typing-store';
import { useTypingController } from '@/hooks/useTypingController';
import { revealedSet, type StreamWord } from '@/lib/quran-engine';
import type { Surah } from '@/lib/quran';
import MushafFrame from '@/components/MushafFrame';
import { getSurahMeta, getJuzForSurah, getJuzArabic } from '@/lib/surah-meta';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toEastern(n: number): string {
  return n.toString().replace(/\d/g, d => String.fromCharCode(0x0660 + +d));
}

// ─── Ornamental rule ──────────────────────────────────────────────────────────

function OrnamentalRule() {
  return (
    <div className="flex items-center gap-2  select-none" aria-hidden>
      <div className="flex-1 h-px bg-linear-to-r from-transparent via-(--gold)/50 to-(--gold)/50" />
      <span className="text-(--gold) text-[10px]">✦</span>
      <div className="flex-1 h-px bg-linear-to-l from-transparent via-(--gold)/50 to-(--gold)/50" />
    </div>
  );
}

// ─── Word chip ────────────────────────────────────────────────────────────────

type WordStatus = 'pending' | 'typing' | 'wrong-flash' | 'just-correct' | 'correct';

interface WordChipProps {
  word: StreamWord;
  status: WordStatus;
  inputBuffer: string;
  cursorPosition: number;
}

const WordChip = memo(function WordChip({
  word, status, inputBuffer, cursorPosition,
}: WordChipProps) {
  const idx = word.globalIndex;

  if (status === 'correct') {
    return (
      <span data-global-index={idx} className="font-uthmani text-(--text-quran)">
        {word.text}
      </span>
    );
  }

  if (status === 'just-correct') {
    return (
      <span data-global-index={idx} className="font-uthmani word-just-correct">
        {word.text}
      </span>
    );
  }

  if (status === 'pending') {
    return (
      <span
        data-global-index={idx}
        className="font-uthmani select-none"
        style={{ visibility: 'hidden' }}
        aria-hidden
      >
        {word.text}
      </span>
    );
  }

  const isWrong = status === 'wrong-flash';
  const before = inputBuffer.slice(0, cursorPosition);
  const after = inputBuffer.slice(cursorPosition);
  const hasInput = inputBuffer.length > 0;
  const textColor = isWrong ? 'var(--typing-error)' : 'var(--typing-cursor)';
  const lineColor = isWrong ? 'var(--typing-error)' : 'var(--typing-cursor)';

  return (
    <span
      data-global-index={idx}
      className="relative font-uthmani"
      style={{ color: 'transparent', borderBottom: `2px solid ${lineColor}`, direction: 'rtl' }}
    >
      {word.text}
      <span
        className="absolute inset-0 flex items-center justify-end font-uthmani select-none"
        style={{ color: textColor, direction: 'ltr' }}
      >
        {hasInput ? (
          <>
            {before}
            <span
              className="cursor-blink inline-block w-px rounded-sm align-middle"
              style={{ height: '0.85em', backgroundColor: textColor, margin: '0 1px' }}
            />
            {after}
          </>
        ) : (
          <span
            className="cursor-blink inline-block w-px rounded-sm"
            style={{ height: '0.85em', backgroundColor: lineColor }}
          />
        )}
      </span>
    </span>
  );
});

// ─── Ayah end marker ──────────────────────────────────────────────────────────

function AyahMarker({ number }: { number: number }) {
  return (
    <span
      className="
        inline-flex items-center justify-center
        w-8 h-8 mx-2 align-middle rounded-full
        border border-white/20
        bg-cyan-800 text-white font-bold
        text-xs select-none shrink-0 font-sans 
      "
      aria-label={`نهاية الآية ${number}`}
    >
      {toEastern(number)}
    </span>
  );
}

// ─── Surah header banner ──────────────────────────────────────────────────────

function SurahBanner({
  surahNumber, surahName, ayahCount, bismillah, showBismillah,
}: {
  surahNumber: number;
  surahName: string;
  ayahCount: number;
  bismillah: string | null;
  showBismillah: boolean;
}) {
  const meta = getSurahMeta(surahNumber);
  const typeLabel = meta?.type === 'meccan' ? 'مكية' : 'مدنية';
  const typeEn = meta?.type === 'meccan' ? 'Meccan' : 'Medinan';

  return (
    <header className="text-center my-5 select-none">
      <OrnamentalRule />

      <div className="relative text-center w-full my-1  ">
        {/* صف الرقم والنوع بشكل أفقي */}
        <div className="flex items-center justify-between gap-4 px-[3%] ">

          <div className="flex flex-col w-9 h-15  items-center justify-center border border-[#c59f5956] p-1 rounded-full">
            <span className="text-[12px] font-sans text-[#C5A059]">آياتها</span>
            <span className=" text-lg text-[#F5E6C8] ">
              {toEastern(ayahCount)}
            </span>
          </div>

          {/* اسم السورة الكبير */}
          <div
            className=" text-(--text-quran-muted) w-[30%] h-10 rounded-full border-cyan-700 flex items-center justify-center border text-xl sm:text-2xl "
            // dir="rtl"
            // lang="ar"
          >
            سورة {surahName} 
          </div>


          <div className="flex items-center justify-center border-[#c59f5956] gap-1 w-9 h-15 border rounded-full">
            <span className="text-lg font-sans text-[#C5A059]" title={typeEn}>
              {typeLabel}
            </span>
          </div>
        </div>


      </div>
      <OrnamentalRule />
      {showBismillah && bismillah && (
        <p
          className="text-center font-uthmani text-xl md:text-2xl text-(--text-quran-muted) mt-4 mb-2 leading-loose"
          dir="rtl" lang="ar"
        >
          {bismillah}
        </p>
      )}
    </header>
  );
}

// ─── Mushaf text body ─────────────────────────────────────────────────────────

interface MushafBodyProps {
  stream: StreamWord[];
  currentWordIndex: number;
  revealedIndexes: ReadonlySet<number>;
  lastCorrectIndex: number | null;
  flashState: 'correct' | 'wrong' | 'idle';
  inputBuffer: string;
  cursorPosition: number;
}

function MushafBody({
  stream, currentWordIndex, revealedIndexes, lastCorrectIndex,
  flashState, inputBuffer, cursorPosition,
}: MushafBodyProps) {

  function getStatus(word: StreamWord): WordStatus {
    const idx = word.globalIndex;
    if (idx === currentWordIndex) return flashState === 'wrong' ? 'wrong-flash' : 'typing';
    if (flashState === 'correct' && idx === lastCorrectIndex) return 'just-correct';
    if (revealedIndexes.has(idx)) return 'correct';
    return 'pending';
  }

  const elements: React.ReactNode[] = [];
  let i = 0;
  while (i < stream.length) {
    const word = stream[i];
    const status = getStatus(word);
    elements.push(
      <WordChip
        key={`w-${word.globalIndex}`}
        word={word}
        status={status}
        inputBuffer={status === 'typing' || status === 'wrong-flash' ? inputBuffer : ''}
        cursorPosition={status === 'typing' || status === 'wrong-flash' ? cursorPosition : 0}
      />,
    );
    const isLastOfAyah =
      i === stream.length - 1 ||
      stream[i + 1].ayahNumber !== word.ayahNumber ||
      stream[i + 1].surahNumber !== word.surahNumber;
    if (isLastOfAyah) {
      elements.push(
        <AyahMarker key={`m-${word.surahNumber}-${word.ayahNumber}`} number={word.ayahNumber} />,
      );
    } else {
      elements.push(<span key={`s-${word.globalIndex}`}> </span>);
    }
    i++;
  }

  return (
    <p
      className="
        font-uthmani
        text-xl sm:text-2xl md:text-[1.6rem]
        leading-[3.2] md:leading-[3.4]
        text-right text-(--text-quran)
      "
      dir="rtl" lang="ar"
    >
      {elements}
    </p>
  );
}

// ─── Status bar ───────────────────────────────────────────────────────────────

function StatusBar({ onReset, onOpenPanel }: { onReset: () => void; onOpenPanel?: () => void }) {
  const { progress, accuracy, typingState } = useTypingStore();
  if (!progress || !typingState) return null;
  const pct = Math.round(progress.progressRatio * 100);

  return (
    <div
      className="sticky top-0 z-20 backdrop-blur px-4 py-2 border-b"
      style={{ backgroundColor: 'var(--bar-bg)', borderColor: 'var(--bar-border)' }}
    >
      <div className="max-w-3xl mx-auto flex items-center gap-3 text-xs">

        {/* Panel toggle / back to index */}
        {onOpenPanel ? (
          <button
            onClick={onOpenPanel}
            className="shrink-0 text-(--text-faint) hover:text-(--gold) transition-colors"
            title="قائمة السور"
            aria-label="قائمة السور"
          >
            ☰
          </button>
        ) : (
          <a
            href="/quran"
            className="shrink-0 text-(--text-faint) hover:text-(--gold) transition-colors"
            title="قائمة السور"
            aria-label="قائمة السور"
          >
            ☰
          </a>
        )}

        <span className="shrink-0 font-uthmani text-sm text-(--text-quran)">
          {progress.surahName}
        </span>
        <span className="shrink-0 text-(--text-faint)">·</span>
        <span className="shrink-0 text-(--text-secondary)">
          آية {toEastern(progress.ayahNumber)}
        </span>

        <div className="flex-1 h-1 rounded-full overflow-hidden mx-1 bg-(--shell-bg)">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: 'var(--gold)' }}
          />
        </div>

        <span className="shrink-0 tabular-nums text-(--text-secondary)">{pct}%</span>
        {accuracy !== null && (
          <span className="shrink-0 tabular-nums hidden sm:inline text-(--text-muted)">
            {accuracy}% دقة
          </span>
        )}
        {typingState.isComplete ? (
          <span className="shrink-0 font-medium" style={{ color: 'var(--typing-correct)' }}>
            ✓ اكتمل
          </span>
        ) : (
          <button
            onClick={onReset}
            className="shrink-0 text-(--text-faint) hover:text-(--typing-error) transition-colors select-none"
            title="البدء من جديد"
            aria-label="البدء من جديد"
          >
            ↺
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Restore notice ───────────────────────────────────────────────────────────
// Shown once when a session is resumed from a saved snapshot.

function RestoreNotice({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div
      className="
        fixed bottom-6 left-1/2 -translate-x-1/2 z-30
        flex items-center gap-3
        px-4 py-2.5 rounded-lg shadow-lg
        text-xs font-sans select-none
      "
      style={{
        backgroundColor: 'var(--bar-bg)',
        border: '1px solid var(--gold)',
        color: 'var(--text-secondary)',
        backdropFilter: 'blur(8px)',
      }}
      role="status"
    >
      <span style={{ color: 'var(--gold)' }}>↩</span>
      <span>تم استئناف جلستك السابقة</span>
      <button
        onClick={onDismiss}
        className="mr-1 opacity-50 hover:opacity-100 transition-opacity"
        aria-label="إغلاق"
        style={{ color: 'var(--text-primary)' }}
      >
        ✕
      </button>
    </div>
  );
}

// ─── Keyboard hint ────────────────────────────────────────────────────────────

function KeyboardHint() {
  return (
    <p className="text-center text-[11px] text-(--text-faint) mt-8 mb-4 select-none tracking-wide">
      مسافة أو Enter للتأكيد &nbsp;·&nbsp; Tab للكشف
    </p>
  );
}

// ─── Main renderer ────────────────────────────────────────────────────────────

interface MushafRendererProps {
  surahs: Surah[];
  bismillahMap: Record<number, string>;
  onOpenPanel?: () => void;
}

export default function MushafRenderer({ surahs, bismillahMap, onOpenPanel }: MushafRendererProps) {
  const {
    typingState,
    flashState,
    inputBuffer,
    cursorPosition,
    isRestored,
    initSession,
    resetSession,
  } = useTypingStore();
  const { inputRef, focusInput } = useTypingController();

  const [showRestoreNotice, setShowRestoreNotice] = useState(false);
  // Inline reset confirmation — avoids confirm() which steals focus
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    initSession(surahs);
    // Re-run when surahs changes (new surah selected from panel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surahs[0]?.surahNumber]);

  useEffect(() => {
    if (isRestored) setShowRestoreNotice(true);
  }, [isRestored]);

  useEffect(() => {
    if (!showRestoreNotice) return;
    const t = setTimeout(() => setShowRestoreNotice(false), 4000);
    return () => clearTimeout(t);
  }, [showRestoreNotice]);

  // Auto-dismiss reset confirm if user starts typing again
  useEffect(() => {
    if (!showResetConfirm) return;
    const t = setTimeout(() => setShowResetConfirm(false), 5000);
    return () => clearTimeout(t);
  }, [showResetConfirm]);

  function handleResetRequest() {
    setShowResetConfirm(true);
    // Keep focus on the input — don't let the button steal it
    requestAnimationFrame(() => focusInput());
  }

  function handleResetConfirm() {
    setShowResetConfirm(false);
    resetSession();
    // resetSession triggers the store subscriber in useTypingController
    // which will re-focus automatically via rAF
  }

  function handleResetCancel() {
    setShowResetConfirm(false);
    focusInput();
  }

  const currentWordIndex = typingState?.currentWordIndex ?? -1;

  // ── Horizontal scroll: bring the active surah's slide into view ───────────
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prevSurahRef = useRef<number>(-1);
  useEffect(() => {
    if (!typingState) return;
    const currentSurah = typingState.stream[typingState.currentWordIndex]?.surahNumber;
    if (!currentSurah || currentSurah === prevSurahRef.current) return;
    prevSurahRef.current = currentSurah;
    const slide = document.querySelector(`[data-surah-slide="${currentSurah}"]`);
    slide?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
  }, [typingState?.currentWordIndex]);

  // ── Vertical scroll within the active slide: keep the typed word visible ──
  const prevWordIndex = useRef(-1);
  useEffect(() => {
    if (currentWordIndex < 0 || currentWordIndex === prevWordIndex.current) return;
    prevWordIndex.current = currentWordIndex;
    const el = document.querySelector(`[data-global-index="${currentWordIndex}"]`);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const viewH = window.innerHeight;
    if (rect.top < viewH * 0.3 || rect.bottom > viewH * 0.7) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentWordIndex]);

  const lastCorrectIndex =
    flashState === 'correct' && currentWordIndex > 0
      ? currentWordIndex - 1
      : null;

  const surahMeta = useMemo(() =>
    surahs.map(s => ({
      surahNumber: s.surahNumber,
      surahName: s.surahName,
      ayahCount: s.ayahs.length,
      bismillah: bismillahMap[s.surahNumber] ?? null,
      showBismillah: s.surahNumber !== 1 && s.surahNumber !== 9 && !!bismillahMap[s.surahNumber],
      juzLabel: `الجزء ${getJuzArabic(getJuzForSurah(s.surahNumber))}`,
    })),
    [surahs, bismillahMap]);

  // Convert revealedIndexes array → Set once per state change, not per render
  const revealedIndexSet = useMemo(
    () => typingState ? revealedSet(typingState) : new Set<number>(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [typingState?.revealedIndexes],
  );

  // Pre-split stream by surah once — avoids O(n) filter on every render
  const surahStreams = useMemo(() => {
    if (!typingState) return new Map<number, StreamWord[]>();
    const map = new Map<number, StreamWord[]>();
    for (const word of typingState.stream) {
      const arr = map.get(word.surahNumber);
      if (arr) arr.push(word);
      else map.set(word.surahNumber, [word]);
    }
    return map;
  }, [typingState?.stream]);

  if (!typingState) {
    return (
      <div
        className="flex items-center justify-center min-h-screen text-(--text-muted)"
        style={{ backgroundColor: 'var(--shell-bg)' }}
      >
        جارٍ التحميل…
      </div>
    );
  }

  return (
    <div
      className="h-screen flex flex-col"
      style={{ backgroundColor: 'var(--shell-bg)' }}
      onClick={focusInput}
    >
      <StatusBar onReset={handleResetRequest} onOpenPanel={onOpenPanel} />

      <input
        ref={inputRef}
        className="sr-only"
        aria-label="Quran typing input"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        tabIndex={0}
        dir="rtl"
      />

      {/* Horizontal scroll container — one slide per surah */}
      <div
        ref={scrollContainerRef}
        className="flex-1 flex overflow-x-auto overflow-y-hidden"
        style={{
          scrollSnapType: 'x mandatory',
          scrollBehavior: 'smooth',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {surahs.map((surah, si) => {
          const meta = surahMeta[si];
          const surahStream = surahStreams.get(surah.surahNumber) ?? [];

          return (
            <div
              key={surah.surahNumber}
              data-surah-slide={surah.surahNumber}
              className="shrink-0 w-full h-full overflow-y-auto overflow-x-hidden"
              style={{ scrollSnapAlign: 'start' }}
            >
              <div className="px-2 sm:px-4 py-6 md:py-10">
                <MushafFrame
                  surahName={meta.surahName}
                  juzLabel={meta.juzLabel}
                  pageNumber={si + 1}
                >
                  <SurahBanner
                    surahNumber={meta.surahNumber}
                    surahName={meta.surahName}
                    ayahCount={meta.ayahCount}
                    bismillah={meta.bismillah}
                    showBismillah={meta.showBismillah}
                  />
                  <MushafBody
                    stream={surahStream}
                    currentWordIndex={typingState.currentWordIndex}
                    revealedIndexes={revealedIndexSet}
                    lastCorrectIndex={lastCorrectIndex}
                    flashState={flashState}
                    inputBuffer={inputBuffer}
                    cursorPosition={cursorPosition}
                  />
                  <OrnamentalRule />
                  <KeyboardHint />
                </MushafFrame>
              </div>
            </div>
          );
        })}
      </div>

      {showRestoreNotice && (
        <RestoreNotice onDismiss={() => setShowRestoreNotice(false)} />
      )}

      {/* Inline reset confirmation */}
      {showResetConfirm && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 px-4 py-2.5 rounded-lg shadow-lg text-xs font-sans select-none"
          style={{
            backgroundColor: 'var(--bar-bg)',
            border: '1px solid var(--typing-error)',
            color: 'var(--text-secondary)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <span>هل تريد البدء من جديد؟</span>
          <button
            onClick={handleResetConfirm}
            className="px-2 py-0.5 rounded text-white text-[11px]"
            style={{ backgroundColor: 'var(--typing-error)' }}
          >
            نعم
          </button>
          <button
            onClick={handleResetCancel}
            className="px-2 py-0.5 rounded text-[11px]"
            style={{ border: '1px solid var(--text-faint)', color: 'var(--text-secondary)' }}
          >
            إلغاء
          </button>
        </div>
      )}
    </div>
  );
}
