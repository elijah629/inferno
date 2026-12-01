import { getChapter } from "./edition";
import { countWords, type ReadingWords } from "./reading-time";
import type { ReadingRecapData } from "./recaps";

const wordCounts = new Map<number, ReadingWords>();

export function cantoReadingWords(number: number): ReadingWords {
  const cached = wordCounts.get(number);
  if (cached) return cached;
  const words: ReadingWords = { original: 0, modern: 0, notes: 0 };
  for (const item of getChapter(number).items) {
    if (item.type !== "passage") continue;
    words.original += countWords(item.original.join(" "));
    words.modern += countWords(item.modern.join(" "));
    words.notes += countWords(item.note ?? "") + (item.cue ? countWords("Keep reading: " + item.cue) : 0);
  }
  wordCounts.set(number, words);
  return words;
}

export function rangeReadingWords(start: number, end: number): ReadingWords {
  const total: ReadingWords = { original: 0, modern: 0, notes: 0 };
  for (let n = start; n <= end; n++) {
    const words = cantoReadingWords(n);
    total.original += words.original;
    total.modern += words.modern;
    total.notes += words.notes;
  }
  return total;
}

export function recapReadingWords(recap: ReadingRecapData): ReadingWords {
  const text = [recap.title, recap.intro, ...recap.cantos.flatMap(c => [c.summary, c.key]), ...recap.themes, ...recap.questions.flatMap(q => [q.q, q.a])].join(" ");
  const words = countWords(text);
  return { original: words, modern: words, notes: 0 };
}
