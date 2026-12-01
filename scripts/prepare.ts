import { mkdir, copyFile, writeFile } from "node:fs/promises";
import { getGlossary, getSearch } from "../src/lib/edition";
await mkdir("public/data",{recursive:true});
await mkdir("public/assets",{recursive:true});
await Promise.all([
  writeFile("public/data/search.json",JSON.stringify(getSearch())+"\n"),
  writeFile("public/data/glossary.json",JSON.stringify(getGlossary())+"\n"),
  copyFile("src/reader/enhance.js","public/assets/reader.js"),
]);
console.log("Prepared the search index, glossary, and reader enhancements.");
