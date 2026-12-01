import { readFile, stat, readdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { manifest, cantoUrl } from "../src/lib/edition";
type Art = {width:number;height:number;bytes:number;variants:{src:string;width:number;bytes:number}[]};
const artwork=JSON.parse(await readFile("src/generated/artwork.json","utf8")) as Record<string,Art>;
let originals=0, selected=0, variants=0;
for(const [src,art] of Object.entries(artwork)){
  originals+=art.bytes;
  const chosen=art.variants.find(v=>v.width>=640)??art.variants.at(-1)!;
  selected+=chosen.bytes;
  for(const v of art.variants){
    const actual=await stat(join("out",v.src));
    if(actual.size!==v.bytes)throw Error("Image metadata mismatch: "+v.src);
    if(v.src!==src)variants++;
  }
}
if(variants===0||selected>=originals)throw Error("Responsive image optimization did not reduce payload");
const routes=["/",...manifest.chapters.map(c=>cantoUrl(c.number)),"/map/","/glossary/","/gallery/","/study/","/guide/"];
let maxCanto=0;
const report=[];
for(const route of routes){
  const html=await readFile(join("out",route,"index.html"));
  const bytes=gzipSync(html).length;
  report.push({route,gzipBytes:bytes});
  if(route.startsWith("/canto/"))maxCanto=Math.max(maxCanto,bytes);
}
const index=await stat("out/data/search.json");
await stat("out/assets/search-worker.js");
await stat("out/assets/search-core.js");
if(maxCanto>150_000)throw Error("Compressed canto HTML exceeds 150 KB budget");
const media=await readdir("out/_next/static/media");
console.log(JSON.stringify({artwork:{originals,estimated640pxBytes:selected,variants},largestCantoGzipBytes:maxCanto,searchIndexBytes:index.size,fontAssets:media.filter(n=>n.endsWith(".woff2")).length,routes:report},null,2));
