import { mkdir, writeFile, copyFile } from "node:fs/promises";
import { getGlossary, getSearch } from "../src/lib/edition";
import { prepareArtwork } from "./prepare-artwork";

await Promise.all([mkdir("public/data", { recursive: true }), mkdir("public/assets", { recursive: true }), mkdir("src/generated/fonts", { recursive: true })]);
await Promise.all([
  writeFile("public/data/search.json", JSON.stringify(getSearch()) + "\n"),
  writeFile("public/data/glossary.json", JSON.stringify(getGlossary()) + "\n"),
  copyFile("src/reader/search-core.js", "public/assets/search-core.js"),
  copyFile("src/reader/search-worker.js", "public/assets/search-worker.js"),
  copyFile("node_modules/@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-normal.woff2", "src/generated/fonts/garamond.woff2"),
  copyFile("node_modules/@fontsource-variable/eb-garamond/files/eb-garamond-latin-wght-italic.woff2", "src/generated/fonts/garamond-italic.woff2"),
  prepareArtwork(),
]);
console.log("Prepared search, glossary and responsive artwork.");
