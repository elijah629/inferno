import type { ComponentProps } from "react";
import { getArtwork } from "@/lib/artwork";

type Props = Omit<ComponentProps<"img">, "src" | "srcSet" | "width" | "height" | "sizes"> & { src: string; sizes: string };

/** Static-export equivalent of an image loader: the CDN serves prebuilt, responsive WebP assets. */
export function ArtworkImage({ src, sizes, ...props }: Props) {
  const image = getArtwork(src);
  return <img {...props} src={src} width={image.width} height={image.height}
    srcSet={image.variants.map(v => v.src + " " + v.width + "w").join(", ")} sizes={sizes} />;
}
