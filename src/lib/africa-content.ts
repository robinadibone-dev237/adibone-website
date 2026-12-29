import type { Locale } from "@/i18n/config";
import type { ServiceIcon } from "./navigation";

// Adibone Technology Services Africa page (spec §5): subsidiary overview, local team, tailored offers,
// Orange Money payment, local contact. Facts come from the spec (§1, §3, §9); the copy is a draft to be
// validated by the CEO, and the EN / ES versions by a native reviewer (spec §9 and §10).
// A Sanity "Page" document with the key "africa" can replace the title, the introduction and the photo.

type Offer = { icon: ServiceIcon; title: string; summary: string };

type AfricaContent = {
  eyebrow: string;
  title: string;
  lead: string;
  overviewTitle: string;
  overview: string[];
  facts: { status: [string, string]; capital: string; country: [string, string]; payment: string; office: string };
  offersTitle: string;
  offersText: string;
  offers: Offer[];
  teamTitle: string;
  teamText: string;
  paymentTitle: string;
  paymentText: string;
  contactTitle: string;
  quote: string;
  ctaTitle: string;
};

export const africaContent: Record<Locale, AfricaContent> = {
  fr: {
    eyebrow: "Filiale au Cameroun",
    title: "Adibone Technology Services Africa",
    lead: "La filiale camerounaise d'Adibone : des services numériques clés en main pour les entreprises et les institutions africaines, avec une équipe et un support sur place.",
    overviewTitle: "Une filiale, la même exigence",
    overview: [
      "Adibone Technology Services Africa est une SARL de droit camerounais, filiale d'Adibone Technology Services, fondée en 2019 à Colombes (France).",
      "Elle apporte aux PME, aux grands groupes et aux institutions d'Afrique le savoir-faire du groupe, avec un accompagnement de proximité : installation, formation et support sur place.",
    ],
    facts: {
      status: ["Statut", "SARL, filiale d'Adibone Technology Services"],
      capital: "Capital",
      country: ["Pays", "Cameroun"],
      payment: "Paiement",
      office: "Bureau",
    },
    offersTitle: "Des offres pensées pour l'Afrique",
    offersText: "Les expertises du groupe, adaptées aux besoins des entreprises et des institutions africaines.",
    offers: [
      {
        icon: "cloud",
        title: "Messagerie et visioconférence pro",
        summary:
          "E-mails à votre nom de domaine, réunions en ligne et outils collaboratifs Zoho Workplace, installés et pris en main avec vos équipes.",
      },
      {
        icon: "code",
        title: "Sites et outils métier",
        summary: "Sites internet, applications web et mobiles, outils métier sur mesure, exploités et maintenus localement.",
      },
      {
        icon: "hardware",
        title: "Matériel et support informatique",
        summary: "Fourniture de matériel informatique, installation, maintenance et support de proximité.",
      },
      {
        icon: "payments",
        title: "Banques et paiements",
        summary: "IA, conformité, paiements et sécurité des données pour les banques et institutions financières d'Afrique centrale.",
      },
    ],
    teamTitle: "Une équipe sur place",
    teamText:
      "Nos équipes au Cameroun installent, forment et assurent le support au plus près de vos utilisateurs, en lien direct avec les experts de Colombes.",
    paymentTitle: "Payez en FCFA, par Orange Money",
    paymentText: "Les prix publiés pour l'Afrique sont en FCFA et vous pouvez régler par Orange Money.",
    contactTitle: "Nous contacter au Cameroun",
    quote: "Demander un devis",
    ctaTitle: "Un projet au Cameroun ou ailleurs en Afrique ?",
  },
  en: {
    eyebrow: "Subsidiary in Cameroon",
    title: "Adibone Technology Services Africa",
    lead: "Adibone's Cameroonian subsidiary: turnkey digital services for African businesses and institutions, with a local team and local support.",
    overviewTitle: "A subsidiary with the same standards",
    overview: [
      "Adibone Technology Services Africa is a Cameroonian SARL, a subsidiary of Adibone Technology Services, founded in 2019 in Colombes, France.",
      "It brings the group's know-how to SMEs, large groups and institutions in Africa, with hands-on support: installation, training and on-site assistance.",
    ],
    facts: {
      status: ["Status", "SARL, subsidiary of Adibone Technology Services"],
      capital: "Share capital",
      country: ["Country", "Cameroon"],
      payment: "Payment",
      office: "Office",
    },
    offersTitle: "Offers designed for Africa",
    offersText: "The group's expertise, tailored to the needs of African businesses and institutions.",
    offers: [
      {
        icon: "cloud",
        title: "Business e-mail and video meetings",
        summary: "E-mail on your own domain, online meetings and Zoho Workplace collaboration tools, set up and adopted with your teams.",
      },
      {
        icon: "code",
        title: "Websites and business tools",
        summary: "Websites, web and mobile apps, custom business tools, run and maintained locally.",
      },
      {
        icon: "hardware",
        title: "Hardware and IT support",
        summary: "IT hardware supply, installation, maintenance and local support.",
      },
      {
        icon: "payments",
        title: "Banking and payments",
        summary: "AI, compliance, payments and data security for banks and financial institutions in Central Africa.",
      },
    ],
    teamTitle: "A team on the ground",
    teamText: "Our teams in Cameroon install, train and support your users on site, working directly with our experts in Colombes.",
    paymentTitle: "Pay in FCFA, with Orange Money",
    paymentText: "Prices published for Africa are in FCFA and you can pay with Orange Money.",
    contactTitle: "Contact us in Cameroon",
    quote: "Request a quote",
    ctaTitle: "A project in Cameroon or elsewhere in Africa?",
  },
  es: {
    eyebrow: "Filial en Camerún",
    title: "Adibone Technology Services Africa",
    lead: "La filial camerunesa de Adibone: servicios digitales llave en mano para empresas e instituciones africanas, con un equipo y soporte locales.",
    overviewTitle: "Una filial con la misma exigencia",
    overview: [
      "Adibone Technology Services Africa es una SARL de derecho camerunés, filial de Adibone Technology Services, fundada en 2019 en Colombes (Francia).",
      "Aporta el saber hacer del grupo a pymes, grandes grupos e instituciones de África, con un acompañamiento de proximidad: instalación, formación y soporte in situ.",
    ],
    facts: {
      status: ["Estatus", "SARL, filial de Adibone Technology Services"],
      capital: "Capital",
      country: ["País", "Camerún"],
      payment: "Pago",
      office: "Oficina",
    },
    offersTitle: "Ofertas pensadas para África",
    offersText: "La experiencia del grupo, adaptada a las necesidades de las empresas e instituciones africanas.",
    offers: [
      {
        icon: "cloud",
        title: "Correo y videoconferencia profesionales",
        summary:
          "Correo con su propio dominio, reuniones en línea y herramientas colaborativas Zoho Workplace, instaladas y adoptadas con sus equipos.",
      },
      {
        icon: "code",
        title: "Sitios web y herramientas de negocio",
        summary: "Sitios web, aplicaciones web y móviles, herramientas de negocio a medida, operadas y mantenidas localmente.",
      },
      {
        icon: "hardware",
        title: "Hardware y soporte informático",
        summary: "Suministro de hardware informático, instalación, mantenimiento y soporte de proximidad.",
      },
      {
        icon: "payments",
        title: "Banca y pagos",
        summary: "IA, cumplimiento, pagos y seguridad de datos para bancos e instituciones financieras de África Central.",
      },
    ],
    teamTitle: "Un equipo sobre el terreno",
    teamText:
      "Nuestros equipos en Camerún instalan, forman y dan soporte a sus usuarios in situ, en contacto directo con nuestros expertos de Colombes.",
    paymentTitle: "Pague en FCFA, con Orange Money",
    paymentText: "Los precios publicados para África están en FCFA y puede pagar con Orange Money.",
    contactTitle: "Contáctenos en Camerún",
    quote: "Solicitar un presupuesto",
    ctaTitle: "¿Un proyecto en Camerún o en otro lugar de África?",
  },
};

// Share capital from the spec (§1); "Entity settings" in Sanity wins when filled in.
export const AFRICA_SHARE_CAPITAL = "5 000 000 FCFA";
