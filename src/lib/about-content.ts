import type { Locale } from "@/i18n/config";

// About page fallbacks (also used by scripts/seed.ts). They restate only facts from the spec;
// the CEO-approved text replaces them in Sanity.
export const aboutContent: Record<Locale, { history: string[]; partners: { name: string; description: string; url: string }[] }> = {
  en: {
    history: [
      "Adibone Technology Services was founded in 2019 in Colombes, near Paris. It advises banks, payment players and regulated organisations on AI, compliance and data security.",
      "Adibone Technology Services Africa, based in Cameroon, brings turnkey digital services to African businesses with a local team.",
    ],
    partners: [
      { name: "Zoho", description: "Authorised reseller of Zoho Workplace (mail, meeting).", url: "https://www.zoho.com/workplace/" },
    ],
  },
  fr: {
    history: [
      "Adibone Technology Services a été créée en 2019 à Colombes, près de Paris. Elle conseille les banques, les acteurs du paiement et les organisations réglementées sur l'IA, la conformité et la sécurité des données.",
      "Adibone Technology Services Africa, basée au Cameroun, apporte des services numériques clés en main aux entreprises africaines, avec une équipe sur place.",
    ],
    partners: [{ name: "Zoho", description: "Revendeur agréé Zoho Workplace (mail, visio).", url: "https://www.zoho.com/fr/workplace/" }],
  },
  es: {
    history: [
      "Adibone Technology Services se fundó en 2019 en Colombes, cerca de París. Asesora a bancos, actores de pagos y organizaciones reguladas en IA, cumplimiento y seguridad de datos.",
      "Adibone Technology Services Africa, con sede en Camerún, ofrece servicios digitales llave en mano a las empresas africanas, con un equipo local.",
    ],
    partners: [
      {
        name: "Zoho",
        description: "Revendedor autorizado de Zoho Workplace (correo, reuniones).",
        url: "https://www.zoho.com/es-xl/workplace/",
      },
    ],
  },
};

export const leaders = [{ name: "Eric Pauwawe", role: "CEO" }];
