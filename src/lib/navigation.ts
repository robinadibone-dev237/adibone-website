import { sectionPath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import type { Entity } from "@/lib/entity";

// Mega-menu structure (spec §4 and §5). Service and industry slugs here are the reference:
// editors must use the same slugs in Sanity so menu links resolve.
type Localized = Record<Locale, { title: string; slug: string; summary?: string }>;
type LocalizedService = Record<Locale, { title: string; slug: string; summary: string }> & { icon: ServiceIcon };

export type ServiceIcon = "ai" | "payments" | "code" | "compass" | "cloud" | "hardware";

// Summaries come from spec §5 "Service lines". Shown until the Sanity content is loaded.
export const serviceLines: LocalizedService[] = [
  {
    icon: "ai",
    en: {
      title: "AI and compliance",
      slug: "ai-and-compliance",
      summary: "AI integration into information systems, AI governance (AI Act, ISO 42001), DORA, GDPR.",
    },
    fr: {
      title: "IA et conformité",
      slug: "ia-et-conformite",
      summary: "Intégration de l'IA dans les systèmes d'information, gouvernance de l'IA (AI Act, ISO 42001), DORA, RGPD.",
    },
    es: {
      title: "IA y cumplimiento",
      slug: "ia-y-cumplimiento",
      summary: "Integración de la IA en los sistemas de información, gobernanza de la IA (AI Act, ISO 42001), DORA, RGPD.",
    },
  },
  {
    icon: "payments",
    en: {
      title: "Payments and data security",
      slug: "payments-and-data-security",
      summary: "Card payments, SEPA, Swift, tokenisation, KMS/HSM, cybersecurity.",
    },
    fr: {
      title: "Paiements et sécurité des données",
      slug: "paiements-et-securite-des-donnees",
      summary: "Paiement par carte, SEPA, Swift, tokenisation, KMS/HSM, cybersécurité.",
    },
    es: {
      title: "Pagos y seguridad de datos",
      slug: "pagos-y-seguridad-de-datos",
      summary: "Pagos con tarjeta, SEPA, Swift, tokenización, KMS/HSM, ciberseguridad.",
    },
  },
  {
    icon: "code",
    en: { title: "Custom development", slug: "custom-development", summary: "Web and mobile apps, business tools, websites." },
    fr: {
      title: "Développement sur mesure",
      slug: "developpement-sur-mesure",
      summary: "Applications web et mobiles, outils métier, sites internet.",
    },
    es: {
      title: "Desarrollo a medida",
      slug: "desarrollo-a-medida",
      summary: "Aplicaciones web y móviles, herramientas de negocio, sitios web.",
    },
  },
  {
    icon: "compass",
    en: {
      title: "Consulting and architecture",
      slug: "consulting-and-architecture",
      summary: "IT strategy, audit, enterprise architecture, DevSecOps.",
    },
    fr: {
      title: "Conseil et architecture",
      slug: "conseil-et-architecture",
      summary: "Stratégie SI, audit, architecture d'entreprise, DevSecOps.",
    },
    es: {
      title: "Consultoría y arquitectura",
      slug: "consultoria-y-arquitectura",
      summary: "Estrategia TI, auditoría, arquitectura empresarial, DevSecOps.",
    },
  },
  {
    icon: "cloud",
    en: {
      title: "Workspace and cloud",
      slug: "workspace-and-cloud",
      summary: "Zoho Workplace (mail, meeting), hosting, domains, managed services.",
    },
    fr: {
      title: "Espace de travail et cloud",
      slug: "espace-de-travail-et-cloud",
      summary: "Zoho Workplace (mail, visio), hébergement, noms de domaine, services managés.",
    },
    es: {
      title: "Espacio de trabajo y nube",
      slug: "espacio-de-trabajo-y-nube",
      summary: "Zoho Workplace (correo, reuniones), alojamiento, dominios, servicios gestionados.",
    },
  },
  {
    icon: "hardware",
    en: { title: "Hardware and IT outsourcing", slug: "hardware-and-it-outsourcing", summary: "IT hardware supply, outsourcing, support." },
    fr: {
      title: "Matériel et infogérance",
      slug: "materiel-et-infogerance",
      summary: "Fourniture de matériel informatique, infogérance, support.",
    },
    es: {
      title: "Hardware y externalización IT",
      slug: "hardware-y-externalizacion-it",
      summary: "Suministro de hardware, externalización, soporte.",
    },
  },
];

export const industries: Localized[] = [
  {
    en: {
      title: "Banking and finance",
      slug: "banking-and-finance",
      summary: "AI, regulatory compliance and payment security for banks and payment players.",
    },
    fr: {
      title: "Banque et finance",
      slug: "banque-et-finance",
      summary: "IA, conformité réglementaire et sécurité des paiements pour les banques et les acteurs du paiement.",
    },
    es: {
      title: "Banca y finanzas",
      slug: "banca-y-finanzas",
      summary: "IA, cumplimiento normativo y seguridad de pagos para bancos y actores del pago.",
    },
  },
  {
    en: {
      title: "Businesses and SMEs",
      slug: "businesses-and-smes",
      summary: "Custom tools, workspace, cloud and IT support for growing companies.",
    },
    fr: {
      title: "Entreprises et PME",
      slug: "entreprises-et-pme",
      summary: "Outils sur mesure, espace de travail, cloud et support informatique pour les entreprises en croissance.",
    },
    es: {
      title: "Empresas y pymes",
      slug: "empresas-y-pymes",
      summary: "Herramientas a medida, espacio de trabajo, nube y soporte informático para empresas en crecimiento.",
    },
  },
  {
    en: {
      title: "Public sector, embassies and NGOs",
      slug: "public-sector",
      summary: "Secure, reliable digital services for public bodies, embassies and NGOs.",
    },
    fr: {
      title: "Secteur public, ambassades et ONG",
      slug: "secteur-public",
      summary: "Des services numériques sûrs et fiables pour les organismes publics, les ambassades et les ONG.",
    },
    es: {
      title: "Sector público, embajadas y ONG",
      slug: "sector-publico",
      summary: "Servicios digitales seguros y fiables para organismos públicos, embajadas y ONG.",
    },
  },
];

export type MenuLink = { label: string; href: string };
export type MenuEntry = { id: string; label: string; href: string; links: MenuLink[]; overview?: MenuLink };

// `entity`: the Careers menu only links to the offers of the site's own entity (Robin, 2026-12-29).
export function buildMenu(locale: Locale, entity: Entity): MenuEntry[] {
  const t = getDictionary(locale);
  return [
    {
      id: "expertise",
      label: t.nav.expertise,
      href: sectionPath(locale, "expertise"),
      overview: { label: t.menu.allExpertise, href: sectionPath(locale, "expertise") },
      links: serviceLines.map((s) => ({ label: s[locale].title, href: sectionPath(locale, "expertise", s[locale].slug) })),
    },
    {
      id: "industries",
      label: t.nav.industries,
      href: sectionPath(locale, "industries"),
      overview: { label: t.menu.allIndustries, href: sectionPath(locale, "industries") },
      links: industries.map((i) => ({ label: i[locale].title, href: sectionPath(locale, "industries", i[locale].slug) })),
    },
    {
      id: "insights",
      label: t.nav.insights,
      href: sectionPath(locale, "insights"),
      links: [
        { label: t.menu.blog, href: sectionPath(locale, "insights") },
        { label: t.menu.stories, href: sectionPath(locale, "stories") },
      ],
    },
    {
      id: "careers",
      label: t.nav.careers,
      href: sectionPath(locale, "careers"),
      links: [
        entity === "africa"
          ? { label: t.menu.jobsAfrica, href: `${sectionPath(locale, "careers")}#africa` }
          : { label: t.menu.jobsFrance, href: `${sectionPath(locale, "careers")}#france` },
      ],
    },
    {
      id: "about",
      label: t.nav.about,
      href: sectionPath(locale, "about"),
      links: [
        { label: t.menu.history, href: `${sectionPath(locale, "about")}#history` },
        { label: t.menu.leadership, href: `${sectionPath(locale, "about")}#leadership` },
        { label: t.menu.partners, href: `${sectionPath(locale, "about")}#partners` },
      ],
    },
  ];
}
