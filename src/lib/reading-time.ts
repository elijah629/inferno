export interface ReadingWords {
  original: number;
  modern: number;
  notes: number;
}

export type ReadingMode = "original" | "modern" | "parallel";
export const DEFAULT_READING_WPM = 150;

export function countWords(text: string): number {
  return (text.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) ?? []).length;
}

export function normalizeReadingSpeed(wpm: number): number {
  return Number.isFinite(wpm) ? Math.max(80, Math.min(300, Math.round(wpm))) : DEFAULT_READING_WPM;
}

export function readingMinutes(
  words: ReadingWords,
  mode: ReadingMode = "parallel",
  includeNotes = true,
  wpm = DEFAULT_READING_WPM,
): number {
  const verse = mode === "original" ? words.original : mode === "modern" ? words.modern : words.original + words.modern;
  return Math.ceil((verse + (includeNotes ? words.notes : 0)) / normalizeReadingSpeed(wpm));
}

export function formatReadingTime(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
}
