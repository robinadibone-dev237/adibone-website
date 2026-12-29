import type { Locale } from "@/i18n/config";

// Home page blocks added after the equatorial-os.com review: "about" teaser, FAQ, final call to action.
// Only facts already stated elsewhere on the site (about page, menu, entity settings).
// FAQ answers must be validated by management before go-live.

type HomeExtra = {
  about: {
    eyebrow: string;
    title: string;
    text: string;
    points: string[];
    badgeYear: string;
    badgeText: string;
    link: string;
    photoAlt: string;
    partnerLabel: string;
  };
  faq: { eyebrow: string; title: string; text: string; cta: string; items: { q: string; a: string }[] };
  final: { title: string; highlight: string; text: string };
  // France / Africa block: map, tabs and contact card (EntityLocator).
  locator: {
    tabs: { france: string; africa: string };
    map: string;
    address: string;
    phone: string;
    hours: string;
    localTime: string;
    open: string;
    closed: string;
  };
  footerWatermark: string;
  // Scrolling keyword strip (services and standards Adibone works with).
  marquee: string[];
  // How we work: four generic steps (no client or figure claims).
  method: { eyebrow: string; title: string; steps: { title: string; text: string }[] };
  // Hero slides 2 and 3, adapted from the old site's slider (slide 1 is the main positioning, from the dictionary/Sanity).
  slides: { eyebrow: string; title: string; text: string; cta: string }[];
  carousel: { label: string; prev: string; next: string; pause: string };
  // Tag on the newest article of the "latest articles" block.
  featured: string;
};

export const homeExtra: Record<Locale, HomeExtra> = {
  fr: {
    about: {
      eyebrow: "À propos d'Adibone",
      title: "Des experts du numérique en France et en Afrique depuis 2019",
      text: "Adibone Technology Services conseille les banques, les acteurs du paiement et les organisations réglementées sur l'IA, la conformité et la sécurité des données. Son entité Africa, basée au Cameroun, apporte des services numériques clés en main aux entreprises africaines.",
      points: [
        "Intégration de l'IA et conformité réglementaire (AI Act, DORA, RGPD)",
        "Sécurité des paiements et des données",
        "Une équipe en France et une équipe au Cameroun",
        "Revendeur agréé Zoho Workplace",
      ],
      badgeYear: "Depuis 2019",
      badgeText: "Colombes, France · Cameroun",
      link: "En savoir plus sur Adibone",
      photoAlt: "Eric Pauwawe, CEO d'Adibone Technology Services",
      partnerLabel: "Partenaire",
    },
    faq: {
      eyebrow: "FAQ",
      title: "Vos questions, nos réponses",
      text: "Vous ne trouvez pas votre réponse ? Notre équipe vous répond directement.",
      cta: "Contacter l'équipe",
      items: [
        {
          q: "Où êtes-vous situés ?",
          a: "Adibone Technology Services est basée au 46 rue de l'Égalité à Colombes (92), près de Paris. Adibone Technology Services Africa est basée au Cameroun.",
        },
        {
          q: "Intervenez-vous en Afrique ?",
          a: "Oui. Notre entité Adibone Technology Services Africa accompagne les entreprises africaines avec une équipe sur place.",
        },
        {
          q: "Quels secteurs accompagnez-vous ?",
          a: "Principalement les banques et les acteurs du paiement, les entreprises et PME, ainsi que le secteur public, les ambassades et les ONG.",
        },
        {
          q: "Comment se passe une demande de devis ?",
          a: "Décrivez votre besoin dans le formulaire de contact : l'expert concerné revient vers vous. Vous pouvez aussi nous appeler ou nous écrire directement.",
        },
        {
          q: "Êtes-vous revendeur Zoho ?",
          a: "Oui, Adibone est revendeur agréé Zoho Workplace (messagerie, visioconférence) et accompagne sa mise en place.",
        },
      ],
    },
    final: {
      title: "Prêt à lancer votre projet ?",
      highlight: "Parlons-en.",
      text: "Décrivez-nous votre besoin, un expert revient vers vous.",
    },
    locator: {
      tabs: { france: "France", africa: "Afrique" },
      map: "Carte de l'Europe et de l'Afrique : la France et le Cameroun, où se trouvent les deux entités d'Adibone",
      address: "Adresse",
      phone: "Téléphone",
      hours: "Horaires",
      localTime: "Heure locale",
      open: "Ouvert maintenant",
      closed: "Fermé pour le moment",
    },
    footerWatermark: "depuis 2019",
    method: {
      eyebrow: "Notre méthode",
      title: "Quatre étapes, un seul interlocuteur",
      steps: [
        { title: "Écoute", text: "Nous analysons votre contexte, vos contraintes réglementaires et vos objectifs." },
        { title: "Conception", text: "Nous proposons une solution claire, chiffrée et adaptée à votre organisation." },
        { title: "Réalisation", text: "Nos équipes mettent en œuvre, testent et sécurisent la solution." },
        { title: "Suivi", text: "Nous restons à vos côtés : support, maintenance et amélioration continue." },
      ],
    },
    slides: [
      {
        eyebrow: "Espace de travail et cloud",
        title: "Faites le pas : le cloud est là.",
        text: "Construisez l'avenir avec des outils plus rapides, plus performants et sécurisés : messagerie, visioconférence, hébergement.",
        cta: "Découvrir l'offre cloud",
      },
      {
        eyebrow: "Développement sur mesure",
        title: "Faites-vous valoir sur le marché.",
        text: "Applications web et mobiles, outils métier et sites internet, conçus pour vous démarquer.",
        cta: "Découvrir l'offre",
      },
    ],
    carousel: { label: "À la une", prev: "Diapositive précédente", next: "Diapositive suivante", pause: "Mettre en pause" },
    featured: "À la une",
    marquee: [
      "IA et conformité",
      "AI Act",
      "DORA",
      "RGPD",
      "Paiements",
      "Swift & SEPA",
      "Cybersécurité",
      "Cloud",
      "Zoho Workplace",
      "DevSecOps",
      "Infogérance",
      "Développement sur mesure",
    ],
  },
  en: {
    about: {
      eyebrow: "About Adibone",
      title: "Digital experts in France and Africa since 2019",
      text: "Adibone Technology Services advises banks, payment players and regulated organisations on AI, compliance and data security. Its Africa entity, based in Cameroon, delivers turnkey digital services to African businesses.",
      points: [
        "AI integration and regulatory compliance (AI Act, DORA, GDPR)",
        "Payment and data security",
        "One team in France, one team in Cameroon",
        "Authorised Zoho Workplace reseller",
      ],
      badgeYear: "Since 2019",
      badgeText: "Colombes, France · Cameroon",
      link: "More about Adibone",
      photoAlt: "Eric Pauwawe, CEO of Adibone Technology Services",
      partnerLabel: "Partner",
    },
    faq: {
      eyebrow: "FAQ",
      title: "Your questions, answered",
      text: "Can't find your answer? Our team will reply directly.",
      cta: "Contact the team",
      items: [
        {
          q: "Where are you based?",
          a: "Adibone Technology Services is based at 46 rue de l'Égalité in Colombes, near Paris, France. Adibone Technology Services Africa is based in Cameroon.",
        },
        {
          q: "Do you work in Africa?",
          a: "Yes. Our entity Adibone Technology Services Africa supports African businesses with a team on site.",
        },
        {
          q: "Which sectors do you work with?",
          a: "Mainly banks and payment players, businesses and SMEs, and the public sector, embassies and NGOs.",
        },
        {
          q: "How does a quote request work?",
          a: "Describe your needs in the contact form and the relevant expert will get back to you. You can also call or email us directly.",
        },
        {
          q: "Are you a Zoho reseller?",
          a: "Yes, Adibone is an authorised Zoho Workplace reseller (mail, meetings) and helps you set it up.",
        },
      ],
    },
    final: {
      title: "Ready to start your project?",
      highlight: "Let's talk.",
      text: "Tell us what you need and an expert will get back to you.",
    },
    locator: {
      tabs: { france: "France", africa: "Africa" },
      map: "Map of Europe and Africa: France and Cameroon, where Adibone's two companies are based",
      address: "Address",
      phone: "Phone",
      hours: "Opening hours",
      localTime: "Local time",
      open: "Open now",
      closed: "Closed right now",
    },
    footerWatermark: "since 2019",
    method: {
      eyebrow: "How we work",
      title: "Four steps, one point of contact",
      steps: [
        { title: "Listen", text: "We analyse your context, your regulatory constraints and your goals." },
        { title: "Design", text: "We propose a clear, costed solution that fits your organisation." },
        { title: "Deliver", text: "Our teams build, test and secure the solution." },
        { title: "Support", text: "We stay by your side: support, maintenance and continuous improvement." },
      ],
    },
    slides: [
      {
        eyebrow: "Workspace and cloud",
        title: "Take the step: the cloud is here.",
        text: "Build the future with faster, more capable and secure tools: mail, video meetings, hosting.",
        cta: "Discover our cloud offer",
      },
      {
        eyebrow: "Custom development",
        title: "Stand out in your market.",
        text: "Web and mobile apps, business tools and websites, designed to set you apart.",
        cta: "Discover the offer",
      },
    ],
    carousel: { label: "Highlights", prev: "Previous slide", next: "Next slide", pause: "Pause" },
    featured: "Featured",
    marquee: [
      "AI and compliance",
      "AI Act",
      "DORA",
      "GDPR",
      "Payments",
      "Swift & SEPA",
      "Cybersecurity",
      "Cloud",
      "Zoho Workplace",
      "DevSecOps",
      "IT outsourcing",
      "Custom development",
    ],
  },
  es: {
    about: {
      eyebrow: "Sobre Adibone",
      title: "Expertos digitales en Francia y África desde 2019",
      text: "Adibone Technology Services asesora a bancos, actores del pago y organizaciones reguladas en IA, cumplimiento y seguridad de datos. Su entidad Africa, con sede en Camerún, ofrece servicios digitales llave en mano a las empresas africanas.",
      points: [
        "Integración de la IA y cumplimiento normativo (AI Act, DORA, RGPD)",
        "Seguridad de pagos y de datos",
        "Un equipo en Francia y otro en Camerún",
        "Distribuidor autorizado de Zoho Workplace",
      ],
      badgeYear: "Desde 2019",
      badgeText: "Colombes, Francia · Camerún",
      link: "Más sobre Adibone",
      photoAlt: "Eric Pauwawe, CEO de Adibone Technology Services",
      partnerLabel: "Socio",
    },
    faq: {
      eyebrow: "Preguntas frecuentes",
      title: "Sus preguntas, nuestras respuestas",
      text: "¿No encuentra su respuesta? Nuestro equipo le responde directamente.",
      cta: "Contactar al equipo",
      items: [
        {
          q: "¿Dónde se encuentran?",
          a: "Adibone Technology Services está en el 46 rue de l'Égalité, en Colombes, cerca de París (Francia). Adibone Technology Services Africa está en Camerún.",
        },
        {
          q: "¿Trabajan en África?",
          a: "Sí. Nuestra entidad Adibone Technology Services Africa acompaña a las empresas africanas con un equipo local.",
        },
        {
          q: "¿Con qué sectores trabajan?",
          a: "Principalmente bancos y actores del pago, empresas y pymes, y el sector público, embajadas y ONG.",
        },
        {
          q: "¿Cómo funciona una solicitud de presupuesto?",
          a: "Describa su necesidad en el formulario de contacto y el experto correspondiente le responderá. También puede llamarnos o escribirnos directamente.",
        },
        {
          q: "¿Son distribuidores de Zoho?",
          a: "Sí, Adibone es distribuidor autorizado de Zoho Workplace (correo, videoconferencia) y acompaña su implantación.",
        },
      ],
    },
    final: {
      title: "¿Listo para lanzar su proyecto?",
      highlight: "Hablemos.",
      text: "Cuéntenos lo que necesita y un experto le responderá.",
    },
    locator: {
      tabs: { france: "Francia", africa: "África" },
      map: "Mapa de Europa y África: Francia y Camerún, donde están las dos empresas de Adibone",
      address: "Dirección",
      phone: "Teléfono",
      hours: "Horario",
      localTime: "Hora local",
      open: "Abierto ahora",
      closed: "Cerrado en este momento",
    },
    footerWatermark: "desde 2019",
    method: {
      eyebrow: "Nuestro método",
      title: "Cuatro etapas, un solo interlocutor",
      steps: [
        { title: "Escucha", text: "Analizamos su contexto, sus restricciones normativas y sus objetivos." },
        { title: "Diseño", text: "Proponemos una solución clara, presupuestada y adaptada a su organización." },
        { title: "Ejecución", text: "Nuestros equipos implementan, prueban y aseguran la solución." },
        { title: "Seguimiento", text: "Seguimos a su lado: soporte, mantenimiento y mejora continua." },
      ],
    },
    slides: [
      {
        eyebrow: "Espacio de trabajo y nube",
        title: "Dé el paso: la nube ya está aquí.",
        text: "Construya el futuro con herramientas más rápidas, eficaces y seguras: correo, videoconferencia, alojamiento.",
        cta: "Descubrir la oferta nube",
      },
      {
        eyebrow: "Desarrollo a medida",
        title: "Destaque en su mercado.",
        text: "Aplicaciones web y móviles, herramientas de negocio y sitios web, diseñados para diferenciarle.",
        cta: "Descubrir la oferta",
      },
    ],
    carousel: { label: "Destacados", prev: "Diapositiva anterior", next: "Diapositiva siguiente", pause: "Pausar" },
    featured: "Destacado",
    marquee: [
      "IA y cumplimiento",
      "AI Act",
      "DORA",
      "RGPD",
      "Pagos",
      "Swift & SEPA",
      "Ciberseguridad",
      "Nube",
      "Zoho Workplace",
      "DevSecOps",
      "Externalización IT",
      "Desarrollo a medida",
    ],
  },
};
