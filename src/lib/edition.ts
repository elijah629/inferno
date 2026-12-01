import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Chapter, EditionManifest, GlossaryEntry, SearchEntry } from "./types";

const read = <T>(path: string): T => JSON.parse(readFileSync(join(process.cwd(), path), "utf8")) as T;
export const manifest = read<EditionManifest>("json/manifest.json");
const cache = new Map<number, Chapter>();
const plainEnglish = read<Partial<Record<number, Record<number, string>>>>("json/plain-english.json");
export const hasPlainEnglish = (n: number) => Object.hasOwn(plainEnglish, n);
export const roman = (n: number) => {
  let text = "";
  for (const [value, letter] of [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]] as const) {
    while (n >= value) { text += letter; n -= value; }
  }
  return text;
};
export const cantoUrl = (n: number, line?: number) => "/canto/" + String(n).padStart(2, "0") + "/" + (line ? "#line-" + line : "");
export function getChapter(n: number): Chapter {
  const meta = manifest.chapters[n - 1];
  if (!meta || meta.number !== n) throw new Error("Invalid canto: " + n);
  const saved = cache.get(n);
  if (saved) return saved;
  const c = read<Chapter>("json/" + meta.file);
  const prose = plainEnglish[n];
  if (prose) {
    const passages = c.items.filter(i => i.type === "passage");
    if (Object.keys(prose).length !== passages.length || passages.some(i => !prose[i.start]?.trim())) {
      throw new Error("Plain-English passage coverage differs from the edition for canto " + n);
    }
    for (const passage of passages) passage.modern = [prose[passage.start]];
  }
  cache.set(n, c);
  return c;
}
export const getChapters = () => manifest.chapters.map(c => getChapter(c.number));

export function getGlossary(): GlossaryEntry[] {
  const records = read<[string, number, string, string][]>("src/glossary.json");
  const later: typeof records = [
    ["Pier delle Vigne",13,"Pier","Character"],["Brunetto Latini",15,"Brunetto","Character"],["Geryon",17,"Geryon","Mythology"],["Malebolge",18,"Malebolge","Geography"],["Simony",19,"Simony","Interpretation"],["Malebranche",21,"Malebranche","Mythology"],["Ulysses",26,"Ulysses","Character"],["Guido da Montefeltro",27,"Guido","Character"],["Giants",31,"giants","Mythology"],["Ugolino",33,"Ugolino","Character"],["Lucifer",34,"Lucifer","Character"],
  ];
  const entries: GlossaryEntry[] = [];
  for (const [name, n, prefix, kind] of [...records, ...later]) {
    const isLater = later.some(x => x[0] === name);
    const match = getChapter(n).items.find(i => i.type === "passage" && (isLater ? (i.note || "").toLowerCase().includes(prefix.toLowerCase()) : (i.note || "").replace(/^\(/, "").startsWith(prefix)));
    if (match?.type === "passage") entries.push({name, canto:n, line:match.start, kind, text:(match.note || "").replace(/^\(+|\)+$/g, "")});
  }
  return entries.sort((a,b)=>a.name.localeCompare(b.name,"en"));
}
export const getSearch = (): { chapters: EditionManifest["chapters"]; passages: SearchEntry[] } => ({
  chapters:manifest.chapters,
  passages:getChapters().flatMap(c=>c.items.flatMap(i=>i.type==="passage" ? [{canto:c.number,start:i.start,end:i.end,original:i.original.join("\n"),modern:i.modern.join("\n"),note:i.note||""}] : [])),
});
export const regions = [
  ["Prologue","The dark wood and heavenly intervention",1,2],["Vestibule","The uncommitted and Acheron",3,3],["I · Limbo","Virtuous spirits outside Christian salvation",4,4],["II · Lust","The tempest",5,5],["III · Gluttony","The cold rain",6,6],["IV · Greed","The hoarders and wasters",7,7],["V · Wrath","The Styx and the approach to Dis",7,9],["VI · Heresy","The burning tombs and the order of Hell",9,11],["VII · Violence","Three rings of violence",12,17],["VIII · Fraud","The ten ditches of Malebolge",18,30],["IX · Treachery","The giants, frozen lake, and Lucifer",31,34],
] as const;
export function paragraphs(lines: string[]) {
  const groups: string[][] = [];
  for(const line of lines.slice(1)) {
    if(!groups.length || /^(The left column|The modern-English|The Plain English|Explanations are|The colored archival|Line numbers|Primary text\.|Clear-language verse\.|Plain-English prose\.|Illustrations\.|Study annotations\.|Edition structure\.)/.test(line)) groups.push([]);
    groups.at(-1)?.push(line);
  }
  return groups.map(g=>g.join(" "));
}
