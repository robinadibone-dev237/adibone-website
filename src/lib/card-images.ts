import type { StaticImageData } from "next/image";
import { serviceHeroes } from "@/assets/hero/services";
import type { PostCardData } from "@/components/PostCard";
import type { Locale } from "@/i18n/config";
import { serviceLines, type ServiceIcon } from "@/lib/navigation";
import { urlFor } from "@/sanity/image";

// Card photo from Sanity (crop and hotspot kept, see cardImage in queries.ts), or a built-in photo on
// the same subject so that no card is left without an image.
export type SanityCardImage = { asset?: { _ref: string } | null; lqip?: string | null } | null | undefined;

function photo(image: SanityCardImage, fallback: StaticImageData): PostCardData["image"] {
  if (image?.asset) {
    return { src: urlFor(image).width(960).height(600).fit("crop").url(), blur: image.lqip ?? undefined };
  }
  return { src: fallback.src, blur: fallback.blurDataURL };
}

// Blog: without its own photo, an article takes the expertise photo closest to its category.
const categoryPhoto: Record<string, ServiceIcon> = {
  "ai-banking": "ai",
  compliance: "compass",
  "digital-africa": "payments",
  "company-news": "cloud",
};
export function articlePhoto(image: SanityCardImage, category?: string) {
  return photo(image, articleCategoryPhoto(category));
}

// The same built-in photo, used at the top of the article page when Sanity has none.
export function articleCategoryPhoto(category?: string): StaticImageData {
  return serviceHeroes[categoryPhoto[category ?? ""] ?? "cloud"];
}

// Client story: without its own photo, it takes the photo of its first expertise.
export function storyPhoto(image: SanityCardImage, locale: Locale, firstService?: string | null) {
  const icon = serviceLines.find((s) => s[locale].slug === firstService)?.icon ?? "code";
  return photo(image, serviceHeroes[icon]);
}
