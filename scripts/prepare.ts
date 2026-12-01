import { mkdir, writeFile, copyFile } from "node:fs/promises";
import { getGlossary, getSearch } from "../src/lib/edition";
import { prepareArtwork } from "./prepare-artwork";

await Promise.all([mkdir("public/data", { recursive: true }), mkdir("public/assets", { recursive: true })]);
await Promise.all([
  writeFile("public/data/search.json", JSON.stringify(getSearch()) + "\n"),
  writeFile("public/data/glossary.json", JSON.stringify(getGlossary()) + "\n"),
  copyFile("src/reader/search-core.js", "public/assets/search-core.js"),
  copyFile("src/reader/search-worker.js", "public/assets/search-worker.js"),
  prepareArtwork(),
]);
console.log("Prepared search, glossary and responsive artwork.");
