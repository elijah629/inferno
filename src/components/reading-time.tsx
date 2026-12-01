import { Clock } from "lucide-react";
import { formatReadingTime, readingMinutes, type ReadingWords } from "@/lib/reading-time";

export function ReadingTime({ words, recap = false, compact = false }: { words: ReadingWords; recap?: boolean; compact?: boolean }) {
  const minutes = readingMinutes(words, recap ? "modern" : "parallel");
  const label = formatReadingTime(minutes);
  return (
    <span className="reading-time" title={recap ? "Estimated time to read the recap, including answers. Does not include time spent answering questions." : "Estimated time to read the selected translation(s) and visible editorial annotations. Excludes illustrations and study pauses."}>
      {!compact && <Clock aria-hidden="true" />}
      <span data-reading-original={words.original} data-reading-modern={words.modern} data-reading-notes={words.notes} data-reading-kind={recap ? "recap" : "verse"}>{label}</span>
      {!compact && <span>{recap ? "recap" : "read"}</span>}
    </span>
  );
}
