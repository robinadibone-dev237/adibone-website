import { BookIcon, CaseIcon, CogIcon, DocumentIcon, HomeIcon, PresentationIcon, StarIcon, UserIcon, UsersIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { entitiesField, groups, heroImageField, languageField, languageName, seoField, slugField } from "./fields";

// Content model from spec §5. Each translated type is one document per language,
// linked by @sanity/document-internationalization.
// Editor-facing texts are in French (the team writes in French first). Field `name`s are stored in the
// data and read by the site: change titles and descriptions freely, never the names.

const allGroups = [groups.content, groups.image, groups.seo, groups.settings];

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "Sans date";

export const homePage = defineType({
  name: "homePage",
  title: "Page d'accueil",
  type: "document",
  icon: HomeIcon,
  groups: [groups.content, groups.seo, groups.settings],
  fields: [
    languageField,
    entitiesField,
    defineField({
      name: "heroTitle",
      title: "Grand titre",
      type: "string",
      group: "content",
      description: "La phrase en très gros sur la première image du site.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "heroText",
      title: "Texte sous le titre",
      type: "text",
      rows: 3,
      group: "content",
      description: "Deux lignes maximum.",
    }),
    defineField({
      name: "keyFigures",
      title: "Chiffres clés",
      type: "array",
      group: "content",
      of: [{ type: "keyFigure" }],
      description:
        "Affichés sur la page À propos, à côté de « Notre histoire ». 4 chiffres maximum, tous vérifiables (cahier des charges). Laisser vide pour garder les chiffres d'origine.",
      validation: (r) => r.max(4).error("4 chiffres clés maximum."),
    }),
    seoField,
  ],
  preview: {
    select: { title: "heroTitle", language: "language" },
    prepare: ({ title, language }) => ({ title: title || "Page d'accueil", subtitle: languageName(language) }),
  },
});

const pageKeyTitles: Record<string, string> = {
  about: "À propos",
  contact: "Contact",
  careers: "Carrières (introduction)",
  legal: "Mentions légales",
  privacy: "Politique de confidentialité",
  cookies: "Cookies",
  accessibility: "Accessibilité",
  africa: "Adibone Africa (filiale)",
};

export const page = defineType({
  name: "page",
  title: "Page du site",
  type: "document",
  icon: DocumentIcon,
  groups: allGroups,
  fields: [
    languageField,
    entitiesField,
    defineField({
      name: "pageKey",
      title: "Quelle page",
      type: "string",
      group: "content",
      description: "La page du site que ce document remplit. Mentions légales : une par site (champ « Afficher sur » dans Réglages).",
      options: { list: Object.entries(pageKeyTitles).map(([value, title]) => ({ title, value })) },
      validation: (r) => r.required(),
    }),
    defineField({ name: "title", title: "Titre", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({ name: "intro", title: "Texte d'introduction", type: "text", rows: 3, group: "content" }),
    heroImageField,
    defineField({
      name: "body",
      title: "Texte de la page",
      type: "richText",
      group: "content",
      description: "Mentions légales : laisser vide pour afficher le texte généré à partir des Réglages France / Africa.",
    }),
    // About page only (anchors #history, #leadership, #partners from the menu).
    defineField({
      name: "history",
      title: "Notre histoire",
      type: "richText",
      group: "content",
      hidden: ({ document }) => document?.pageKey !== "about",
    }),
    defineField({
      name: "leaders",
      title: "Direction",
      type: "array",
      group: "content",
      hidden: ({ document }) => document?.pageKey !== "about",
      of: [
        {
          type: "object",
          name: "leader",
          title: "Personne",
          fields: [
            defineField({ name: "name", title: "Nom", type: "string", validation: (r) => r.required() }),
            defineField({ name: "role", title: "Fonction", type: "string" }),
            defineField({ name: "bio", title: "Présentation", type: "text", rows: 3 }),
            defineField({ name: "photo", title: "Photo", type: "image", options: { hotspot: true } }),
            defineField({ name: "linkedin", title: "Profil LinkedIn (lien)", type: "url" }),
          ],
          preview: { select: { title: "name", subtitle: "role", media: "photo" } },
        },
      ],
    }),
    defineField({
      name: "partners",
      title: "Partenaires",
      type: "array",
      group: "content",
      hidden: ({ document }) => document?.pageKey !== "about",
      of: [
        {
          type: "object",
          name: "partner",
          title: "Partenaire",
          fields: [
            defineField({ name: "name", title: "Nom", type: "string", validation: (r) => r.required() }),
            defineField({ name: "description", title: "En une phrase", type: "string" }),
            defineField({ name: "logo", title: "Logo", type: "image" }),
            defineField({ name: "url", title: "Site internet (lien)", type: "url" }),
          ],
          preview: { select: { title: "name", media: "logo" } },
        },
      ],
    }),
    seoField,
  ],
  preview: {
    select: { title: "title", pageKey: "pageKey", language: "language" },
    prepare: ({ title, pageKey, language }) => ({
      title: title || pageKeyTitles[pageKey] || "Page sans titre",
      subtitle: [pageKeyTitles[pageKey], languageName(language)].filter(Boolean).join(" · "),
    }),
  },
});

export const service = defineType({
  name: "service",
  title: "Expertise",
  type: "document",
  icon: PresentationIcon,
  groups: allGroups,
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", title: "Nom de l'expertise", type: "string", group: "content", validation: (r) => r.required() }),
    slugField,
    defineField({
      name: "order",
      title: "Position dans le menu",
      type: "number",
      group: "settings",
      description: "De 1 à 6.",
    }),
    defineField({
      name: "summary",
      title: "Résumé",
      type: "text",
      rows: 2,
      group: "content",
      description: "Une phrase, montrée sur les cartes et dans le menu.",
    }),
    heroImageField,
    defineField({ name: "challenges", title: "Les enjeux du client", type: "richText", group: "content" }),
    defineField({ name: "offer", title: "Notre offre", type: "richText", group: "content" }),
    defineField({ name: "method", title: "Notre méthode", type: "richText", group: "content" }),
    defineField({
      name: "technologies",
      title: "Technologies",
      type: "array",
      group: "content",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      description: "Taper un mot puis Entrée.",
    }),
    seoField,
  ],
  orderings: [{ title: "Ordre du menu", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "title", order: "order", language: "language", media: "heroImage" },
    prepare: ({ title, order, language, media }) => ({
      title,
      subtitle: [order ? `N° ${order}` : null, languageName(language)].filter(Boolean).join(" · "),
      media,
    }),
  },
});

export const industry = defineType({
  name: "industry",
  title: "Secteur",
  type: "document",
  icon: CaseIcon,
  groups: allGroups,
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", title: "Nom du secteur", type: "string", group: "content", validation: (r) => r.required() }),
    slugField,
    defineField({ name: "order", title: "Position dans la liste", type: "number", group: "settings" }),
    defineField({ name: "summary", title: "Résumé", type: "text", rows: 2, group: "content", description: "Une phrase." }),
    heroImageField,
    defineField({ name: "challenges", title: "Les enjeux du secteur", type: "richText", group: "content" }),
    defineField({
      name: "services",
      title: "Expertises liées",
      type: "array",
      group: "content",
      of: [{ type: "reference", to: [{ type: "service" }] }],
    }),
    seoField,
  ],
  preview: {
    select: { title: "title", language: "language", media: "heroImage" },
    prepare: ({ title, language, media }) => ({ title, subtitle: languageName(language), media }),
  },
});

export const story = defineType({
  name: "story",
  title: "Référence client",
  type: "document",
  icon: StarIcon,
  groups: allGroups,
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", title: "Titre", type: "string", group: "content", validation: (r) => r.required() }),
    slugField,
    heroImageField,
    defineField({
      name: "anonymised",
      title: "Publier sans nommer le client",
      type: "boolean",
      group: "content",
      initialValue: true,
      description: "Activé par défaut. Pour nommer le client, il faut son accord écrit (case suivante).",
      validation: (r) =>
        r.custom((anonymised, ctx) =>
          !anonymised && !(ctx.document as { clientApproval?: boolean })?.clientApproval
            ? "Pour nommer le client, cochez d'abord « Accord écrit du client reçu »."
            : true,
        ),
    }),
    defineField({
      name: "clientApproval",
      title: "Accord écrit du client reçu",
      type: "boolean",
      group: "content",
      initialValue: false,
      description: "Obligatoire pour afficher le nom et le logo du client (cahier des charges §5). Garder l'accord par écrit.",
    }),
    defineField({
      name: "anonymousLabel",
      title: "Description anonyme du client",
      type: "string",
      group: "content",
      description: "Ex. : « Une mission diplomatique à Paris »",
      hidden: ({ document }) => !document?.anonymised,
    }),
    defineField({
      name: "clientName",
      title: "Nom du client",
      type: "string",
      group: "content",
      hidden: ({ document }) => !!document?.anonymised,
    }),
    defineField({ name: "logo", title: "Logo du client", type: "image", group: "image", hidden: ({ document }) => !!document?.anonymised }),
    defineField({ name: "country", title: "Pays", type: "string", group: "content" }),
    defineField({
      name: "services",
      title: "Expertises concernées",
      type: "array",
      group: "content",
      of: [{ type: "reference", to: [{ type: "service" }] }],
    }),
    defineField({
      name: "industries",
      title: "Secteurs concernés",
      type: "array",
      group: "content",
      of: [{ type: "reference", to: [{ type: "industry" }] }],
    }),
    defineField({ name: "context", title: "Le contexte", type: "richText", group: "content" }),
    defineField({ name: "solution", title: "Notre solution", type: "richText", group: "content" }),
    defineField({ name: "result", title: "Le résultat", type: "richText", group: "content" }),
    seoField,
  ],
  preview: {
    select: { title: "title", anonymised: "anonymised", clientName: "clientName", anonymousLabel: "anonymousLabel", language: "language" },
    prepare: ({ title, anonymised, clientName, anonymousLabel, language }) => ({
      title,
      subtitle: [anonymised ? anonymousLabel || "Client anonyme" : clientName, languageName(language)].filter(Boolean).join(" · "),
    }),
  },
});

export const author = defineType({
  name: "author",
  title: "Auteur",
  type: "document",
  icon: UserIcon,
  fields: [
    defineField({ name: "name", title: "Nom", type: "string", validation: (r) => r.required() }),
    // Role and LinkedIn are kept in the data but hidden: articles only show the name and the photo.
    // Show them again (remove `hidden`) if an author box is added to the article page.
    defineField({ name: "role", title: "Fonction", type: "string", hidden: true }),
    defineField({ name: "photo", title: "Photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "linkedin", title: "Profil LinkedIn (lien)", type: "url", hidden: true }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});

const categoryTitles: Record<string, string> = {
  "ai-banking": "IA et banque",
  compliance: "Conformité",
  "digital-africa": "Numérique en Afrique",
  "company-news": "Actualités Adibone",
};

export const article = defineType({
  name: "article",
  title: "Article de blog",
  type: "document",
  icon: BookIcon,
  groups: allGroups,
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", title: "Titre", type: "string", group: "content", validation: (r) => r.required() }),
    slugField,
    defineField({
      name: "excerpt",
      title: "Résumé",
      type: "text",
      rows: 3,
      group: "content",
      description: "Deux ou trois phrases, montrées sur la liste des articles.",
    }),
    defineField({
      name: "category",
      title: "Catégorie",
      type: "string",
      group: "content",
      options: { list: Object.entries(categoryTitles).map(([value, title]) => ({ title, value })), layout: "radio" },
    }),
    defineField({ name: "author", title: "Auteur", type: "reference", group: "content", to: [{ type: "author" }] }),
    defineField({
      name: "publishedAt",
      title: "Date de publication",
      type: "datetime",
      group: "content",
      initialValue: () => new Date().toISOString(),
      description: "Remplie avec la date du jour. Les articles sont classés par cette date.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "body", title: "Texte de l'article", type: "richText", group: "content" }),
    defineField({
      name: "mainImage",
      title: "Image de l'article",
      type: "image",
      group: "image",
      options: { hotspot: true },
      description: "Montrée sur la liste des articles et en haut de l'article.",
      fields: [
        defineField({
          name: "alt",
          title: "Description de l'image",
          type: "string",
          description: "Ce que montre l'image, en une phrase (lu par les malvoyants et par Google).",
          // Warning, not an error: articles already published without it can still be updated.
          validation: (r) =>
            r
              .custom((alt: string | undefined, context) => {
                const image = context.parent as { asset?: unknown } | undefined;
                return !image?.asset || alt?.trim() ? true : "Décrivez l'image en une phrase.";
              })
              .warning(),
        }),
      ],
    }),
    heroImageField,
    seoField,
  ],
  orderings: [{ title: "Plus récents d'abord", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", date: "publishedAt", language: "language", media: "mainImage" },
    prepare: ({ title, date, language, media }) => ({ title, subtitle: `${formatDate(date)} · ${languageName(language)}`, media }),
  },
});

const contractTitles: Record<string, string> = { CDI: "CDI", CDD: "CDD", Freelance: "Freelance", Internship: "Stage" };

export const job = defineType({
  name: "job",
  title: "Offre d'emploi",
  type: "document",
  icon: UsersIcon,
  groups: allGroups,
  fields: [
    languageField,
    entitiesField,
    defineField({ name: "title", title: "Intitulé du poste", type: "string", group: "content", validation: (r) => r.required() }),
    slugField,
    defineField({
      name: "open",
      title: "Offre ouverte",
      type: "boolean",
      group: "content",
      initialValue: true,
      description:
        "Désactiver quand le poste est pourvu : l'offre disparaît de la liste et sa page indique « Ce poste n'est plus ouvert ».",
    }),
    defineField({
      name: "location",
      title: "Lieu",
      type: "string",
      group: "content",
      description: "Ex. : Colombes (92), Douala, télétravail",
    }),
    defineField({
      name: "contract",
      title: "Type de contrat",
      type: "string",
      group: "content",
      options: {
        list: Object.entries(contractTitles).map(([value, title]) => ({ title, value })),
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "description",
      title: "Description du poste",
      type: "richText",
      group: "content",
      description: "Missions, profil recherché, ce que nous offrons.",
    }),
    heroImageField,
    seoField,
  ],
  preview: {
    select: { title: "title", location: "location", open: "open", language: "language" },
    prepare: ({ title, location, open, language }) => ({
      title,
      subtitle: [open === false ? "Fermée" : "Ouverte", location, languageName(language)].filter(Boolean).join(" · "),
    }),
  },
});

// One document per entity, not translated: contact details and legal identifiers.
export const entitySettings = defineType({
  name: "entitySettings",
  title: "Réglages du site",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "contact", title: "Coordonnées", default: true },
    { name: "legal", title: "Mentions légales" },
    { name: "payment", title: "Paiement" },
  ],
  fields: [
    defineField({
      name: "entity",
      title: "Site",
      type: "string",
      group: "contact",
      readOnly: true,
      options: {
        list: [
          { title: "France", value: "france" },
          { title: "Africa", value: "africa" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "legalName", title: "Nom de la société", type: "string", group: ["contact", "legal"] }),
    defineField({
      name: "address",
      title: "Adresse",
      type: "text",
      rows: 3,
      group: "contact",
      description: "Une ligne par ligne d'adresse.",
    }),
    defineField({
      name: "location",
      title: "Position sur la carte",
      type: "geopoint",
      group: "contact",
      description:
        "Latitude et longitude du bureau, pour la carte de la page Contact (clic droit sur openstreetmap.org > Afficher l'adresse).",
    }),
    defineField({
      name: "phones",
      title: "Téléphones",
      type: "array",
      group: "contact",
      of: [{ type: "string" }],
      description: "Format international, ex. +33 1 47 82 77 87",
    }),
    defineField({ name: "email", title: "Email de contact", type: "string", group: "contact", description: "Affiché sur le site." }),
    defineField({
      name: "whatsapp",
      title: "Numéro WhatsApp",
      type: "string",
      group: "contact",
      description: "Format international, ex. +237 6…",
    }),
    defineField({
      name: "openingHours",
      title: "Horaires",
      type: "string",
      group: "contact",
      description: "Ex. : du lundi au vendredi, de 8 h à 18 h",
    }),
    defineField({ name: "linkedin", title: "Page LinkedIn (lien)", type: "url", group: "contact" }),
    // Legal notice (LCEN art. 6 in France): shown on the legal notice page of this entity.
    defineField({ name: "legalForm", title: "Forme juridique", type: "string", group: "legal", description: "Ex. : SAS, SARL" }),
    defineField({ name: "shareCapital", title: "Capital social", type: "string", group: "legal", description: "Ex. : 10 000 €" }),
    defineField({
      name: "registration",
      title: "Immatriculation",
      type: "string",
      group: "legal",
      description: "France : RCS + SIREN, ex. « RCS Nanterre 123 456 789 ». Cameroun : RCCM + NIU.",
    }),
    defineField({ name: "vatNumber", title: "Numéro de TVA", type: "string", group: "legal" }),
    defineField({ name: "publicationDirector", title: "Directeur de la publication", type: "string", group: "legal" }),
    defineField({
      name: "currency",
      title: "Monnaie",
      type: "string",
      group: "payment",
      options: {
        list: [
          { title: "Euro (EUR)", value: "EUR" },
          { title: "Franc CFA (XAF)", value: "XAF" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "paymentMethods",
      title: "Moyens de paiement acceptés",
      type: "array",
      group: "payment",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      description: "Taper un moyen puis Entrée (ex. Virement, MTN Mobile Money).",
    }),
  ],
  preview: {
    select: { title: "legalName", entity: "entity" },
    prepare: ({ title, entity }) => ({ title: title || "Réglages", subtitle: entity === "africa" ? "Site Africa" : "Site France" }),
  },
});
