/**
 * English and Spanish drafts for the 6 expertise pages: client challenges, offer, method, technologies.
 * Translated from the French text (scripts/expertise-fr.ts, identical to the live pages on 2026-12-18).
 * No new claims: same facts as the French pages and the validated service summaries.
 *
 * Writes DRAFTS only (drafts.<id>), never the published documents: the pages stay as they are
 * until someone reviews each draft in the Studio and clicks "Publish".
 * A document that already has a draft is skipped, so work in progress in the Studio is never overwritten.
 * Fields already filled on the published document are kept.
 *
 * Usage (uses the Sanity CLI login, no token needed):
 *   npx sanity exec scripts/expertise-en-es.ts --with-user-token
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
  // ---------- English ----------
  "seed-service-ai-en": {
    challenges: paragraphs(
      "Regulated organisations want to make the most of AI, but must meet increasingly strict requirements: the European AI Act, DORA for digital operational resilience, and the GDPR for personal data.",
      "The challenge: innovate without exposing the organisation to legal, operational or reputational risk.",
    ),
    offer: bullets(
      "Scoping AI use cases and assessing risks",
      "Integrating AI solutions into existing information systems",
      "AI governance: policies, roles, register of systems, alignment with ISO 42001",
      "AI Act, DORA and GDPR compliance: gap analysis and action plan",
    ),
    method: paragraphs(
      "We start from your use cases and your regulatory obligations, identify the gaps, then build with your teams a prioritised action plan and lasting steering tools.",
    ),
    technologies: ["AI Act", "ISO 42001", "DORA", "GDPR", "Data governance"],
  },
  "seed-service-payments-en": {
    challenges: paragraphs(
      "Card, SEPA and Swift payment flows handle some of the most sensitive data there is. They must be available at all times, protected end to end and compliant with industry standards.",
    ),
    offer: bullets(
      "Advice on and integration of card, SEPA and Swift payment solutions",
      "Tokenisation and protection of payment data",
      "Key and secret management: KMS and HSM",
      "Cybersecurity audit and hardening",
    ),
    method: paragraphs(
      "We analyse the architecture of your flows, identify the points of risk and put suitable protections in place, working with your technical teams and in line with your compliance requirements.",
    ),
    technologies: ["Card payments", "SEPA", "Swift", "Tokenisation", "KMS", "HSM", "Cybersecurity"],
  },
  "seed-service-code-en": {
    challenges: paragraphs(
      "Off-the-shelf tools do not always fit your processes. A custom application saves time, makes your data more reliable and improves the experience of your customers and your staff alike.",
    ),
    offer: bullets("Web applications", "Mobile applications", "Business tools and automation", "Websites"),
    method: paragraphs(
      "We work in short steps: scoping the need, mock-ups, development, testing, then go-live and maintenance. You see the product take shape at every step.",
    ),
    technologies: ["Web", "Mobile", "API", "Business tools", "Websites"],
  },
  "seed-service-compass-en": {
    challenges: paragraphs(
      "An information system built up layer by layer becomes costly, hard to evolve and hard to secure. Technical choices should serve the organisation's strategy, not the other way round.",
    ),
    offer: bullets(
      "IT strategy and master plan",
      "Information system audit",
      "Enterprise architecture",
      "DevSecOps: security built into the development cycle",
    ),
    method: paragraphs(
      "We draw up an objective assessment, shared with your teams, then propose a realistic, prioritised roadmap with measurable milestones.",
    ),
    technologies: ["IT strategy", "Audit", "Enterprise architecture", "DevSecOps"],
  },
  "seed-service-cloud-en": {
    challenges: paragraphs(
      "Email, video meetings, hosting, domain names: everyday tools must be reliable, secure and simple to manage, without tying up your teams all the time.",
    ),
    offer: bullets(
      "Deployment of Zoho Workplace (email, video meetings), for which Adibone is an authorised reseller",
      "Email and data migration",
      "Hosting and domain names",
      "Managed services and day-to-day administration",
    ),
    method: paragraphs(
      "We study how you work, prepare the migration to keep any disruption to a minimum, help your staff get started with the tools, then take care of administration.",
    ),
    technologies: ["Zoho Workplace", "Email", "Video meetings", "Hosting", "Domain names"],
  },
  "seed-service-hardware-en": {
    challenges: paragraphs(
      "Workstations, servers, network: a poorly managed IT estate slows teams down and increases risk. IT outsourcing hands this work to specialists, so your teams can focus on their own business.",
    ),
    offer: bullets("Supply of IT hardware", "Installation and configuration", "Managed IT estate", "User support"),
    method: paragraphs(
      "We take stock of your IT estate, agree with you on the expected level of service, then handle monitoring, maintenance and support.",
    ),
    technologies: ["Workstations", "Servers", "Network", "IT outsourcing", "Support"],
  },

  // ---------- Spanish ----------
  "seed-service-ai-es": {
    challenges: paragraphs(
      "Las organizaciones reguladas quieren aprovechar la IA, pero deben cumplir requisitos cada vez más estrictos: el Reglamento europeo de IA (AI Act), DORA para la resiliencia operativa digital y el RGPD para los datos personales.",
      "El reto: innovar sin exponer a la organización a riesgos jurídicos, operativos o de reputación.",
    ),
    offer: bullets(
      "Definición de los casos de uso de la IA y evaluación de riesgos",
      "Integración de soluciones de IA en los sistemas de información existentes",
      "Gobernanza de la IA: políticas, roles, registro de sistemas, alineación con ISO 42001",
      "Cumplimiento del AI Act, DORA y RGPD: análisis de brechas y plan de acción",
    ),
    method: paragraphs(
      "Partimos de sus usos y de sus obligaciones regulatorias, identificamos las brechas y construimos con sus equipos un plan de acción priorizado y herramientas de seguimiento duraderas.",
    ),
    technologies: ["AI Act", "ISO 42001", "DORA", "RGPD", "Gobernanza de datos"],
  },
  "seed-service-payments-es": {
    challenges: paragraphs(
      "Los flujos de pago con tarjeta, SEPA o Swift manejan algunos de los datos más sensibles. Deben estar disponibles en todo momento, protegidos de extremo a extremo y cumplir las normas del sector.",
    ),
    offer: bullets(
      "Asesoría e integración de soluciones de pago con tarjeta, SEPA y Swift",
      "Tokenización y protección de los datos de pago",
      "Gestión de claves y secretos: KMS y HSM",
      "Auditoría y refuerzo de la ciberseguridad",
    ),
    method: paragraphs(
      "Analizamos la arquitectura de sus flujos, identificamos los puntos de riesgo e implantamos protecciones adecuadas, junto con sus equipos técnicos y respetando sus requisitos de cumplimiento.",
    ),
    technologies: ["Tarjeta bancaria", "SEPA", "Swift", "Tokenización", "KMS", "HSM", "Ciberseguridad"],
  },
  "seed-service-code-es": {
    challenges: paragraphs(
      "Las herramientas del mercado no siempre se adaptan a sus procesos. Una aplicación a medida ahorra tiempo, hace más fiables los datos y mejora la experiencia tanto de sus clientes como de sus empleados.",
    ),
    offer: bullets("Aplicaciones web", "Aplicaciones móviles", "Herramientas de negocio y automatización", "Sitios web"),
    method: paragraphs(
      "Avanzamos por etapas cortas: definición de la necesidad, maquetas, desarrollo, pruebas y, después, puesta en producción y mantenimiento. Usted ve avanzar el producto en cada etapa.",
    ),
    technologies: ["Web", "Móvil", "API", "Herramientas de negocio", "Sitios web"],
  },
  "seed-service-compass-es": {
    challenges: paragraphs(
      "Un sistema de información construido por capas sucesivas se vuelve costoso, difícil de evolucionar y de proteger. Las decisiones técnicas deben servir a la estrategia de la organización, y no al revés.",
    ),
    offer: bullets(
      "Estrategia y plan director del sistema de información",
      "Auditoría del sistema de información",
      "Arquitectura empresarial",
      "DevSecOps: la seguridad integrada en el ciclo de desarrollo",
    ),
    method: paragraphs(
      "Elaboramos un diagnóstico objetivo, compartido con sus equipos, y proponemos una hoja de ruta realista y priorizada, con etapas medibles.",
    ),
    technologies: ["Estrategia TI", "Auditoría", "Arquitectura empresarial", "DevSecOps"],
  },
  "seed-service-cloud-es": {
    challenges: paragraphs(
      "Correo, videoconferencia, alojamiento, dominios: las herramientas del día a día deben ser fiables, seguras y fáciles de administrar, sin ocupar a sus equipos de forma permanente.",
    ),
    offer: bullets(
      "Implantación de Zoho Workplace (correo, videoconferencia), del que Adibone es revendedor autorizado",
      "Migración de correo y de datos",
      "Alojamiento y dominios",
      "Servicios gestionados y administración diaria",
    ),
    method: paragraphs(
      "Estudiamos sus usos, preparamos la migración para limitar cualquier interrupción, acompañamos a sus empleados en el uso de las herramientas y nos encargamos de la administración.",
    ),
    technologies: ["Zoho Workplace", "Correo", "Videoconferencia", "Alojamiento", "Dominios"],
  },
  "seed-service-hardware-es": {
    challenges: paragraphs(
      "Puestos de trabajo, servidores, red: un parque informático mal gestionado frena a los equipos y aumenta los riesgos. La externalización confía esta gestión a especialistas, para que sus equipos se centren en su actividad.",
    ),
    offer: bullets(
      "Suministro de equipos informáticos",
      "Instalación y configuración",
      "Gestión externalizada del parque",
      "Soporte a los usuarios",
    ),
    method: paragraphs(
      "Hacemos el inventario de su parque, definimos con usted el nivel de servicio esperado y nos encargamos del seguimiento, el mantenimiento y el soporte.",
    ),
    technologies: ["Puestos de trabajo", "Servidores", "Red", "Externalización IT", "Soporte"],
  },
};

const FIELDS = ["challenges", "offer", "method", "technologies"] as const;

async function main() {
  const ids = Object.keys(content);
  const draftIds = ids.map((id) => `drafts.${id}`);
  const docs = await client.fetch<Record<string, unknown>[]>("*[_id in $all]", { all: [...ids, ...draftIds] });
  const byId = new Map(docs.map((d) => [d._id as string, d]));
  const tx = client.transaction();
  let count = 0;
  for (const id of ids) {
    const published = byId.get(id);
    if (!published) {
      console.warn(`missing document ${id}: skipped`);
      continue;
    }
    if (byId.has(`drafts.${id}`)) {
      console.warn(`${id} already has a draft in the Studio: skipped (nothing overwritten)`);
      continue;
    }
    // Draft = the published document + the missing fields only.
    // System fields (_id, _rev, dates) are left for Sanity to set on the draft.
    const system = ["_id", "_rev", "_createdAt", "_updatedAt"];
    const rest = Object.fromEntries(Object.entries(published).filter(([k]) => !system.includes(k)));
    const missing = Object.fromEntries(FIELDS.filter((f) => rest[f] == null).map((f) => [f, content[id][f]]));
    if (Object.keys(missing).length === 0) {
      console.log(`${id}: already complete, nothing to do`);
      continue;
    }
    tx.createIfNotExists({ ...rest, ...missing, _id: `drafts.${id}`, _type: published._type as string });
    count++;
  }
  if (count === 0) return console.log("no draft created");
  const res = await tx.commit();
  console.log(`created ${res.documentIds.length} drafts:`, res.documentIds.join(", "));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
