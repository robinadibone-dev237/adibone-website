import { defineField } from "sanity";

// Shared fields used by every translated document.

// Filled in by @sanity/document-internationalization; hidden from editors.
export const languageField = defineField({ name: "language", type: "string", readOnly: true, hidden: true });

// Which site(s) show the document. Empty = both entities.
export const entitiesField = defineField({
  name: "entities",
  title: "Displayed on",
  type: "array",
  of: [{ type: "string" }],
  options: {
    list: [
      { title: "France (adibone-ts.com)", value: "france" },
      { title: "Africa (africa.adibone-ts.com)", value: "africa" },
    ],
    layout: "grid",
  },
  description: "Leave empty to show on both sites.",
});

export const slugField = defineField({
  name: "slug",
  type: "slug",
  options: { source: "title", maxLength: 96 },
  validation: (rule) => rule.required(),
});

export const seoField = defineField({ name: "seo", title: "SEO", type: "seo" });
