import groq from "groq";

// Every query filters by language (document-level i18n) and by entity.
const forSite = `language == $locale && (!defined(entities) || $entity in entities)`;

// Card photo: crop, hotspot and a tiny blurred preview, so the card image is framed like in the Studio.
const cardImage = (field: string) => `"image": ${field}{ asset, crop, hotspot, alt, "lqip": asset->metadata.lqip }`;

// Blog and client story cards (lists, home page, related stories): same fields everywhere.
const storyCard = `_id, _type, title, "slug": slug.current, clientName, anonymised, anonymousLabel, country, ${cardImage("heroImage")},
  "services": services[]->{ title, "slug": slug.current }`;
const articleCard = `_id, _type, title, "slug": slug.current, excerpt, publishedAt, category, author->{ name },
  ${cardImage("coalesce(mainImage, heroImage)")}`;
const linkCard = `title, "slug": slug.current, summary`;
// Header photo with its hotspot and a tiny blurred preview shown while it loads.
const heroImage = `heroImage{ asset, hotspot, "lqip": asset->metadata.lqip }`;

// Slugs of the same document in the other languages (for the language switcher and hreflang).
const translations = `"translations": *[_type == "translation.metadata" && references(^._id)][0].translations[].value->{ language, "slug": slug.current }`;

export const homeQuery = groq`*[_type == "homePage" && ${forSite}][0]{
  _id, _type, heroTitle, heroText, keyFigures,
  "services": *[_type == "service" && ${forSite}] | order(order asc){ ${linkCard} },
  "stories": *[_type == "story" && ${forSite}] | order(_createdAt desc)[0...3]{ ${storyCard} },
  "articles": *[_type == "article" && ${forSite}] | order(publishedAt desc)[0...4]{ ${articleCard} }
}`;

export const listQuery = groq`*[_type == $type && ${forSite}] | order(coalesce(order, 999) asc, _createdAt desc){
  title, "slug": slug.current, summary, excerpt
}`;

// Listing pages with filters (spec §5: stories by service, industry and country; blog by category).
export const storiesListQuery = groq`*[_type == "story" && ${forSite}] | order(_createdAt desc){
  ${storyCard},
  "industries": industries[]->{ title, "slug": slug.current }
}`;

export const articlesListQuery = groq`*[_type == "article" && ${forSite}] | order(publishedAt desc){ ${articleCard} }`;

export const jobsListQuery = groq`*[_type == "job" && ${forSite} && open != false] | order(_createdAt desc){
  title, "slug": slug.current, location, contract, entities
}`;

// Key figures are typed in the home page document and shown on the About page.
export const keyFiguresQuery = groq`*[_type == "homePage" && ${forSite}][0].keyFigures[]{ value, label }`;

// About, Contact, Careers intro and legal pages, by key.
export const pageQuery = groq`*[_type == "page" && pageKey == $key && ${forSite}][0]{
  _id, _type, title, intro, body, history, leaders, partners, _updatedAt, seo, ${heroImage}
}`;

const bySlug = (type: string) => `*[_type == "${type}" && slug.current == $slug && ${forSite}][0]`;

// One query per detail template (spec §5 "Content per page").
export const detailQueries = {
  service: groq`${bySlug("service")}{
    _id, _type, title, summary, challenges, offer, method, technologies, seo, ${heroImage}, ${translations},
    "stories": *[_type == "story" && references(^._id) && ${forSite}][0...3]{ ${storyCard} }
  }`,
  industry: groq`${bySlug("industry")}{
    _id, _type, title, summary, challenges, seo, ${heroImage}, ${translations},
    "services": services[]->{ ${linkCard} },
    "stories": *[_type == "story" && references(^._id) && ${forSite}][0...3]{ ${storyCard} }
  }`,
  story: groq`${bySlug("story")}{
    ${storyCard}, logo, context, solution, result, seo, ${heroImage}, ${translations},
    "industries": industries[]->{ title, "slug": slug.current }
  }`,
  article: groq`${bySlug("article")}{
    _id, _type, _updatedAt, title, excerpt, publishedAt, category, mainImage, body, seo, ${heroImage}, ${translations},
    "plainText": pt::text(body),
    author->{ name, role, photo, linkedin },
    "related": *[_type == "article" && category == ^.category && _id != ^._id && ${forSite}]
      | order(publishedAt desc)[0...3]{ title, "slug": slug.current, excerpt }
  }`,
  job: groq`${bySlug("job")}{ _id, _type, _createdAt, title, location, contract, open, description, "plainText": pt::text(description), entities, seo, ${heroImage}, ${translations} }`,
} as const;

export type DetailType = keyof typeof detailQueries;

export const settingsQuery = groq`*[_type == "entitySettings" && entity == $entity][0]`;

// Sitemap: every published page with a slug, in every language, for this entity.
export const sitemapQuery = groq`*[_type in ["service", "industry", "story", "article", "job"] && defined(slug.current)
  && (!defined(entities) || $entity in entities) && !(_type == "job" && open == false)]{
  _type, language, "slug": slug.current, _updatedAt
}`;
