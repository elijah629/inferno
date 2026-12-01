import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";

const root = "out";
async function walk(dir:string):Promise<string[]> {
  const entries=await readdir(dir,{withFileTypes:true});
  return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name)):join(dir,e.name)))).flat();
}
const files=(await walk(root)).filter(p=>!p.endsWith("/sw.js")&&!p.endsWith("/offline-files.json")&&!p.endsWith(".map")&&!p.endsWith(".txt")&&!p.endsWith(".rsc")).sort();
const hash=createHash("sha256");
for(const file of files)hash.update(relative(root,file)).update(await readFile(file));
const version=hash.digest("hex").slice(0,16);
const paths=files.filter(p=>!p.endsWith("/404.html")&&!p.includes("/_not-found/")).map(p=>"/"+relative(root,p).replace(/index\.html$/,""));
const worker=(await readFile("src/reader/sw.js","utf8")).replace("__VERSION__",version);
await Promise.all([
  writeFile(join(root,"offline-files.json"),JSON.stringify({version,files:paths})+"\n"),
  writeFile(join(root,"sw.js"),worker),
]);
console.log("Offline edition:",version,paths.length,"resources");
