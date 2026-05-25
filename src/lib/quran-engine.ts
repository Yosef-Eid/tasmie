/**
 * quran-engine.ts
 *
 * Pure logic module — no React, no DOM, no I/O.
 * Safe to import in both Server Components and client-side code.
 *
 * Responsibilities:
 *  1. Flatten Surah → Ayah → Word hierarchy into a linear WordStream
 *  2. Arabic normalization for comparison
 *  3. Typing state model + immutable state transitions
 *  4. Word validation
 *  5. Progress tracking helpers
 */

import type { Surah, Ayah, Word } from './quran';

// ─────────────────────────────────────────────────────────────────────────────
// 1. TYPES
// ─────────────────────────────────────────────────────────────────────────────

/** A single word in the flattened stream, enriched with positional metadata. */
export interface StreamWord {
  /** Zero-based position in the full stream */
  globalIndex: number;
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  /** 1-based index of this word within its ayah (mirrors Word.index) */
  wordIndexInAyah: number;
  /** Uthmani script — never mutated */
  text: string;
  /** Diacritics-stripped form used for comparison */
  normalizedText: string;
}

/** The result of validating a single typed word. */
export type ValidationResult = 'correct' | 'wrong';

/** Immutable snapshot of the typing session state. */
export interface TypingState {
  /** The flattened word stream for this session */
  readonly stream: StreamWord[];
  /** Index of the word the user must type next */
  readonly currentWordIndex: number;
  /** Total words in the stream */
  readonly totalWords: number;
  /** Number of words typed correctly so far */
  readonly correctCount: number;
  /** Number of words typed incorrectly so far */
  readonly wrongCount: number;
  /**
   * Set of globalIndexes that have been revealed (typed correctly or skipped).
   *
   * Stored as a plain sorted array to avoid O(n) Set copying on every commit.
   * The UI converts it to a Set once per render via revealedSet() helper.
   */
  readonly revealedIndexes: readonly number[];
  /** Whether the session has been completed */
  readonly isComplete: boolean;
}

/**
 * Converts the revealedIndexes array to a Set for O(1) lookup in the renderer.
 * Call this once per render, not on every word.
 */
export function revealedSet(state: TypingState): ReadonlySet<number> {
  return new Set(state.revealedIndexes);
}

/** Granular progress snapshot derived from TypingState. */
export interface TypingProgress {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  wordIndexInAyah: number;
  globalIndex: number;
  totalWords: number;
  completedWords: number;
  /** 0–1 */
  progressRatio: number;
  isComplete: boolean;
}

/** Returned by validateWord — carries both the verdict and the next state. */
export interface ValidationOutcome {
  result: ValidationResult;
  nextState: TypingState;
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. NORMALIZATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Strips Arabic diacritics and decorative marks from a string, then
 * unifies letter variants so that user keyboard input matches Uthmani script.
 *
 * Step 1 — Strip diacritics / marks:
 *  U+0610–U+061A  Extended Arabic marks
 *  U+064B–U+065F  Harakat (fathah, dammah, kasrah, tanwin, sukun, shadda …)
 *  U+0640         Tatweel (kashida)
 *  U+0670         Superscript Alef (diacritic, not a base letter here)
 *  U+06D6–U+06DC  Quranic annotation signs
 *  U+06DE         Quranic start-of-rub marker ۞
 *  U+06DF–U+06E4  More Quranic marks
 *  U+06E5–U+06E6  Small Waw / Ya (Quranic)
 *  U+06E7–U+06E8  Quranic marks
 *  U+06E9         Quranic sajda sign ۩
 *  U+06EA–U+06ED  More Quranic marks
 *
 * Step 2 — Unify Alef variants → plain Alef ا (U+0627):
 *  U+0671 ٱ  Alef Wasla   (Uthmani script uses this; keyboard produces U+0627)
 *  U+0623 أ  Alef + Hamza above
 *  U+0625 إ  Alef + Hamza below
 *  U+0622 آ  Alef + Madda (rare in running text after diacritic strip)
 */
export function normalizeArabic(text: string): string {
  return text
    // ── Step 1: strip diacritics and Quranic marks ──────────────────────────
    .replace(/[\u0610-\u061A]/g, '')
    .replace(/[\u064B-\u065F]/g, '')
    .replace(/\u0640/g, '')
    .replace(/\u0670/g, '')          // Superscript Alef
    .replace(/[\u06D6-\u06DC]/g, '')
    .replace(/\u06DE/g, '')          // ۞
    .replace(/[\u06DF-\u06E4]/g, '')
    .replace(/[\u06E5-\u06E6]/g, '') // Small Waw / Ya
    .replace(/[\u06E7-\u06E8]/g, '')
    .replace(/\u06E9/g, '')          // ۩
    .replace(/[\u06EA-\u06ED]/g, '')
    // ── Step 2: unify Alef variants → plain Alef ────────────────────────────
    .replace(/[\u0671\u0622\u0623\u0625]/g, '\u0627')
    .trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. WORD STREAM GENERATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Flattens one or more Surahs into a single ordered array of StreamWords.
 *
 * @param surahs - One or more Surah objects (pass a single-element array for
 *                 a per-surah session, or multiple for a multi-surah session).
 * @returns       Ordered StreamWord array ready for the typing engine.
 */
export function buildWordStream(surahs: Surah[]): StreamWord[] {
  const stream: StreamWord[] = [];
  let globalIndex = 0;

  for (const surah of surahs) {
    for (const ayah of surah.ayahs) {
      for (const word of ayah.words) {
        stream.push({
          globalIndex,
          surahNumber: surah.surahNumber,
          surahName: surah.surahName,
          ayahNumber: ayah.ayahNumber,
          wordIndexInAyah: word.index,
          text: word.text,
          // Prefer the pre-computed normalized field from the JSON;
          // fall back to runtime normalization if absent.
          normalizedText: word.normalized ?? normalizeArabic(word.text),
        });
        globalIndex++;
      }
    }
  }

  return stream;
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. STATE FACTORY
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Creates a fresh TypingState for the given word stream.
 * Call this once per session (or when the user resets).
 */
export function createTypingState(stream: StreamWord[]): TypingState {
  return {
    stream,
    currentWordIndex: 0,
    totalWords: stream.length,
    correctCount: 0,
    wrongCount: 0,
    revealedIndexes: [],
    isComplete: stream.length === 0,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. WORD VALIDATION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Validates a typed word against the expected word at the current position.
 *
 * - Normalizes both sides before comparing (diacritics-insensitive).
 * - Returns an immutable next state — never mutates the input state.
 * - Advances currentWordIndex regardless of correctness so the session
 *   always moves forward (wrong words are counted but not blocking).
 *
 * @param state     Current TypingState
 * @param inputWord The raw string the user typed
 * @returns         ValidationOutcome with result + next immutable state
 */
export function validateWord(
  state: TypingState,
  inputWord: string,
): ValidationOutcome {
  if (state.isComplete) {
    // Session already finished — return unchanged state
    return { result: 'correct', nextState: state };
  }

  const expected = state.stream[state.currentWordIndex];
  const normalizedInput = normalizeArabic(inputWord.trim());
  const isCorrect = normalizedInput === expected.normalizedText;

  const result: ValidationResult = isCorrect ? 'correct' : 'wrong';
  const nextIndex = state.currentWordIndex + 1;
  const isComplete = nextIndex >= state.totalWords;

  // Append the new index without copying the whole array — O(1) amortized
  const nextRevealed: readonly number[] = isCorrect
    ? [...state.revealedIndexes, expected.globalIndex]
    : state.revealedIndexes; // wrong: nothing revealed, reuse same reference

  const nextState: TypingState = {
    stream: state.stream,
    currentWordIndex: nextIndex,
    totalWords: state.totalWords,
    correctCount: state.correctCount + (isCorrect ? 1 : 0),
    wrongCount: state.wrongCount + (isCorrect ? 0 : 1),
    revealedIndexes: nextRevealed,
    isComplete,
  };

  return { result, nextState };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. SKIP / REVEAL WORD
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Skips the current word without counting it as correct or wrong.
 * The word is added to revealedIndexes so the UI can show it.
 * Useful for "hint" or "reveal" features in later steps.
 */
export function skipWord(state: TypingState): TypingState {
  if (state.isComplete) return state;

  const current = state.stream[state.currentWordIndex];
  const nextIndex = state.currentWordIndex + 1;
  const isComplete = nextIndex >= state.totalWords;

  return {
    ...state,
    currentWordIndex: nextIndex,
    revealedIndexes: [...state.revealedIndexes, current.globalIndex],
    isComplete,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. PROGRESS HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Derives a human-readable progress snapshot from the current TypingState.
 * Returns null if the stream is empty.
 */
export function getProgress(state: TypingState): TypingProgress | null {
  if (state.totalWords === 0) return null;

  // After completion, report the last word's position
  const safeIndex = Math.min(state.currentWordIndex, state.totalWords - 1);
  const current = state.stream[safeIndex];
  const completedWords = state.isComplete
    ? state.totalWords
    : state.currentWordIndex;

  return {
    surahNumber: current.surahNumber,
    surahName: current.surahName,
    ayahNumber: current.ayahNumber,
    wordIndexInAyah: current.wordIndexInAyah,
    globalIndex: current.globalIndex,
    totalWords: state.totalWords,
    completedWords,
    progressRatio: completedWords / state.totalWords,
    isComplete: state.isComplete,
  };
}

/**
 * Returns the StreamWord the user must type next, or null if complete.
 */
export function getCurrentWord(state: TypingState): StreamWord | null {
  if (state.isComplete) return null;
  return state.stream[state.currentWordIndex] ?? null;
}

/**
 * Returns a slice of the stream around the current position.
 * Useful for rendering a context window of upcoming/past words.
 *
 * @param state   Current TypingState
 * @param before  How many words before the current to include (default 3)
 * @param after   How many words after the current to include (default 5)
 */
export function getContextWindow(
  state: TypingState,
  before = 3,
  after = 5,
): StreamWord[] {
  const start = Math.max(0, state.currentWordIndex - before);
  const end = Math.min(state.totalWords, state.currentWordIndex + after + 1);
  return state.stream.slice(start, end);
}

/**
 * Returns all StreamWords belonging to a specific ayah.
 * Useful for rendering a full ayah with per-word reveal state.
 */
export function getAyahWords(
  stream: StreamWord[],
  surahNumber: number,
  ayahNumber: number,
): StreamWord[] {
  return stream.filter(
    (w) => w.surahNumber === surahNumber && w.ayahNumber === ayahNumber,
  );
}

/**
 * Accuracy as a percentage (0–100), rounded to one decimal place.
 * Returns null if no words have been attempted yet.
 */
export function getAccuracy(state: TypingState): number | null {
  const attempted = state.correctCount + state.wrongCount;
  if (attempted === 0) return null;
  return Math.round((state.correctCount / attempted) * 1000) / 10;
}
