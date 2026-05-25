'use client';

/**
 * useTypingController.ts
 *
 * The hidden <input> is the single source of truth for the typed text.
 * We let the browser handle ALL editing natively:
 *   - character insertion
 *   - cursor movement (← →, Home, End)
 *   - selection (Shift+←, double-tap, etc.)
 *   - Backspace / Delete at any cursor position
 *   - Arabic RTL input, mobile soft keyboard, IME
 *
 * We only intercept:
 *   - Space / Enter  → commit word
 *   - Tab            → skip / reveal word
 *
 * After every change we read el.value + el.selectionStart and push them
 * to the store so the renderer can draw the inline cursor correctly.
 */

import { useEffect, useRef, useCallback, type RefObject } from 'react';
import { useTypingStore } from '@/lib/typing-store';

const FLASH_DURATION_MS = 500;

interface UseTypingControllerReturn {
  inputRef: RefObject<HTMLInputElement | null>;
  focusInput: () => void;
}

export function useTypingController(): UseTypingControllerReturn {
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Live ref to store so event handlers never go stale
  const storeRef = useRef(useTypingStore.getState());
  useEffect(() => useTypingStore.subscribe((s) => { storeRef.current = s; }), []);

  // ── Focus ──────────────────────────────────────────────────────────────────

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  // Focus on mount
  useEffect(() => { focusInput(); }, [focusInput]);

  // Re-focus whenever the store's typingState is initialised or reset —
  // this covers both fresh starts and restored sessions after a page refresh.
  useEffect(() => {
    return useTypingStore.subscribe((state, prev) => {
      // typingState went from null → something, or currentWordIndex jumped
      // back to 0 (reset). Either way, reclaim focus.
      const wasNull   = prev.typingState === null && state.typingState !== null;
      const wasReset  = prev.typingState !== null &&
                        state.typingState !== null &&
                        state.typingState.currentWordIndex === 0 &&
                        prev.typingState.currentWordIndex  !== 0;
      if (wasNull || wasReset) {
        // Use rAF so the DOM has finished updating before we focus
        requestAnimationFrame(() => {
          inputRef.current?.focus({ preventScroll: true });
        });
      }
    });
  }, []);

  // Re-focus on any click anywhere on the page
  useEffect(() => {
    const fn = () => focusInput();
    document.addEventListener('click', fn);
    return () => document.removeEventListener('click', fn);
  }, [focusInput]);

  // ── Flash auto-clear ───────────────────────────────────────────────────────

  useEffect(() => {
    return useTypingStore.subscribe((state, prev) => {
      if (state.flashState !== 'idle' && state.flashState !== prev.flashState) {
        setTimeout(() => useTypingStore.getState().clearFlash(), FLASH_DURATION_MS);
      }
    });
  }, []);

  // ── Sync helper: read el.value + cursor → store ────────────────────────────

  const syncFromInput = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    const cursor = el.selectionStart ?? el.value.length;
    storeRef.current.setInputBuffer(el.value, cursor);
  }, []);

  // ── After commit/skip the store clears the buffer → mirror to <input> ─────

  useEffect(() => {
    return useTypingStore.subscribe((state, prev) => {
      if (state.inputBuffer === '' && prev.inputBuffer !== '') {
        const el = inputRef.current;
        if (el) {
          el.value = '';
          el.setSelectionRange(0, 0);
        }
      }
    });
  }, []);

  // ── input event — fires for every edit the browser makes ──────────────────
  // Space/Enter/Tab are all handled in keydown with preventDefault, so they
  // never reach here. This handler only needs to sync the buffer.

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;

    const handleInput = () => {
      // Safety: strip any spaces that slipped through (e.g. mobile keyboard)
      if (el.value.includes(' ')) {
        el.value = el.value.replace(/\s/g, '');
        el.setSelectionRange(el.value.length, el.value.length);
        storeRef.current.setInputBuffer(el.value, el.value.length);
        storeRef.current.commitWord();
        return;
      }
      syncFromInput();
    };

    el.addEventListener('input', handleInput);
    return () => el.removeEventListener('input', handleInput);
  }, [syncFromInput]);

  // ── selectionchange — fires when cursor moves without changing value ────────
  // Covers: arrow keys, Home/End, mouse click inside input, touch tap.

  useEffect(() => {
    const handleSelectionChange = () => {
      const el = inputRef.current;
      if (!el || document.activeElement !== el) return;
      const cursor = el.selectionStart ?? el.value.length;
      // Only update cursor position, keep buffer unchanged
      const current = storeRef.current;
      if (cursor !== current.cursorPosition) {
        current.setInputBuffer(el.value, cursor);
      }
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, []);

  // ── keydown — commit (Space/Enter) and skip (Tab) ────────────────────────
  // Handling space here in keydown is more reliable than in the `input` event,
  // especially with Arabic IME and RTL inputs where the `input` event can fire
  // after the space has already been inserted into el.value.

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const store = storeRef.current;
      if (!store.typingState || store.typingState.isComplete) return;

      if (e.key === ' ') {
        e.preventDefault();
        store.commitWord();
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        store.commitWord();
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        store.skipCurrentWord();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return { inputRef, focusInput };
}
