import type { Locale } from "@/i18n/config";

// "Our team" and "Who is Eric Pauwawe?" sections, taken from the old site (adibone-ts.com home and
// "Qui sommes-nous" pages, December 2026) and rewritten. To be validated by management.
// NB: the old site says "created in 2014, based in Yaoundé"; the new site says 2019 / Colombes: to settle.

type People = {
  team: {
    eyebrow: string;
    title: string;
    text: string;
    values: { title: string; text: string }[];
    photoAlt: string;
    badge: string;
    link: string;
  };
  ceo: {
    eyebrow: string;
    title: string;
    role: string;
    paragraphs: string[];
    facts: { label: string; value: string }[];
    // Titles of the first three items of the CEO list: the two paragraphs, then the facts.
    topics: [string, string, string];
    promiseLabel: string;
    promise: string;
    cta: string;
    photoAlt: string;
  };
};

export const peopleContent: Record<Locale, People> = {
  fr: {
    team: {
      eyebrow: "Notre équipe",
      title: "Une équipe experte, jeune et dynamique",
      text: "Adibone réunit des programmeurs et des intégrateurs web expérimentés et passionnés, ainsi que des chefs de projet soucieux du détail et de la satisfaction totale de nos clients et partenaires. Nos membres viennent d'horizons divers, avec des compétences complémentaires.",
      values: [
        { title: "Responsabilité et efficacité", text: "La satisfaction du client reste notre priorité." },
        { title: "Qualité / coût", text: "Nous restons accessibles et flexibles pour tout type de projet." },
      ],
      photoAlt: "Eric Pauwawe, un trophée à la main, entouré de collègues",
      badge: "France · Cameroun",
      link: "En savoir plus sur Adibone",
    },
    ceo: {
      eyebrow: "Direction",
      title: "Qui est Eric Pauwawe ?",
      role: "CEO d'Adibone Technology Services",
      paragraphs: [
        "Ingénieur logiciel et développeur de formation, Eric Pauwawe dirige Adibone Technology Services.",
        "Il accompagne les banques, les acteurs du paiement et les entreprises, en France comme en Afrique, avec une conviction : mettre des solutions innovantes, à la pointe de la technologie, au service de chaque client.",
      ],
      facts: [
        { label: "Fonction", value: "CEO" },
        { label: "Profession", value: "Ingénieur logiciel / développeur" },
      ],
      topics: ["Son parcours", "Sa mission", "Fonction et profession"],
      promiseLabel: "Notre promesse",
      promise: "Vous accompagner à chaque étape de votre projet, pas à pas, en vous garantissant la qualité des prestations.",
      cta: "Échanger avec nous",
      photoAlt: "Portrait d'Eric Pauwawe, CEO d'Adibone Technology Services",
    },
  },
  en: {
    team: {
      eyebrow: "Our team",
      title: "An expert, young and dynamic team",
      text: "Adibone brings together experienced, passionate developers and web integrators, and project managers who care about detail and about the full satisfaction of our clients and partners. Our people come from varied backgrounds, with complementary skills.",
      values: [
        { title: "Responsibility and efficiency", text: "Client satisfaction remains our priority." },
        { title: "Quality / cost", text: "We stay approachable and flexible for every kind of project." },
      ],
      photoAlt: "Eric Pauwawe holding a trophy, surrounded by colleagues",
      badge: "France · Cameroon",
      link: "More about Adibone",
    },
    ceo: {
      eyebrow: "Leadership",
      title: "Who is Eric Pauwawe?",
      role: "CEO of Adibone Technology Services",
      paragraphs: [
        "A software engineer and developer by training, Eric Pauwawe leads Adibone Technology Services.",
        "He supports banks, payment players and businesses, in France and in Africa, with one conviction: putting innovative, cutting-edge solutions at the service of every client.",
      ],
      facts: [
        { label: "Role", value: "CEO" },
        { label: "Profession", value: "Software engineer / developer" },
      ],
      topics: ["Background", "Mission", "Role and profession"],
      promiseLabel: "Our promise",
      promise: "Supporting you at every step of your project, one step at a time, with guaranteed quality of service.",
      cta: "Talk to us",
      photoAlt: "Portrait of Eric Pauwawe, CEO of Adibone Technology Services",
    },
  },
  es: {
    team: {
      eyebrow: "Nuestro equipo",
      title: "Un equipo experto, joven y dinámico",
      text: "Adibone reúne a programadores e integradores web experimentados y apasionados, y a jefes de proyecto atentos al detalle y a la plena satisfacción de nuestros clientes y socios. Nuestros miembros proceden de horizontes diversos, con competencias complementarias.",
      values: [
        { title: "Responsabilidad y eficacia", text: "La satisfacción del cliente sigue siendo nuestra prioridad." },
        { title: "Calidad / coste", text: "Seguimos siendo accesibles y flexibles para todo tipo de proyecto." },
      ],
      photoAlt: "Eric Pauwawe con un trofeo en la mano, rodeado de colegas",
      badge: "Francia · Camerún",
      link: "Más sobre Adibone",
    },
    ceo: {
      eyebrow: "Dirección",
      title: "¿Quién es Eric Pauwawe?",
      role: "CEO de Adibone Technology Services",
      paragraphs: [
        "Ingeniero de software y desarrollador de formación, Eric Pauwawe dirige Adibone Technology Services.",
        "Acompaña a bancos, actores del pago y empresas, en Francia y en África, con una convicción: poner soluciones innovadoras y de vanguardia al servicio de cada cliente.",
      ],
      facts: [
        { label: "Cargo", value: "CEO" },
        { label: "Profesión", value: "Ingeniero de software / desarrollador" },
      ],
      topics: ["Trayectoria", "Misión", "Cargo y profesión"],
      promiseLabel: "Nuestro compromiso",
      promise: "Acompañarle en cada etapa de su proyecto, paso a paso, garantizando la calidad de nuestros servicios.",
      cta: "Hablar con nosotros",
      photoAlt: "Retrato de Eric Pauwawe, CEO de Adibone Technology Services",
    },
  },
};
