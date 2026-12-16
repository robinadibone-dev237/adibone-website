import type { SectionKey } from "@/i18n/config";

// Sections that list Sanity documents; the others are single pages (About, Contact, Legal).
export const sectionTypes: Partial<Record<SectionKey, string>> = {
  expertise: "service",
  industries: "industry",
  insights: "article",
  stories: "story",
  careers: "job",
};
