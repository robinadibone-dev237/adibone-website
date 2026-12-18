import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { dataset, projectId } from "./env";

// Built from the project settings, not from the data client (which is server only: draft mode).
const builder = imageUrlBuilder({ projectId: projectId || "missing", dataset });

// The Sanity image pipeline serves WebP/AVIF automatically (spec §8 Performance).
export function urlFor(source: SanityImageSource) {
  return builder.image(source).auto("format").fit("max");
}
