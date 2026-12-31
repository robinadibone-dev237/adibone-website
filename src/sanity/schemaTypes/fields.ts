import { defineField } from "sanity";
import { HeroImageInput } from "../components/HeroImageInput";

// Shared fields used by every translated document. Field names are stored in the data: never rename
// them, only their French titles and help texts.

// Tabs shown at the top of each document. "Contenu" opens first and holds what editors change most;
// the rest (photo, Google, technical settings) is one click away.
export const groups = {
  content: { name: "content", title: "Contenu", default: true },
  image: { name: "image", title: "Image" },
  seo: { name: "seo", title: "Google et partage" },
  settings: { name: "settings", title: "Réglages" },
} as const;

// Language of a document, shown as a word in lists ("Français") instead of its code.
export const languageNames: Record<string, string> = { fr: "Français", en: "English", es: "Español" };
export const languageName = (code?: string) => (code ? (languageNames[code] ?? code) : "Langue non définie");

// Filled in by @sanity/document-internationalization; hidden from editors.
export const languageField = defineField({ name: "language", type: "string", readOnly: true, hidden: true });

// Which site(s) show the document. Empty = both entities.
export const entitiesField = defineField({
  name: "entities",
  title: "Afficher sur",
  type: "array",
  group: "settings",
  of: [{ type: "string" }],
  options: {
    list: [
      { title: "Site France (adibone-ts.com)", value: "france" },
      { title: "Site Africa (africa.adibone-ts.com)", value: "africa" },
    ],
    layout: "grid",
  },
  description: "Laisser vide pour afficher le document sur les deux sites (France et Africa).",
});

export const slugField = defineField({
  name: "slug",
  title: "Adresse de la page",
  description:
    "Cliquer sur « Générer » pour la créer à partir du titre. Expertises et secteurs : garder exactement l'adresse existante, sinon le lien du menu mène à une erreur. Ne plus la modifier après publication : les liens déjà partagés ne fonctionneraient plus.",
  type: "slug",
  group: "content",
  options: { source: "title", maxLength: 96 },
  validation: (rule) => rule.required().error("Cliquez sur « Générer » pour créer l'adresse de la page."),
});

// Background photo of the page header (PageHero). Empty = expertise and industry pages keep their
// built-in photo; the other pages keep the plain light blue header.
export const heroImageField = defineField({
  name: "heroImage",
  title: "Photo du haut de page",
  type: "image",
  group: "image",
  options: { hotspot: true },
  // Preview of the header on a computer and on a phone, under the field.
  components: { input: HeroImageInput },
  description:
    "Facultatif. Image en fond du titre, affichée en couleur avec une ombre côté texte : choisir une image plutôt sombre, de style numérique, au format paysage (1920 px de large minimum). Le bouton crayon sur l'image choisit la partie gardée à l'écran. Laisser vide : les expertises et les secteurs gardent leur photo par défaut, les autres pages gardent le fond bleu clair.",
});

export const seoField = defineField({
  name: "seo",
  title: "Google et partage",
  type: "seo",
  group: "seo",
  description: "Facultatif : sans ces champs, le site utilise le titre et le résumé de la page.",
});
