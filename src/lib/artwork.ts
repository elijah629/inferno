import { readFileSync } from "node:fs";
import { join } from "node:path";

type Variant = { src: string; width: number; bytes: number };
type ArtworkMetadata = { width: number; height: number; bytes: number; variants: Variant[] };
let metadata: Record<string, ArtworkMetadata> | undefined;

export function getArtwork(src: string): ArtworkMetadata {
  metadata ??= JSON.parse(readFileSync(join(process.cwd(), "src/generated/artwork.json"), "utf8")) as Record<string, ArtworkMetadata>;
  const image = metadata[src];
  if (!image) throw new Error("Artwork not found: " + src);
  return image;
}
