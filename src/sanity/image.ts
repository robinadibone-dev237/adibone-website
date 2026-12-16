import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { client } from "./client";

const builder = imageUrlBuilder(client);

// The Sanity image pipeline serves WebP/AVIF automatically (spec §8 Performance).
export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto("format").fit("max");
}
