import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const input = "public/assets/art";
const output = "public/assets/responsive/v1";
const widths = [320, 640, 960, 1280];
type Variant = { src: string; width: number; bytes: number };
type ArtworkMetadata = { width: number; height: number; bytes: number; variants: Variant[] };

export async function prepareArtwork() {
  await mkdir(output, { recursive: true });
  await mkdir("src/generated", { recursive: true });
  const files = (await readdir(input)).filter(name => name.endsWith(".webp")).sort();
  const entries: [string, ArtworkMetadata][] = [];
  // Limit simultaneous decodes to keep build memory predictable.
  for (let i = 0; i < files.length; i += 4) {
    const batch = await Promise.all(files.slice(i, i + 4).map(async name => {
      const source = join(input, name);
      const { width, height } = await sharp(source).metadata();
      if (!width || !height) throw new Error("Missing dimensions: " + name);
      const { size: bytes } = await stat(source);
      const variants: Variant[] = [];
      for (const target of widths.filter(w => w < width)) {
        const file = name.replace(/\.webp$/, "-" + target + ".webp");
        const destination = join(output, file);
        let size = 0;
        try { size = (await stat(destination)).size; }
        catch {
          const info = await sharp(source).resize({ width: target, withoutEnlargement: true }).webp({ quality: 79, effort: 4 }).toFile(destination);
          size = info.size;
        }
        if (size < bytes) variants.push({ src: "/assets/responsive/v1/" + file, width: target, bytes: size });
      }
      variants.push({ src: "/assets/art/" + name, width, bytes });
      return ["/assets/art/" + name, { width, height, bytes, variants }] as [string, ArtworkMetadata];
    }));
    entries.push(...batch);
  }
  await writeFile("src/generated/artwork.json", JSON.stringify(Object.fromEntries(entries)) + "\n");
  const originals = entries.reduce((sum, [, art]) => sum + art.bytes, 0);
  const thumbnails = entries.reduce((sum, [, art]) => sum + (art.variants.find(v => v.width >= 640) ?? art.variants.at(-1)!).bytes, 0);
  console.log("Artwork: " + files.length + " originals; " + entries.reduce((sum, [, art]) => sum + art.variants.length - 1, 0) + " responsive variants. Original bytes " + originals + "; estimated 640px selection bytes " + thumbnails);
}
