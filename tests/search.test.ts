import { expect, test } from "bun:test";
import { prepareIndex, search } from "../src/reader/search-core.js";
import { getSearch } from "../src/lib/edition";

test("worker search retains case-insensitive multiword matching and translation scopes",()=>{
  const raw=getSearch();
  const index=prepareIndex(raw);
  for(const scope of ["all","original","modern","note"]){
    const words=["francesca","love"];
    const keys=scope==="all"?["original","modern","note"] as const:[scope] as ("original"|"modern"|"note")[];
    const expected=raw.passages.filter(p=>keys.some(k=>words.every(w=>(p[k]||"").toLowerCase().replace(/\s+/g," ").includes(w))));
    const actual=search(index,words.join(" "),scope);
    expect(actual.total).toBe(expected.length);
    expect(actual.passages.map(p=>[p.canto,p.start])).toEqual(expected.slice(0,100).map(p=>[p.canto,p.start]));
  }
  expect(search(index,"x","all").total).toBe(0);
});
