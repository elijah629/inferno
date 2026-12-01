import { readFile, access } from "node:fs/promises";
import { manifest, cantoUrl } from "../src/lib/edition";
import { join } from "node:path";
const out="out";
const paths=["/",...manifest.chapters.map(c=>cantoUrl(c.number)),"/map/","/glossary/","/gallery/","/study/","/guide/","/offline/"];
for(const path of paths){
  const html=await readFile(join(out,path,"index.html"),"utf8");
  if(!html.includes('id="main"')||!html.includes('id="search-dialog"'))throw Error("Incomplete reader shell: "+path);
  if(path.startsWith("/canto/")&&!html.includes('data-reader-canto='))throw Error("Missing canto: "+path);
}
const offline=JSON.parse(await readFile("out/offline-files.json","utf8")) as {version:string;files:string[]};
for(const path of paths)if(!offline.files.includes(path))throw Error("Offline list missing "+path);
if(!offline.files.some(p=>p.startsWith("/_next/static/")&&p.endsWith(".js")))throw Error("Offline list missing Next.js chunks");
for(const path of offline.files)await access(join(out,path.endsWith("/")?path+"index.html":path));
console.log("Verified",paths.length,"static pages and",offline.files.length,"offline resources.");

for(const [start,end,next] of [[1,6,7],[7,12,13],[13,18,19]]){const html=await readFile(join(out,cantoUrl(next),"index.html"),"utf8");if(!html.includes('id="recap-'+start+'-'+end+'"'))throw Error("Missing reading recap before canto "+next);}
const study=await readFile(join(out,"study","index.html"),"utf8");if(!study.includes('id="reading-review"'))throw Error("Missing cumulative reading review");
