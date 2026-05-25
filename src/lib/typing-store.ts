/**
 * typing-store.ts
 *
 * Zustand store that owns the TypingState for the active session.
 * All engine calls go through here — components never call engine
 * functions directly.
 *
 * Progress is automatically persisted to localStorage after every correct
 * word or skip, and restored when initSession is called for the same surah.
 */

'use client';

import { create } from 'zustand';
import {
  buildWordStream,
  createTypingState,
  validateWord,
  skipWord,
  revealedSet,
  getProgress,
  getCurrentWord,
  getAccuracy,
  type TypingState,
  type StreamWord,
  type TypingProgress,
  type ValidationResult,
} from './quran-engine';
import { saveProgress, loadProgress, clearProgress } from './session-storage';
import type { Surah } from './quran';

// ─── Last-attempt flash state ─────────────────────────────────────────────────

export type FlashState = 'correct' | 'wrong' | 'idle';

// ─── Store shape ──────────────────────────────────────────────────────────────

export interface TypingStore {
  // Core engine state
  typingState: TypingState | null;

  // Derived / cached values (recomputed on every commit)
  currentWord: StreamWord | null;
  progress: TypingProgress | null;
  accuracy: number | null;

  // UI-only state
  inputBuffer: string;
  cursorPosition: number;
  flashState: FlashState;
  lastResult: ValidationResult | null;

  // Whether the current session was restored from a saved snapshot
  isRestored: boolean;

  // ── Actions ──────────────────────────────────────────────────────────────

  /**
   * Initialise (or restore) the session for the given surahs.
   * If a saved snapshot exists for the first surah, progress is restored.
   */
  initSession: (surahs: Surah[]) => void;

  /** Update the live input buffer and cursor position. */
  setInputBuffer: (value: string, cursor: number) => void;

  /**
   * Commit the current buffer as a word attempt.
   * Called when the user presses Space or Enter.
   */
  commitWord: () => void;

  /** Skip the current word (reveal it without counting as correct/wrong). */
  skipCurrentWord: () => void;

  /** Clear flash state back to idle (called after animation ends). */
  clearFlash: () => void;

  /**
   * Reset the session back to word 0 and erase the saved snapshot.
   * Useful for a "start over" button.
   */
  resetSession: () => void;
}

// ─── Helper: derive cached values from a TypingState ─────────────────────────

function deriveFromState(ts: TypingState) {
  return {
    currentWord: getCurrentWord(ts),
    progress: getProgress(ts),
    accuracy: getAccuracy(ts),
  };
}

// ─── Helper: persist the relevant parts of a TypingState ─────────────────────

function persist(ts: TypingState): void {
  const firstWord = ts.stream[0];
  if (!firstWord) return;
  saveProgress({
    surahNumber:      firstWord.surahNumber,
    currentWordIndex: ts.currentWordIndex,
    revealedIndexes:  ts.revealedIndexes as number[], // already an array
    correctCount:     ts.correctCount,
    wrongCount:       ts.wrongCount,
    savedAt:          Date.now(),
  });
}

// Debounced version for wrong-answer persists — avoids blocking the main
// thread on every mistake in long surahs.
let _wrongPersistTimer: ReturnType<typeof setTimeout> | null = null;
function persistDebounced(ts: TypingState): void {
  if (_wrongPersistTimer) clearTimeout(_wrongPersistTimer);
  _wrongPersistTimer = setTimeout(() => persist(ts), 2000);
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useTypingStore = create<TypingStore>((set, get) => ({
  typingState:  null,
  currentWord:  null,
  progress:     null,
  accuracy:     null,
  inputBuffer:  '',
  cursorPosition: 0,
  flashState:   'idle',
  lastResult:   null,
  isRestored:   false,

  initSession(surahs) {
    const stream = buildWordStream(surahs);

    // ── Try to restore saved progress ────────────────────────────────────────
    // We key on the first surah in the session (single-surah sessions are
    // the current use-case; multi-surah sessions start fresh).
    const firstSurah = surahs[0];
    const snapshot   = surahs.length === 1 && firstSurah
      ? loadProgress(firstSurah.surahNumber)
      : null;

    let ts: TypingState;
    let isRestored = false;

    if (snapshot && snapshot.currentWordIndex > 0 && snapshot.currentWordIndex <= stream.length) {
      // Rebuild state from the snapshot — revealedIndexes is already an array
      ts = {
        stream,
        currentWordIndex: snapshot.currentWordIndex,
        totalWords:       stream.length,
        correctCount:     snapshot.correctCount,
        wrongCount:       snapshot.wrongCount,
        revealedIndexes:  snapshot.revealedIndexes,
        isComplete:       snapshot.currentWordIndex >= stream.length,
      };
      isRestored = true;
    } else {
      ts = createTypingState(stream);
    }

    set({
      typingState: ts,
      inputBuffer: '',
      cursorPosition: 0,
      flashState: 'idle',
      lastResult: null,
      isRestored,
      ...deriveFromState(ts),
    });
  },

  setInputBuffer(value, cursor) {
    set({ inputBuffer: value, cursorPosition: cursor });
  },

  commitWord() {
    const { typingState, inputBuffer } = get();
    if (!typingState || typingState.isComplete) return;

    const trimmed = inputBuffer.trim();
    if (!trimmed) return;

    const { result, nextState } = validateWord(typingState, trimmed);

    if (result === 'wrong') {
      // Stay on the same word — increment wrongCount but don't advance.
      const stayState: TypingState = {
        ...typingState,
        wrongCount: typingState.wrongCount + 1,
      };
      set({
        typingState: stayState,
        inputBuffer: '',
        cursorPosition: 0,
        flashState: 'wrong',
        lastResult: 'wrong',
        ...deriveFromState(stayState),
      });
      // Debounced — wrong answers happen frequently, no need to hit localStorage every time
      persistDebounced(stayState);
      return;
    }

    // Correct — advance to next word and persist
    persist(nextState);
    set({
      typingState: nextState,
      inputBuffer: '',
      cursorPosition: 0,
      flashState: 'correct',
      lastResult: 'correct',
      ...deriveFromState(nextState),
    });
  },

  skipCurrentWord() {
    const { typingState } = get();
    if (!typingState) return;
    const nextState = skipWord(typingState);
    persist(nextState);
    set({
      typingState: nextState,
      inputBuffer: '',
      cursorPosition: 0,
      flashState: 'idle',
      ...deriveFromState(nextState),
    });
  },

  clearFlash() {
    set({ flashState: 'idle' });
  },

  resetSession() {
    const { typingState } = get();
    if (!typingState) return;

    // Erase the saved snapshot for this surah
    const firstWord = typingState.stream[0];
    if (firstWord) clearProgress(firstWord.surahNumber);

    // Rebuild from scratch using the same stream
    const freshState = createTypingState(typingState.stream);
    set({
      typingState: freshState,
      inputBuffer: '',
      cursorPosition: 0,
      flashState: 'idle',
      lastResult: null,
      isRestored: false,
      ...deriveFromState(freshState),
    });
  },
}));
