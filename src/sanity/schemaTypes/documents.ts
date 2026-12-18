import { defineField, defineType } from "sanity";
import { entitiesField, heroImageField, languageField, seoField, slugField } from "./fields";

// Content model from spec §5. Each translated type is one document per language,
// linked by @sanity/document-internationalization.

export const homePage = defineType({
  name: "homePage",
  title: "Home page",
  type: "document",
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "heroTitle", type: "string", validation: (r) => r.required() }),
    defineField({ name: "heroText", type: "text", rows: 3 }),
    defineField({ name: "keyFigures", type: "array", of: [{ type: "keyFigure" }], validation: (r) => r.max(4) }),
    seoField,
  ],
  preview: { select: { title: "heroTitle", subtitle: "language" } },
});

export const page = defineType({
  name: "page",
  title: "Page (About, Contact, Legal, Careers intro…)",
  type: "document",
  fields: [
    languageField,
    entitiesField,
    defineField({
      name: "pageKey",
      type: "string",
      description: "Which page of the site this document fills. For the legal notice, create one per entity (field 'Displayed on').",
      options: {
        list: [
          { title: "About", value: "about" },
          { title: "Contact", value: "contact" },
          { title: "Careers (introduction)", value: "careers" },
          { title: "Legal notice", value: "legal" },
          { title: "Privacy policy", value: "privacy" },
          { title: "Cookies", value: "cookies" },
          { title: "Accessibility", value: "accessibility" },
          { title: "Adibone Africa (subsidiary page)", value: "africa" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "intro", type: "text", rows: 3 }),
    heroImageField,
    defineField({
      name: "body",
      type: "richText",
      description: "Legal notice: leave empty to show the text generated from 'Entity settings'.",
    }),
    // About page only (anchors #history, #leadership, #partners from the menu).
    defineField({ name: "history", type: "richText", hidden: ({ document }) => document?.pageKey !== "about" }),
    defineField({
      name: "leaders",
      title: "Leadership",
      type: "array",
      hidden: ({ document }) => document?.pageKey !== "about",
      of: [
        {
          type: "object",
          name: "leader",
          fields: [
            defineField({ name: "name", type: "string", validation: (r) => r.required() }),
            defineField({ name: "role", type: "string" }),
            defineField({ name: "bio", type: "text", rows: 3 }),
            defineField({ name: "photo", type: "image", options: { hotspot: true } }),
            defineField({ name: "linkedin", type: "url" }),
          ],
          preview: { select: { title: "name", subtitle: "role", media: "photo" } },
        },
      ],
    }),
    defineField({
      name: "partners",
      type: "array",
      hidden: ({ document }) => document?.pageKey !== "about",
      of: [
        {
          type: "object",
          name: "partner",
          fields: [
            defineField({ name: "name", type: "string", validation: (r) => r.required() }),
            defineField({ name: "description", type: "string" }),
            defineField({ name: "logo", type: "image" }),
            defineField({ name: "url", type: "url" }),
          ],
          preview: { select: { title: "name", media: "logo" } },
        },
      ],
    }),
    seoField,
  ],
  preview: { select: { title: "title", subtitle: "pageKey" } },
});

export const service = defineType({
  name: "service",
  title: "Service line",
  type: "document",
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField,
    defineField({ name: "order", type: "number", description: "Position in menus (1 to 6)." }),
    defineField({ name: "summary", type: "text", rows: 2 }),
    heroImageField,
    defineField({ name: "challenges", title: "Client challenges", type: "richText" }),
    defineField({ name: "offer", type: "richText" }),
    defineField({ name: "method", type: "richText" }),
    defineField({ name: "technologies", type: "array", of: [{ type: "string" }], options: { layout: "tags" } }),
    seoField,
  ],
  orderings: [{ title: "Menu order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "language" } },
});

export const industry = defineType({
  name: "industry",
  title: "Industry",
  type: "document",
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField,
    defineField({ name: "order", type: "number" }),
    defineField({ name: "summary", type: "text", rows: 2 }),
    heroImageField,
    defineField({ name: "challenges", type: "richText" }),
    defineField({ name: "services", title: "Related services", type: "array", of: [{ type: "reference", to: [{ type: "service" }] }] }),
    seoField,
  ],
  preview: { select: { title: "title", subtitle: "language" } },
});

export const story = defineType({
  name: "story",
  title: "Client story",
  type: "document",
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField,
    heroImageField,
    defineField({ name: "clientName", type: "string" }),
    defineField({
      name: "clientApproval",
      title: "Written approval received",
      type: "boolean",
      initialValue: false,
      description: "Required to show the client's name and logo (spec §5).",
    }),
    defineField({
      name: "anonymised",
      title: "Publish anonymously",
      type: "boolean",
      initialValue: true,
      validation: (r) =>
        r.custom((anonymised, ctx) =>
          !anonymised && !(ctx.document as { clientApproval?: boolean })?.clientApproval
            ? "A named story needs the client's written approval."
            : true,
        ),
    }),
    defineField({
      name: "anonymousLabel",
      type: "string",
      description: "e.g. 'A diplomatic mission in Paris'",
      hidden: ({ document }) => !document?.anonymised,
    }),
    defineField({ name: "logo", type: "image", hidden: ({ document }) => !!document?.anonymised }),
    defineField({ name: "country", type: "string" }),
    defineField({ name: "services", type: "array", of: [{ type: "reference", to: [{ type: "service" }] }] }),
    defineField({ name: "industries", type: "array", of: [{ type: "reference", to: [{ type: "industry" }] }] }),
    defineField({ name: "context", type: "richText" }),
    defineField({ name: "solution", type: "richText" }),
    defineField({ name: "result", type: "richText" }),
    seoField,
  ],
  preview: { select: { title: "title", subtitle: "language" } },
});

export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "photo", type: "image" }),
    defineField({ name: "linkedin", type: "url" }),
  ],
});

export const article = defineType({
  name: "article",
  title: "Article",
  type: "document",
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField,
    defineField({ name: "author", type: "reference", to: [{ type: "author" }] }),
    defineField({
      name: "category",
      type: "string",
      options: { list: ["ai-banking", "compliance", "digital-africa", "company-news"] },
    }),
    defineField({ name: "publishedAt", type: "datetime", validation: (r) => r.required() }),
    defineField({ name: "excerpt", type: "text", rows: 3 }),
    heroImageField,
    defineField({
      name: "mainImage",
      type: "image",
      fields: [defineField({ name: "alt", title: "Alternative text", type: "string" })],
    }),
    defineField({ name: "body", type: "richText" }),
    seoField,
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "language", media: "mainImage" } },
});

export const job = defineType({
  name: "job",
  title: "Job offer",
  type: "document",
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField,
    defineField({ name: "location", type: "string" }),
    defineField({ name: "contract", type: "string", options: { list: ["CDI", "CDD", "Freelance", "Internship"] } }),
    defineField({ name: "open", type: "boolean", initialValue: true }),
    heroImageField,
    defineField({ name: "description", type: "richText" }),
    seoField,
  ],
  preview: { select: { title: "title", subtitle: "location" } },
});

// One document per entity, not translated: contact details and legal identifiers.
export const entitySettings = defineType({
  name: "entitySettings",
  title: "Entity settings",
  type: "document",
  fields: [
    defineField({ name: "entity", type: "string", options: { list: ["france", "africa"] }, validation: (r) => r.required() }),
    defineField({ name: "legalName", type: "string" }),
    // Legal notice (LCEN art. 6 in France): shown on the legal notice page of this entity.
    defineField({ name: "legalForm", type: "string", description: "e.g. SAS, SARL" }),
    defineField({ name: "shareCapital", type: "string", description: "e.g. 10 000 €" }),
    defineField({
      name: "registration",
      type: "string",
      description: "France: RCS + SIREN, e.g. 'RCS Nanterre 123 456 789'. Cameroon: RCCM + NIU.",
    }),
    defineField({ name: "vatNumber", type: "string" }),
    defineField({ name: "publicationDirector", type: "string" }),
    defineField({ name: "address", type: "text", rows: 3, description: "One line per row." }),
    defineField({
      name: "location",
      title: "Position sur la carte",
      type: "geopoint",
      description:
        "Latitude et longitude du bureau, pour la carte de la page Contact (clic droit sur openstreetmap.org > Afficher l'adresse).",
    }),
    defineField({ name: "phones", type: "array", of: [{ type: "string" }] }),
    defineField({ name: "email", type: "string", description: "Receives quote requests." }),
    defineField({ name: "whatsapp", type: "string", description: "International format, e.g. +2376…" }),
    defineField({ name: "openingHours", type: "string" }),
    defineField({ name: "currency", type: "string", options: { list: ["EUR", "XAF"] } }),
    defineField({ name: "paymentMethods", type: "array", of: [{ type: "string" }], options: { layout: "tags" } }),
    defineField({ name: "linkedin", type: "url" }),
  ],
  preview: { select: { title: "legalName", subtitle: "entity" } },
});
