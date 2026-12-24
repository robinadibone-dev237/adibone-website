/**
 * SAMPLE content to judge the blog, client references and job pages before the real content
 * arrives. French only. Everything here is fictional, so it MUST be removed before go-live.
 * All documents and uploaded images have an _id / filename starting with "sample-".
 *
 *   npx sanity exec scripts/samples.ts --with-user-token              # create or replace the samples
 *   npx sanity exec scripts/samples.ts --with-user-token -- --remove  # delete every sample
 */
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2025-01-01" });
const remove = process.argv.includes("--remove");

// ---------- helpers ----------
const key = () => randomUUID().slice(0, 12);
const ref = (id: string) => ({ _type: "reference", _ref: id, _key: key() });
const slug = (text: string) => ({
  _type: "slug",
  current: text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 96),
});
const block = (text: string, style = "normal", listItem?: "bullet" | "number") => ({
  _type: "block",
  _key: key(),
  style,
  markDefs: [],
  children: [{ _type: "span", _key: key(), text, marks: [] }],
  ...(listItem ? { listItem, level: 1 } : {}),
});
const p = (t: string) => block(t);
const h2 = (t: string) => block(t, "h2");
const quote = (t: string) => block(t, "blockquote");
const bullets = (...items: string[]) => items.map((t) => block(t, "normal", "bullet"));

async function upload(file: string) {
  const name = `sample-${path.basename(file)}`;
  const asset = await client.assets.upload("image", await readFile(path.join(process.cwd(), file)), { filename: name });
  return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
}

const service = (icon: string) => `seed-service-${icon}-fr`;
const industry = (name: string) => `seed-industry-${name}-fr`;

// ---------- remove ----------
async function removeAll() {
  const ids: string[] = await client.fetch(`*[_id match "sample-*" || _id match "drafts.sample-*"]._id`, {}, { perspective: "raw" });
  const assets: string[] = await client.fetch(`*[_type == "sanity.imageAsset" && originalFilename match "sample-*"]._id`);
  const tx = client.transaction();
  ids.forEach((id) => tx.delete(id));
  await tx.commit();
  for (const id of assets) await client.delete(id).catch(() => undefined); // still used elsewhere: kept
  console.log(`Removed ${ids.length} sample documents and ${assets.length} sample images.`);
}

// ---------- create ----------
async function create() {
  const img = {
    ai: await upload("src/assets/hero/service-ai.jpg"),
    compliance: await upload("src/assets/hero/service-architecture.jpg"),
    payments: await upload("src/assets/hero/service-payments.jpg"),
    cloud: await upload("src/assets/hero/service-cloud.jpg"),
  };
  const base = { language: "fr" };
  const docs: Record<string, unknown>[] = [];

  docs.push({ _id: "sample-author-team", _type: "author", name: "L'équipe Adibone", role: "Conseil et ingénierie" });
  const author = { _type: "reference", _ref: "sample-author-team" };

  const articles = [
    {
      id: "ia-banque",
      title: "IA générative en banque : par où commencer sans prendre de risque",
      category: "ai-banking",
      date: "2026-12-15T09:00:00Z",
      image: img.ai,
      alt: "Circuits électroniques éclairés en bleu",
      excerpt:
        "Assistants pour les conseillers, analyse de documents, lutte contre la fraude : les premiers usages utiles de l'IA générative, et les garde-fous à poser dès le départ.",
      body: [
        p(
          "L'IA générative intéresse toutes les banques, mais peu savent par où commencer. Le bon point de départ n'est pas la technologie : c'est un usage précis, mesurable et peu risqué.",
        ),
        h2("Trois usages pour démarrer"),
        ...bullets(
          "Un assistant interne qui répond aux conseillers à partir des procédures de la banque.",
          "La lecture automatique de pièces justificatives lors de l'ouverture de compte.",
          "La synthèse des alertes de fraude pour accélérer le travail des analystes.",
        ),
        h2("Les garde-fous indispensables"),
        p(
          "Les données clients ne doivent jamais quitter l'environnement de la banque sans contrôle. Chaque réponse de l'IA doit pouvoir être vérifiée par un humain, et chaque usage doit être documenté pour le contrôle interne.",
        ),
        quote("Commencer petit, mesurer, puis étendre : c'est la méthode qui fonctionne."),
        p("Notre équipe accompagne ces premiers projets, du choix de l'usage jusqu'à la mise en production."),
      ],
    },
    {
      id: "dora",
      title: "DORA : ce que la résilience numérique change pour les banques et leurs prestataires",
      category: "compliance",
      date: "2026-12-08T09:00:00Z",
      image: img.compliance,
      alt: "Schéma d'architecture technique",
      excerpt:
        "Le règlement européen DORA impose aux acteurs financiers de prouver leur résilience numérique. Ce qu'il faut préparer, et le rôle des prestataires informatiques.",
      body: [
        p(
          "Le règlement européen DORA (Digital Operational Resilience Act) s'applique depuis janvier 2025 aux banques, assureurs et entreprises d'investissement. Il touche aussi leurs prestataires informatiques.",
        ),
        h2("Ce que DORA demande"),
        ...bullets(
          "Une gestion des risques informatiques documentée et revue régulièrement.",
          "Le signalement des incidents majeurs dans des délais courts.",
          "Des tests de résilience, dont des tests d'intrusion pour les plus grands acteurs.",
          "Un suivi précis des prestataires informatiques critiques.",
        ),
        h2("Pour les prestataires"),
        p(
          "Les contrats doivent prévoir des droits d'audit, des engagements de niveau de service et des plans de sortie. Être prêt à répondre à ces exigences devient un avantage commercial.",
        ),
      ],
    },
    {
      id: "mobile-money",
      title: "Mobile Money : intégrer MTN et Orange Money au paiement en ligne",
      category: "digital-africa",
      date: "2026-11-28T09:00:00Z",
      image: img.payments,
      alt: "Terminal de paiement et carte bancaire",
      excerpt:
        "Au Cameroun, la majorité des paiements en ligne passe par le Mobile Money. Comment l'intégrer à un site ou une application, simplement et en toute sécurité.",
      body: [
        p(
          "Pour vendre en ligne en Afrique centrale, accepter le Mobile Money n'est plus une option : c'est le moyen de paiement que les clients utilisent au quotidien.",
        ),
        h2("Les étapes d'une intégration"),
        ...bullets(
          "Choisir un agrégateur de paiement agréé, qui regroupe MTN Mobile Money et Orange Money.",
          "Brancher le paiement sur le site ou l'application, avec confirmation par le téléphone du client.",
          "Rapprocher automatiquement les paiements reçus avec les commandes.",
        ),
        p("Bien conçue, l'intégration se fait en quelques semaines et réduit fortement les impayés."),
      ],
    },
    {
      id: "messagerie-pme",
      title: "Cinq réflexes pour sécuriser la messagerie de votre entreprise",
      category: "company-news",
      date: "2026-11-20T09:00:00Z",
      image: img.cloud,
      alt: "Salle de serveurs informatiques",
      excerpt: "La messagerie reste la première porte d'entrée des attaques. Cinq mesures simples à mettre en place dès cette semaine.",
      body: [
        p(
          "La plupart des attaques informatiques commencent par un e-mail. Quelques réglages suffisent pourtant à bloquer l'essentiel des tentatives.",
        ),
        h2("Les cinq réflexes"),
        ...bullets(
          "Activer la double authentification sur tous les comptes.",
          "Configurer les protections SPF, DKIM et DMARC du nom de domaine.",
          "Former l'équipe à reconnaître un e-mail frauduleux.",
          "Sauvegarder les boîtes mail en dehors de la messagerie elle-même.",
          "Retirer sans attendre les accès des personnes qui quittent l'entreprise.",
        ),
      ],
    },
  ];
  for (const a of articles) {
    docs.push({
      _id: `sample-article-${a.id}`,
      _type: "article",
      ...base,
      title: a.title,
      slug: slug(a.title),
      excerpt: a.excerpt,
      category: a.category,
      author,
      publishedAt: a.date,
      body: a.body,
      mainImage: { ...a.image, alt: a.alt },
    });
  }

  const stories = [
    {
      id: "cloud-ambassade",
      title: "Messagerie et postes de travail migrés vers le cloud en un week-end",
      label: "Une mission diplomatique à Paris",
      country: "France",
      services: ["cloud", "hardware"],
      industries: ["public-sector"],
      context:
        "Serveurs vieillissants, messagerie saturée et équipe en télétravail partiel : la mission avait besoin d'outils fiables, accessibles partout, sans interrompre son activité.",
      solution:
        "Migration de 40 boîtes mail et des documents partagés vers un espace de travail cloud, préparée en amont et basculée en un week-end. Double authentification pour tous et formation de l'équipe.",
      result: "Aucune interruption de service, plus aucune panne de messagerie depuis, et un coût de fonctionnement mieux maîtrisé.",
    },
    {
      id: "mobile-money-ecoles",
      title: "Paiement des frais de scolarité par Mobile Money",
      label: "Un groupe scolaire privé",
      country: "Cameroun",
      services: ["payments", "code"],
      industries: ["businesses-and-smes"],
      context: "Les parents payaient en espèces au guichet, avec de longues files d'attente et un suivi des paiements fait à la main.",
      solution:
        "Une application web de paiement par MTN Mobile Money et Orange Money, reliée au fichier des élèves, avec reçu envoyé par SMS.",
      result: "La majorité des paiements se fait désormais en ligne et le rapprochement comptable est automatique.",
    },
    {
      id: "ia-banque-risques",
      title: "Cartographie des risques avant un projet d'IA",
      label: "Une banque de détail en Afrique centrale",
      country: "Cameroun",
      services: ["ai", "compass"],
      industries: ["banking-and-finance"],
      context:
        "La banque voulait lancer un assistant IA pour ses conseillers, sans exposer les données de ses clients ni se mettre en défaut vis-à-vis du régulateur.",
      solution:
        "Ateliers avec les métiers, cartographie des risques, choix d'une architecture où les données restent dans l'environnement de la banque, et règles d'usage validées par la conformité.",
      result:
        "Un premier cas d'usage lancé en pilote avec l'accord du contrôle interne, et une méthode réutilisable pour les projets suivants.",
    },
  ];
  for (const s of stories) {
    docs.push({
      _id: `sample-story-${s.id}`,
      _type: "story",
      ...base,
      title: s.title,
      slug: slug(s.title),
      anonymised: true,
      clientApproval: false,
      anonymousLabel: s.label,
      country: s.country,
      services: s.services.map((icon) => ref(service(icon))),
      industries: s.industries.map((name) => ref(industry(name))),
      context: [p(s.context)],
      solution: [p(s.solution)],
      result: [p(s.result)],
    });
  }

  const jobs = [
    {
      id: "dev-fullstack",
      title: "Développeur ou développeuse full-stack (Next.js, Node.js)",
      location: "Douala",
      contract: "CDI",
      entities: ["africa"],
      missions: [
        "Développer des applications web et mobiles pour nos clients.",
        "Participer aux choix techniques avec l'équipe.",
        "Écrire un code testé, documenté et maintenable.",
      ],
      profile: [
        "Au moins 2 ans d'expérience en JavaScript ou TypeScript.",
        "Bonne connaissance de React ; Next.js est un plus.",
        "Goût du travail en équipe et du contact client.",
      ],
    },
    {
      id: "consultant-cyber",
      title: "Consultant ou consultante cybersécurité et conformité",
      location: "Colombes (92)",
      contract: "CDI",
      entities: ["france"],
      missions: [
        "Accompagner des banques et des PME sur leurs projets de sécurité.",
        "Réaliser des audits et des cartographies des risques.",
        "Préparer les clients aux exigences réglementaires (DORA, RGPD).",
      ],
      profile: [
        "Formation en informatique ou en sécurité des systèmes d'information.",
        "Une première expérience dans le secteur financier est appréciée.",
        "Rigueur et qualités rédactionnelles.",
      ],
    },
    {
      id: "stage-projet",
      title: "Stage : assistant ou assistante chef de projet digital",
      location: "Télétravail",
      contract: "Internship",
      entities: [],
      missions: [
        "Suivre l'avancement des projets avec les chefs de projet.",
        "Rédiger les comptes rendus et la documentation.",
        "Tester les sites et applications avant leur livraison.",
      ],
      profile: [
        "Étudiant ou étudiante en école de commerce, d'ingénieur ou en université.",
        "Organisation et aisance à l'écrit.",
        "Stage de 4 à 6 mois.",
      ],
    },
  ];
  for (const j of jobs) {
    docs.push({
      _id: `sample-job-${j.id}`,
      _type: "job",
      ...base,
      ...(j.entities.length ? { entities: j.entities } : {}),
      title: j.title,
      slug: slug(j.title),
      open: true,
      location: j.location,
      contract: j.contract,
      description: [
        h2("Vos missions"),
        ...bullets(...j.missions),
        h2("Votre profil"),
        ...bullets(...j.profile),
        h2("Ce que nous offrons"),
        p("Des projets variés pour des clients exigeants, une équipe à taille humaine et des possibilités d'évolution."),
      ],
    });
  }

  const tx = client.transaction();
  for (const d of docs) tx.createOrReplace(d as { _id: string; _type: string });
  await tx.commit();
  console.log(`Created or replaced ${docs.length} sample documents (all ids start with "sample-").`);
}

(remove ? removeAll() : create()).catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
