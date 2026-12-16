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
  description: "Laisser vide pour afficher le document sur les deux sites (France et Africa).",
});

export const slugField = defineField({
  name: "slug",
  title: "Slug (adresse de la page)",
  description:
    "Fin de l'adresse, en minuscules et sans accents. Services et secteurs : garder exactement le slug du tableau du README, sinon le lien du menu mène à une erreur 404. Ne pas le modifier après publication : les liens déjà partagés ne fonctionneraient plus.",
  type: "slug",
  options: { source: "title", maxLength: 96 },
  validation: (rule) => rule.required(),
});

export const seoField = defineField({ name: "seo", title: "SEO", type: "seo" });
