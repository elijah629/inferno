import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { getChapters, getGlossary, getSearch, manifest, cantoUrl, roman } from "../src/lib/edition";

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
        expect(i.modern.length).toBe(i.original.length);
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
  expect(count).toBe(798);expect(notes).toBe(128);expect(art).toBe(87);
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
  expect(words).toEqual({original:6230,modern:5909,notes:394});
  expect(readingMinutes(words,"modern",true)).toBe(43);
  expect(readingMinutes(words,"original",true)).toBe(45);
  expect(readingMinutes(words,"parallel",true)).toBe(84);
  expect(readingMinutes(words,"modern",false)).toBe(40);
  expect(readingMinutes(words,"modern",true,300)).toBe(22);
  expect(normalizeReadingSpeed(NaN)).toBe(150);
  expect(formatReadingTime(84)).toBe("1h 24m");
  for(const c of chapters){const count=cantoReadingWords(c.number);expect(count.original>0&&count.modern>0).toBe(true);}
  for(const recap of readingRecaps){const count=recapReadingWords(recap);expect(readingMinutes(count,"modern")).toBeGreaterThan(0);}
});

// Search uses the same normalized matching implementation on the worker and fallback paths.
