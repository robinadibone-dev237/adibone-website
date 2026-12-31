import {
  BookIcon,
  CaseIcon,
  CogIcon,
  DocumentsIcon,
  EarthGlobeIcon,
  HomeIcon,
  LaunchIcon,
  PresentationIcon,
  StarIcon,
  UserIcon,
  UsersIcon,
} from "@sanity/icons";
import type { DocumentActionComponent, DocumentActionsResolver, NewDocumentOptionsResolver } from "sanity";
import type { StructureBuilder, StructureResolver } from "sanity/structure";
import { TranslateAction } from "./components/TranslateAction";
import { translatedTypes } from "./schemaTypes";
import { siteUrl } from "./siteUrl";

// Studio menu for the content team (in French: the team writes in French first).
// Every translated type is split by language; entity settings are two fixed documents.

const languages = [
  { id: "fr", title: "Français" },
  { id: "en", title: "English" },
  { id: "es", title: "Español" },
] as const;

const SETTINGS = { france: "seed-settings-france", africa: "seed-settings-africa" } as const;

// One sub-list per language; "Nouveau" in the French list creates a French document.
function byLanguage(S: StructureBuilder, type: string, title: string, ordering?: { field: string; direction: "asc" | "desc" }[]) {
  return S.list()
    .title(title)
    .items(
      languages.map((lang) =>
        S.listItem()
          .id(`${type}-${lang.id}`)
          .title(lang.title)
          .icon(EarthGlobeIcon)
          .child(() => {
            let list = S.documentList()
              .id(`${type}-${lang.id}-list`)
              .title(`${title} · ${lang.title}`)
              .schemaType(type)
              .apiVersion("2025-01-01")
              .filter("_type == $type && language == $lang")
              .params({ type, lang: lang.id })
              .initialValueTemplates([S.initialValueTemplateItem(`${type}-${lang.id}`)]);
            if (ordering) list = list.defaultOrdering(ordering);
            return list;
          }),
      ),
    );
}

const pageKinds = [
  { key: "about", title: "À propos" },
  { key: "contact", title: "Contact" },
  { key: "careers", title: "Carrières (introduction)" },
  { key: "legal", title: "Mentions légales" },
  { key: "privacy", title: "Politique de confidentialité" },
  { key: "cookies", title: "Cookies" },
  { key: "accessibility", title: "Accessibilité" },
  { key: "africa", title: "Adibone Africa (filiale)" },
];

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Contenu du site")
    .items([
      // Most frequent tasks first (spec acceptance: the team publishes an article and a job offer alone).
      S.listItem()
        .title("Blog : articles")
        .icon(BookIcon)
        .child(byLanguage(S, "article", "Articles", [{ field: "publishedAt", direction: "desc" }])),
      S.listItem()
        .title("Offres d'emploi")
        .icon(UsersIcon)
        .child(byLanguage(S, "job", "Offres d'emploi")),
      S.listItem()
        .title("Références clients")
        .icon(StarIcon)
        .child(byLanguage(S, "story", "Références clients")),
      S.divider(),
      S.listItem()
        .title("Page d'accueil")
        .icon(HomeIcon)
        .child(S.documentList().title("Page d'accueil").schemaType("homePage").apiVersion("2025-01-01").filter('_type == "homePage"')),
      S.listItem()
        .title("Pages du site")
        .icon(DocumentsIcon)
        .child(
          S.list()
            .title("Pages du site")
            .items(
              pageKinds.map((p) =>
                S.listItem()
                  .id(`page-${p.key}`)
                  .title(p.title)
                  .child(
                    S.documentList()
                      .title(p.title)
                      .schemaType("page")
                      .apiVersion("2025-01-01")
                      .filter('_type == "page" && pageKey == $key')
                      .params({ key: p.key }),
                  ),
              ),
            ),
        ),
      S.divider(),
      S.listItem()
        .title("Expertises")
        .icon(PresentationIcon)
        .child(byLanguage(S, "service", "Expertises", [{ field: "order", direction: "asc" }])),
      S.listItem()
        .title("Secteurs")
        .icon(CaseIcon)
        .child(byLanguage(S, "industry", "Secteurs", [{ field: "order", direction: "asc" }])),
      S.divider(),
      S.documentTypeListItem("author").title("Blog : auteurs").icon(UserIcon),
      S.listItem()
        .title("Réglages France")
        .icon(CogIcon)
        .child(S.document().schemaType("entitySettings").documentId(SETTINGS.france).title("Réglages France")),
      S.listItem()
        .title("Réglages Africa")
        .icon(CogIcon)
        .child(S.document().schemaType("entitySettings").documentId(SETTINGS.africa).title("Réglages Africa")),
    ]);

// "+" menu: only documents created with a language (e.g. "Français Service line"), plus authors.
// Entity settings cannot be created twice; untranslated variants of translated types are hidden.
export const newDocumentOptions: NewDocumentOptionsResolver = (prev) =>
  prev.filter((item) => {
    const id = item.templateId;
    if (id === "entitySettings" || id.endsWith("-parameterized")) return false;
    return !translatedTypes.includes(id);
  });

// "Voir sur le site": opens the published page in a new tab.
const viewOnSite: DocumentActionComponent = (props) => {
  const doc = (props.published ?? props.draft) as Parameters<typeof siteUrl>[0];
  const url = siteUrl(doc);
  return {
    label: "Voir sur le site",
    icon: LaunchIcon,
    disabled: !url || !props.published,
    title: !props.published ? "Publiez d'abord le document : le site n'affiche que les versions publiées." : (url ?? undefined),
    onHandle: () => {
      if (url) window.open(url, "_blank", "noopener");
    },
  };
};

const lockedActions = new Set(["delete", "duplicate", "unpublish"]);

export const documentActions: DocumentActionsResolver = (prev, ctx) => {
  // The two entity settings documents are fixed: no deletion, duplication or unpublishing.
  const actions = ctx.schemaType === "entitySettings" ? prev.filter((a) => !lockedActions.has(a.action ?? "")) : prev;
  // TranslateAction shows itself on French translated documents only.
  return [...actions, viewOnSite, TranslateAction];
};
