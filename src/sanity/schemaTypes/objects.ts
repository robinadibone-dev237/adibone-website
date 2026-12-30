import { defineArrayMember, defineField, defineType } from "sanity";
import { CharCounterInput } from "../components/CharCounterInput";

export const seo = defineType({
  name: "seo",
  title: "Google et partage",
  type: "object",
  options: { collapsible: true, collapsed: false },
  // A gentle reminder only (never blocks publishing): without any picture, a shared link shows the
  // Adibone logo card. The site takes this image, else the header photo, else the article image.
  validation: (r) =>
    r
      .custom((value: { image?: { asset?: unknown } } | undefined, context) => {
        const doc = context.document as { heroImage?: { asset?: unknown }; mainImage?: { asset?: unknown } } | undefined;
        if (value?.image?.asset || doc?.heroImage?.asset || doc?.mainImage?.asset) return true;
        return "Aucune image pour le partage : un lien envoyé sur WhatsApp ou LinkedIn montrera le logo Adibone. Ajoutez une image de partage ou une photo du haut de page.";
      })
      .warning(),
  fields: [
    defineField({
      name: "title",
      title: "Titre dans Google",
      type: "string",
      description: "60 caractères maximum.",
      options: { maxLength: 60 } as object,
      components: { input: CharCounterInput },
      validation: (r) => r.max(60).warning("Google coupe les titres au-delà de 60 caractères."),
    }),
    defineField({
      name: "description",
      title: "Description dans Google",
      type: "text",
      rows: 3,
      description: "Une ou deux phrases, 160 caractères maximum.",
      options: { maxLength: 160 } as object,
      components: { input: CharCounterInput },
      validation: (r) => r.max(160).warning("Google coupe les descriptions au-delà de 160 caractères."),
    }),
    defineField({
      name: "image",
      title: "Image de partage",
      type: "image",
      description: "Image montrée quand le lien est partagé (WhatsApp, LinkedIn). Format paysage, 1200 x 630 px idéalement.",
    }),
  ],
});

export const richText = defineType({
  name: "richText",
  title: "Texte",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Paragraphe", value: "normal" },
        { title: "Titre de section", value: "h2" },
        { title: "Sous-titre", value: "h3" },
        { title: "Citation", value: "blockquote" },
      ],
      lists: [
        { title: "Liste à puces", value: "bullet" },
        { title: "Liste numérotée", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Gras", value: "strong" },
          { title: "Italique", value: "em" },
        ],
      },
    }),
    defineArrayMember({
      type: "image",
      title: "Image",
      fields: [
        defineField({
          name: "alt",
          title: "Description de l'image",
          type: "string",
          description: "Ce que montre l'image, en une phrase (lu par les malvoyants et par Google).",
          validation: (r) => r.required().error("Décrivez l'image en une phrase."),
        }),
      ],
    }),
  ],
});

export const keyFigure = defineType({
  name: "keyFigure",
  title: "Chiffre clé",
  type: "object",
  fields: [
    defineField({ name: "value", title: "Chiffre", type: "string", description: "Ex. : 2019, 40+, 3", validation: (r) => r.required() }),
    defineField({
      name: "label",
      title: "Légende",
      type: "string",
      description: "Ex. : année de création",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "source",
      title: "Comment le vérifier (interne)",
      type: "string",
      description: "Note pour l'équipe, jamais affichée sur le site : d'où vient ce chiffre.",
    }),
  ],
  preview: { select: { title: "value", subtitle: "label" } },
});
