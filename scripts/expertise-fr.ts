/**
 * First French draft for the 6 expertise pages: client challenges, offer, method, technologies.
 * Built only from the service summaries already validated on the site (spec §5). It must be
 * reviewed by management in the Studio before go-live.
 *
 * Fills EMPTY fields only (setIfMissing): anything already written in the Studio is kept.
 *
 * Usage (uses the Sanity CLI login, no token needed):
 *   npx sanity exec scripts/expertise-fr.ts --with-user-token
 */
import { randomUUID } from "node:crypto";
import { getCliClient } from "sanity/cli";

const client = getCliClient({ apiVersion: "2025-01-01" });
const key = () => randomUUID().replace(/-/g, "").slice(0, 12);

const block = (text: string, list = false) => ({
  _type: "block",
  _key: key(),
  style: "normal",
  markDefs: [],
  ...(list ? { listItem: "bullet", level: 1 } : {}),
  children: [{ _type: "span", _key: key(), text, marks: [] }],
});
const paragraphs = (...texts: string[]) => texts.map((t) => block(t));
const bullets = (...texts: string[]) => texts.map((t) => block(t, true));

type Content = {
  challenges: ReturnType<typeof paragraphs>;
  offer: ReturnType<typeof bullets>;
  method: ReturnType<typeof paragraphs>;
  technologies: string[];
};

const content: Record<string, Content> = {
  "seed-service-ai-fr": {
    challenges: paragraphs(
      "Les organisations réglementées veulent tirer parti de l'IA, mais doivent répondre à des exigences de plus en plus strictes : l'AI Act européen, DORA pour la résilience opérationnelle numérique, le RGPD pour les données personnelles.",
      "L'enjeu : innover sans exposer l'organisation à des risques juridiques, opérationnels ou d'image.",
    ),
    offer: bullets(
      "Cadrage des cas d'usage de l'IA et évaluation des risques",
      "Intégration de solutions d'IA dans les systèmes d'information existants",
      "Gouvernance de l'IA : politiques, rôles, registre des systèmes, alignement sur ISO 42001",
      "Mise en conformité AI Act, DORA et RGPD : analyse d'écarts et plan d'action",
    ),
    method: paragraphs(
      "Nous partons de vos usages et de vos obligations réglementaires, identifions les écarts, puis construisons avec vos équipes un plan d'action priorisé et des outils de pilotage durables.",
    ),
    technologies: ["AI Act", "ISO 42001", "DORA", "RGPD", "Gouvernance des données"],
  },
  "seed-service-payments-fr": {
    challenges: paragraphs(
      "Les flux de paiement par carte, SEPA ou Swift manipulent des données parmi les plus sensibles. Ils doivent être disponibles en permanence, protégés de bout en bout et conformes aux standards du secteur.",
    ),
    offer: bullets(
      "Conseil et intégration de solutions de paiement par carte, SEPA et Swift",
      "Tokenisation et protection des données de paiement",
      "Gestion des clés et des secrets : KMS et HSM",
      "Audit et renforcement de la cybersécurité",
    ),
    method: paragraphs(
      "Nous analysons l'architecture de vos flux, identifions les points de risque et mettons en place des protections adaptées, avec vos équipes techniques et dans le respect de vos exigences de conformité.",
    ),
    technologies: ["Carte bancaire", "SEPA", "Swift", "Tokenisation", "KMS", "HSM", "Cybersécurité"],
  },
  "seed-service-code-fr": {
    challenges: paragraphs(
      "Les outils du marché ne couvrent pas toujours vos processus. Une application sur mesure fait gagner du temps, fiabilise les données et améliore l'expérience de vos clients comme de vos collaborateurs.",
    ),
    offer: bullets("Applications web", "Applications mobiles", "Outils métier et automatisation", "Sites internet"),
    method: paragraphs(
      "Nous avançons par étapes courtes : cadrage du besoin, maquettes, développement, tests, puis mise en production et maintenance. Vous voyez le produit progresser à chaque étape.",
    ),
    technologies: ["Web", "Mobile", "API", "Outils métier", "Sites internet"],
  },
  "seed-service-compass-fr": {
    challenges: paragraphs(
      "Un système d'information construit par couches successives devient coûteux, difficile à faire évoluer et à sécuriser. Les choix techniques doivent servir la stratégie de l'organisation, pas l'inverse.",
    ),
    offer: bullets(
      "Stratégie et schéma directeur du système d'information",
      "Audit du système d'information",
      "Architecture d'entreprise",
      "DevSecOps : la sécurité intégrée au cycle de développement",
    ),
    method: paragraphs(
      "Nous dressons un état des lieux objectif, partagé avec vos équipes, puis proposons une trajectoire réaliste et priorisée, avec des étapes mesurables.",
    ),
    technologies: ["Stratégie SI", "Audit", "Architecture d'entreprise", "DevSecOps"],
  },
  "seed-service-cloud-fr": {
    challenges: paragraphs(
      "Messagerie, visioconférence, hébergement, noms de domaine : les outils du quotidien doivent être fiables, sécurisés et simples à administrer, sans mobiliser vos équipes en permanence.",
    ),
    offer: bullets(
      "Déploiement de Zoho Workplace (messagerie, visioconférence), dont Adibone est revendeur agréé",
      "Migration de messagerie et de données",
      "Hébergement et noms de domaine",
      "Services managés et administration au quotidien",
    ),
    method: paragraphs(
      "Nous étudions vos usages, préparons la migration pour limiter toute interruption, accompagnons vos collaborateurs dans la prise en main, puis assurons l'administration.",
    ),
    technologies: ["Zoho Workplace", "Messagerie", "Visioconférence", "Hébergement", "Noms de domaine"],
  },
  "seed-service-hardware-fr": {
    challenges: paragraphs(
      "Postes de travail, serveurs, réseau : un parc mal suivi ralentit les équipes et augmente les risques. L'infogérance confie ce suivi à des spécialistes, pour que vos équipes se concentrent sur leur métier.",
    ),
    offer: bullets(
      "Fourniture de matériel informatique",
      "Installation et configuration",
      "Infogérance du parc",
      "Support aux utilisateurs",
    ),
    method: paragraphs(
      "Nous faisons l'inventaire de votre parc, définissons avec vous le niveau de service attendu, puis assurons le suivi, la maintenance et le support.",
    ),
    technologies: ["Postes de travail", "Serveurs", "Réseau", "Infogérance", "Support"],
  },
};

async function main() {
  const ids = Object.keys(content);
  const existing = await client.fetch<{ _id: string; title: string }[]>("*[_id in $ids]{_id, title}", { ids });
  const tx = client.transaction();
  for (const id of ids) {
    if (!existing.some((d) => d._id === id)) {
      console.warn(`missing document ${id}: skipped`);
      continue;
    }
    tx.patch(id, (p) => p.setIfMissing(content[id]));
  }
  const res = await tx.commit();
  console.log(`patched ${res.documentIds.length} documents:`, existing.map((d) => d.title).join(", "));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
