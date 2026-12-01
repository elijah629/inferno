import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { getChapters, getGlossary, getSearch, hasPlainEnglish, manifest, cantoUrl, roman } from "../src/lib/edition";

const chapters=getChapters();
test("all 34 cantos and 4,720 verses",()=>{
  expect(chapters.map(c=>c.number)).toEqual(Array.from({length:34},(_,i)=>i+1));
  expect(chapters.reduce((sum,c)=>sum+c.lineCount,0)).toBe(4720);
  expect(manifest.stats.cantos).toBe(34);
});
test("aligned passages, notes, art and exact inclusive line ranges",()=>{
  let count=0,notes=0,art=1;
  expect(existsSync("public"+manifest.cover)).toBe(true);
  for(const c of chapters){
    let next=1;
    for(const i of c.items){
      if(i.type==="passage"){
        expect(i.start).toBe(next);
        expect(i.end>=i.start).toBe(true);
        expect(i.original.length).toBe(i.end-i.start+1);
        expect(i.modern.length).toBe(hasPlainEnglish(c.number) ? 1 : i.original.length);
        if (hasPlainEnglish(c.number)) expect(i.modern[0].trim().length).toBeGreaterThan(0);
        expect(i.original.every(line=>typeof line==="string")).toBe(true);
        expect(i.modern.every(line=>typeof line==="string")).toBe(true);
        next=i.end+1;count++;if(i.note)notes++;
      }else if(i.type==="art"){
        for(const im of i.images){
          expect(im.src.startsWith("/assets/art/")).toBe(true);
          expect(existsSync("public"+im.src)).toBe(true);
          expect(im.width>0&&im.height>0).toBe(true);art++;
        }
      }
    }
    expect(next).toBe(c.lineCount+1);
  }
  expect(count).toBe(798);expect(notes).toBe(manifest.stats.annotations);expect(art).toBe(87);
});
test("every canto has Plain English indexed by its unchanged passage anchors",()=>{
  expect(chapters.filter(c=>hasPlainEnglish(c.number)).map(c=>c.number)).toEqual(Array.from({length:34},(_,i)=>i+1));
  const opening = getSearch().passages.find(p=>p.canto===7&&p.start===1);
  expect(opening?.modern).toContain("I heard Satan’s name, but the rest of the cry was garbled.");
  expect(opening?.original).toContain("Pape Satan");
});
test("Canto X keeps cues and explanations in narrative order",()=>{
  const passages = chapters[9].items.flatMap(i=>i.type==="passage" ? [i] : []);
  const at = (line: number) => passages.find(i=>i.start===line);
  expect(at(13)?.cue).not.toContain("Farinata");
  expect(at(49)?.note).toBeFalsy();
  expect(at(61)?.modern[0]).toContain("my friend and a fellow poet");
  expect(at(67)?.note).toContain("past tense");
});
test("search and glossary reference real passages",()=>{
  const search=getSearch(), glossary=getGlossary();
  expect(search.passages.length).toBe(798);expect(glossary.length).toBe(37);
  for(const g of glossary){
    expect(search.passages.some(p=>p.canto===g.canto&&p.start===g.line)).toBe(true);
  }
  expect(cantoUrl(5,103)).toBe("/canto/05/#line-103");expect(roman(34)).toBe("XXXIV");
});

import { readingRecaps } from "../src/lib/recaps";
test("reading checkpoints are complete, contiguous, and link to valid previous passages",()=>{expect(readingRecaps.map(r=>r.next)).toEqual([7,13,19]);for(const recap of readingRecaps){expect(recap.end+1).toBe(recap.next);expect(recap.cantos.map(c=>c.n)).toEqual(Array.from({length:recap.end-recap.start+1},(_,i)=>recap.start+i));for(const c of recap.cantos){expect(chapters[c.n-1].items.some(i=>i.type==="passage"&&i.start===c.line)).toBe(true);}}});

import { countWords, readingMinutes, formatReadingTime, normalizeReadingSpeed } from "../src/lib/reading-time";
import { cantoReadingWords, rangeReadingWords, recapReadingWords } from "../src/lib/edition-reading-time";
test("reading times reflect actual word counts, mode, notes and speed",()=>{
  expect(countWords("Dante’s well-known journey — one, two.")).toBe(5);
  const words=rangeReadingWords(7,12);
  expect(words.original).toBe(6230);
  expect(words.notes).toBeGreaterThan(0);
  expect(words.modern).toBeGreaterThan(4000);
  expect(readingMinutes(words,"original",true)).toBe(Math.ceil((words.original+words.notes)/150));
  expect(readingMinutes(words,"modern",false)).toBe(Math.ceil(words.modern/150));
  expect(readingMinutes(words,"modern",true)).toBe(Math.ceil((words.modern+words.notes)/150));
  expect(readingMinutes(words,"parallel",true)).toBe(Math.ceil((words.original+words.modern+words.notes)/150));
  expect(readingMinutes(words,"modern",true,300)).toBe(Math.ceil((words.modern+words.notes)/300));
  expect(normalizeReadingSpeed(NaN)).toBe(150);
  expect(formatReadingTime(84)).toBe("1h 24m");
  for(const c of chapters){const count=cantoReadingWords(c.number);expect(count.original>0&&count.modern>0).toBe(true);}
  for(const recap of readingRecaps){const count=recapReadingWords(recap);expect(readingMinutes(count,"modern")).toBeGreaterThan(0);}
});

// Search uses the same normalized matching implementation on the worker and fallback paths.
