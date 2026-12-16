/**
 * Seeds Sanity with the starting content of the site, in English, French and Spanish:
 * entity settings, home page, 6 service lines, 3 industries, About / Contact / Careers
 * pages, privacy / cookies / accessibility pages, and the CEO as an author.
 *
 * The texts are the ones the site already shows as fallbacks (spec §1 and §5, old site,
 * src/lib/legal-content.ts), so editors correct existing documents instead of typing
 * everything from scratch. Rich text sections of services and industries (challenges,
 * offer, method) are left empty on purpose: that copy has to come from the experts.
 *
 * Usage:
 *   npm run seed -- --dry-run   # writes the documents to seed-preview.json, no network
 *   npm run seed                # creates missing documents, never touches existing ones
 *   npm run seed -- --force     # replaces seeded documents (overwrites editors' changes!)
 *
 * Needs NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and SANITY_API_WRITE_TOKEN
 * (Sanity → API → Tokens → Editor) in .env.local.
 */
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SanityDocumentStub } from "next-sanity";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import { aboutContent, leaders } from "@/lib/about-content";
import { entityFallbacks } from "@/lib/entity-info";
import { fill, legalContent } from "@/lib/legal-content";
import { industries, serviceLines } from "@/lib/navigation";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const force = args.has("--force");
const root = process.cwd();

type Doc = SanityDocumentStub & { _id: string };
const docs: Doc[] = [];
const add = (doc: Doc) => docs.push(doc);

// ---------- helpers ----------
const key = () => randomUUID().replace(/-/g, "").slice(0, 12);

// Plain paragraphs (and "## " headings) to Portable Text.
function portable(paragraphs: string[]) {
  return paragraphs.map((text) => {
    const heading = text.startsWith("## ");
    return {
      _type: "block",
      _key: key(),
      style: heading ? "h2" : "normal",
      markDefs: [],
      children: [{ _type: "span", _key: key(), text: heading ? text.slice(3) : text, marks: [] }],
    };
  });
}

const slug = (current: string) => ({ _type: "slug", current });
const ref = (id: string) => ({ _type: "reference", _ref: id });

// One translated document per language + the metadata document that links them
// (format of @sanity/document-internationalization).
function translated(base: string, type: string, build: (locale: Locale) => Record<string, unknown>) {
  const ids = Object.fromEntries(locales.map((l) => [l, `seed-${base}-${l}`])) as Record<Locale, string>;
  for (const l of locales) add({ _id: ids[l], _type: type, language: l, ...build(l) });
  add({
    _id: `seed-${base}-translations`,
    _type: "translation.metadata",
    schemaTypes: [type],
    translations: locales.map((l) => ({ _key: l, _type: "internationalizedArrayReferenceValue", value: ref(ids[l]) })),
  });
  return ids;
}

async function uploadImage(file: string, filename: string): Promise<string> {
  if (dryRun) return `image-dry-run-${filename}`;
  const asset = await client.assets.upload("image", await readFile(path.join(root, file)), { filename });
  return asset._id;
}

// ---------- client ----------
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;
if (!dryRun && (!projectId || !token)) {
  console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN in .env.local (or use --dry-run).");
  process.exit(1);
}
const client = createClient({ projectId: projectId || "dry-run", dataset, token, apiVersion: "2025-01-01", useCdn: false });

// ---------- content ----------
async function build() {
  const ceoPhoto = await uploadImage("src/assets/team/eric-pauwawe.jpg", "eric-pauwawe.jpg");
  const image = (assetId: string) => ({ _type: "image", asset: ref(assetId) });

  // Entity settings (not translated).
  const socials = {
    linkedin: "https://www.linkedin.com/company/adibone-technology-services/",
    facebook: "https://www.facebook.com/Adibone-Technology-Services-102301084569947",
    twitter: "https://twitter.com/AdiboneTS",
  };
  for (const entity of ["france", "africa"] as const) {
    const f = entityFallbacks[entity];
    add({
      _id: `seed-settings-${entity}`,
      _type: "entitySettings",
      entity,
      legalName: f.legalName,
      publicationDirector: f.publicationDirector,
      address: f.addressLines.join("\n") || undefined,
      phones: f.phones.length ? f.phones : undefined,
      email: f.email,
      whatsapp: f.whatsapp,
      openingHours: entity === "france" ? getDictionary("fr").hours : undefined,
      currency: f.currency,
      paymentMethods: f.paymentMethods,
      ...(entity === "france" ? socials : {}),
    });
  }

  // Author (articles): the CEO.
  add({ _id: "seed-author-eric-pauwawe", _type: "author", name: "Eric Pauwawe", role: "CEO", photo: image(ceoPhoto) });

  // Home page.
  translated("home", "homePage", (l) => {
    const t = getDictionary(l);
    return {
      heroTitle: t.home.title,
      heroText: t.home.text,
      keyFigures: t.home.figures.map((f) => ({ _type: "keyFigure", _key: key(), value: f.value, label: f.label })),
    };
  });

  // Service lines: titles, slugs (= menu reference) and summaries from spec §5.
  serviceLines.forEach((s, i) =>
    translated(`service-${s.icon}`, "service", (l) => ({ title: s[l].title, slug: slug(s[l].slug), order: i + 1, summary: s[l].summary })),
  );

  // Industries.
  industries.forEach((ind, i) =>
    translated(`industry-${ind.en.slug}`, "industry", (l) => ({ title: ind[l].title, slug: slug(ind[l].slug), order: i + 1 })),
  );

  // About.
  translated("page-about", "page", (l) => {
    const s = getPageStrings(l);
    return {
      pageKey: "about",
      title: s.about.title,
      intro: s.about.lead,
      history: portable(aboutContent[l].history),
      leaders: leaders.map((p) => ({ _type: "leader", _key: key(), name: p.name, role: p.role, photo: image(ceoPhoto) })),
      partners: aboutContent[l].partners.map((p) => ({ _type: "partner", _key: key(), ...p })),
    };
  });

  // Contact and Careers introductions.
  translated("page-contact", "page", (l) => {
    const s = getPageStrings(l);
    return { pageKey: "contact", title: s.contact.title, intro: s.contact.lead };
  });
  translated("page-careers", "page", (l) => {
    const s = getPageStrings(l);
    return { pageKey: "careers", title: s.careers.title, intro: s.careers.lead };
  });

  // Privacy, cookies, accessibility (the legal notice is generated from Entity settings).
  const vars = { legalName: entityFallbacks.france.legalName, email: entityFallbacks.france.email ?? "contact@adibone-ts.com" };
  for (const k of ["privacy", "cookies", "accessibility"] as const) {
    translated(`page-${k}`, "page", (l) => {
      const c = legalContent[k][l];
      return {
        pageKey: k,
        title: c.title,
        intro: c.intro ? fill(c.intro, vars) : undefined,
        body: portable(c.sections.flatMap((sec) => [`## ${sec.h}`, ...sec.p.map((p) => fill(p, vars))])),
      };
    });
  }
}

// ---------- write ----------
function clean<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)); // drops undefined fields
}

async function main() {
  await build();
  const all = docs.map(clean);
  const byType = all.reduce<Record<string, number>>((acc, d) => ((acc[d._type] = (acc[d._type] ?? 0) + 1), acc), {});
  console.table(byType);

  if (dryRun) {
    const out = path.join(root, "seed-preview.json");
    await writeFile(out, JSON.stringify(all, null, 2), "utf8");
    console.log(`Dry run: ${all.length} documents written to ${out}. Nothing sent to Sanity.`);
    return;
  }

  // Translated documents first, then metadata (it references them), in small transactions.
  const ordered = [...all.filter((d) => d._type !== "translation.metadata"), ...all.filter((d) => d._type === "translation.metadata")];
  for (let i = 0; i < ordered.length; i += 25) {
    const tx = client.transaction();
    for (const d of ordered.slice(i, i + 25)) {
      if (force) tx.createOrReplace(d);
      else tx.createIfNotExists(d);
    }
    await tx.commit({ visibility: "async" });
    console.log(`  ${Math.min(i + 25, ordered.length)}/${ordered.length}`);
  }
  console.log(`Done: ${ordered.length} documents ${force ? "created or replaced" : "created if missing"} in ${projectId}/${dataset}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
