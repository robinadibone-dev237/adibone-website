import { defineLocations, type PresentationPluginOptions } from "sanity/presentation";
import { sitePath } from "./siteUrl";

// "Aperçu" tool of the Studio: the site with drafts, side by side with the editor.
// Each document lists the page that shows it, so the editor can open it from the document.
const typesWithPage = ["homePage", "page", "service", "industry", "story", "article", "job"] as const;

const locations = Object.fromEntries(
  typesWithPage.map((type) => [
    type,
    defineLocations({
      select: { title: "title", language: "language", slug: "slug", pageKey: "pageKey" },
      resolve: (doc) => {
        const href = doc && sitePath({ _type: type, language: doc.language, slug: doc.slug, pageKey: doc.pageKey });
        return href ? { locations: [{ title: doc?.title || href, href }] } : null;
      },
    }),
  ]),
);

export const presentationOptions: PresentationPluginOptions = {
  title: "Aperçu",
  previewUrl: { initial: "/fr", previewMode: { enable: "/api/draft-mode/enable" } },
  resolve: { locations },
};
