/**
 * session-storage.ts
 *
 * Thin localStorage wrapper for persisting typing progress per surah.
 *
 * Only the minimal data needed to reconstruct a TypingState is stored —
 * the word stream itself is never persisted (it's rebuilt from the surah data).
 *
 * Storage key: "tasmie:progress:{surahNumber}"
 */

const KEY_PREFIX = 'tasmie:progress:';

// ─── Persisted snapshot shape ─────────────────────────────────────────────────

export interface ProgressSnapshot {
  /** Which surah this snapshot belongs to — guards against stale data. */
  surahNumber: number;
  /** globalIndex of the word the user must type next. */
  currentWordIndex: number;
  /**
   * globalIndexes of words that have been revealed (correct or skipped).
   * Stored as a plain array because Set is not JSON-serializable.
   */
  revealedIndexes: number[];
  /** Running totals — used to restore accuracy display. */
  correctCount: number;
  wrongCount: number;
  /** Unix timestamp (ms) of the last save — useful for "last session" UI. */
  savedAt: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function storageKey(surahNumber: number): string {
  return `${KEY_PREFIX}${surahNumber}`;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Persist the current progress for a surah.
 * Safe to call on every word commit — localStorage writes are synchronous
 * and fast for this small payload.
 */
export function saveProgress(snapshot: ProgressSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(storageKey(snapshot.surahNumber), JSON.stringify(snapshot));
  } catch {
    // Storage quota exceeded or private-browsing restriction — fail silently.
  }
}

/**
 * Load saved progress for a surah.
 * Returns null if nothing is saved or the data is corrupt/stale.
 */
export function loadProgress(surahNumber: number): ProgressSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(storageKey(surahNumber));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ProgressSnapshot;
    // Sanity-check: must belong to the right surah and have valid index
    if (
      parsed.surahNumber !== surahNumber ||
      typeof parsed.currentWordIndex !== 'number' ||
      !Array.isArray(parsed.revealedIndexes)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Erase saved progress for a surah (e.g. when the user resets).
 */
export function clearProgress(surahNumber: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(storageKey(surahNumber));
  } catch {
    // ignore
  }
}
