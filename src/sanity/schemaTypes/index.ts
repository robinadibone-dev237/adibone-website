import { article, author, entitySettings, homePage, industry, job, page, service, story } from "./documents";
import { keyFigure, richText, seo } from "./objects";

export const schemaTypes = [
  // objects
  seo,
  richText,
  keyFigure,
  // documents
  homePage,
  page,
  service,
  industry,
  story,
  article,
  author,
  job,
  entitySettings,
];

// Types with one document per language (EN / FR / ES).
export const translatedTypes = ["homePage", "page", "service", "industry", "story", "article", "job"];
