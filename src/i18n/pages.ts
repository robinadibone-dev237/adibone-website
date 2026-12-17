import type { Locale } from "./config";

// Interface strings for forms, Contact, About, Careers, legal pages, filters and the
// audience-measurement notice. Long page copy (history, legal texts) lives in Sanity,
// with fallbacks in src/lib/legal-content.ts and src/lib/about-content.ts.
const strings = {
  en: {
    form: {
      required: "Required fields are marked with *",
      name: "Full name", email: "Professional email", emailPlain: "Email", company: "Company", phone: "Phone", country: "Country",
      service: "Service", servicePlaceholder: "Choose a service", serviceOther: "Other / not sure yet",
      budget: "Indicative budget", budgetPlaceholder: "Choose a range", budgetUnknown: "I don't know yet",
      message: "Your project", messageHint: "Context, goals, deadline… a few lines are enough.",
      consent: "I agree that Adibone uses this information to answer my request.",
      privacy: "Privacy policy",
      send: "Send my request", sending: "Sending…",
      successTitle: "Thank you, your request has been sent.",
      demoNote: "Demo mode: no email was actually sent.",
      successText: "An expert will get back to you shortly. Check your inbox, including the spam folder.",
      another: "Send another request",
      errors: {
        required: "This field is required.", email: "Please enter a valid email address.",
        "file-type": "Accepted formats: PDF, DOC, DOCX.", "file-size": "The file must not exceed 5 MB.",
        summary: "Please correct the highlighted fields.", "rate-limit": "Too many attempts. Please try again in a few minutes.",
        send: "The message could not be sent. Please try again or write to us directly.", network: "Connection problem. Please try again.",
      },
      linkedin: "LinkedIn profile", cv: "CV", cvHint: "PDF, DOC or DOCX, 5 MB max.", cvChoose: "Choose a file", cvDrop: "or drop it here",
      motivation: "Message", applyTitle: "Apply for this job", spontaneousTitle: "Spontaneous application",
      applySend: "Send my application", applySuccess: "Thank you, your application has been sent.",
      applySuccessText: "We read every application and reply within a few weeks.",
    },
    contact: {
      eyebrow: "Contact", title: "Let's talk about your project",
      lead: "Tell us about your needs and the right expert will get back to you. You can also call us or write to us directly.",
      formTitle: "Request a quote", coordinates: "Our offices", byPhone: "Phone", byEmail: "Email", hours: "Opening hours",
      whatsapp: "Chat on WhatsApp", detailsSoon: "Contact details coming soon.", payment: "Payment methods",
    },
    whatsapp: { label: "Chat with us on WhatsApp", text: "Hello Adibone, I would like some information." },
    about: {
      eyebrow: "About", title: "Adibone Technology Services",
      lead: "An IT consulting and digital services company founded in 2019, with teams in France and in Cameroon.",
      history: "History", leadership: "Leadership", partners: "Partners", values: "What drives us",
    },
    careers: {
      eyebrow: "Careers", title: "Join Adibone",
      lead: "Consultants, developers, engineers: we recruit in France and in Africa.",
      france: "Jobs in France", africa: "Jobs in Africa", none: "No open positions right now. Spontaneous applications are welcome.",
      view: "View the job",
    },
    legal: {
      eyebrow: "Legal", nav: "Legal pages", updated: "Last updated",
      pages: { notice: "Legal notice", privacy: "Privacy policy", cookies: "Cookies and audience measurement", accessibility: "Accessibility" },
    },
    filters: {
      label: "Filter", all: "All", service: "Service", industry: "Industry", country: "Country", category: "Category",
      resultOne: "1 result", resultMany: "{n} results", reset: "Reset filters", empty: "No result for these filters.",
    },
    categories: { "ai-banking": "AI in banking", compliance: "Compliance", "digital-africa": "Digital Africa", "company-news": "Company news" },
    listing: {
      expertise: "Six service lines to design, secure and run your information system.",
      industries: "Our offers adapted to the constraints of each sector.",
      insights: "Analyses and news from our experts.",
      stories: "Projects delivered for our clients, published with their approval.",
      emptyStories: "Our first client stories are being approved by our clients and will be published soon.",
      emptyInsights: "Our first articles are coming soon.",
    },
    notice: {
      text: "This site uses no advertising cookies. We measure audience anonymously, without cookies.",
      more: "Learn more", optOut: "Opt out of audience measurement", ok: "OK",
      optedOut: "You are opted out of audience measurement.", optIn: "Allow audience measurement again", settings: "Cookies",
    },
  },
  fr: {
    form: {
      required: "Les champs obligatoires sont marqués d'un *",
      name: "Nom et prénom", email: "Email professionnel", emailPlain: "Email", company: "Société", phone: "Téléphone", country: "Pays",
      service: "Service", servicePlaceholder: "Choisissez un service", serviceOther: "Autre / je ne sais pas encore",
      budget: "Budget indicatif", budgetPlaceholder: "Choisissez une fourchette", budgetUnknown: "Je ne sais pas encore",
      message: "Votre projet", messageHint: "Contexte, objectifs, échéance… quelques lignes suffisent.",
      consent: "J'accepte qu'Adibone utilise ces informations pour répondre à ma demande.",
      privacy: "Politique de confidentialité",
      send: "Envoyer ma demande", sending: "Envoi en cours…",
      successTitle: "Merci, votre demande a bien été envoyée.",
      demoNote: "Mode démo : aucun email n''a réellement été envoyé.",
      successText: "Un expert revient vers vous rapidement. Pensez à vérifier vos courriers indésirables.",
      another: "Envoyer une autre demande",
      errors: {
        required: "Ce champ est obligatoire.", email: "Saisissez une adresse email valide.",
        "file-type": "Formats acceptés : PDF, DOC, DOCX.", "file-size": "Le fichier ne doit pas dépasser 5 Mo.",
        summary: "Corrigez les champs signalés.", "rate-limit": "Trop de tentatives. Réessayez dans quelques minutes.",
        send: "Le message n'a pas pu être envoyé. Réessayez ou écrivez-nous directement.", network: "Problème de connexion. Réessayez.",
      },
      linkedin: "Profil LinkedIn", cv: "CV", cvHint: "PDF, DOC ou DOCX, 5 Mo maximum.", cvChoose: "Choisir un fichier", cvDrop: "ou déposez-le ici",
      motivation: "Message", applyTitle: "Postuler à cette offre", spontaneousTitle: "Candidature spontanée",
      applySend: "Envoyer ma candidature", applySuccess: "Merci, votre candidature a bien été envoyée.",
      applySuccessText: "Nous lisons chaque candidature et répondons sous quelques semaines.",
    },
    contact: {
      eyebrow: "Contact", title: "Parlons de votre projet",
      lead: "Décrivez-nous votre besoin, l'expert concerné revient vers vous. Vous pouvez aussi nous appeler ou nous écrire directement.",
      formTitle: "Demander un devis", coordinates: "Nos bureaux", byPhone: "Téléphone", byEmail: "Email", hours: "Horaires",
      whatsapp: "Écrire sur WhatsApp", detailsSoon: "Coordonnées bientôt disponibles.", payment: "Moyens de paiement",
    },
    whatsapp: { label: "Discuter avec nous sur WhatsApp", text: "Bonjour Adibone, je souhaite avoir des informations." },
    about: {
      eyebrow: "À propos", title: "Adibone Technology Services",
      lead: "Une société de conseil IT et de services numériques créée en 2019, avec des équipes en France et au Cameroun.",
      history: "Histoire", leadership: "Direction", partners: "Partenaires", values: "Ce qui nous anime",
    },
    careers: {
      eyebrow: "Carrières", title: "Rejoindre Adibone",
      lead: "Consultants, développeurs, ingénieurs : nous recrutons en France et en Afrique.",
      france: "Offres en France", africa: "Offres en Afrique", none: "Aucun poste ouvert pour le moment. Les candidatures spontanées sont les bienvenues.",
      view: "Voir l'offre",
    },
    legal: {
      eyebrow: "Informations légales", nav: "Pages légales", updated: "Dernière mise à jour",
      pages: { notice: "Mentions légales", privacy: "Politique de confidentialité", cookies: "Cookies et mesure d'audience", accessibility: "Accessibilité" },
    },
    filters: {
      label: "Filtrer", all: "Tous", service: "Service", industry: "Secteur", country: "Pays", category: "Catégorie",
      resultOne: "{n} résultat", resultMany: "{n} résultats", reset: "Réinitialiser les filtres", empty: "Aucun résultat pour ces filtres.",
    },
    categories: { "ai-banking": "IA dans la banque", compliance: "Conformité", "digital-africa": "Numérique en Afrique", "company-news": "Vie de l'entreprise" },
    listing: {
      expertise: "Six lignes de service pour concevoir, sécuriser et exploiter votre système d'information.",
      industries: "Nos offres adaptées aux contraintes de chaque secteur.",
      insights: "Analyses et actualités de nos experts.",
      stories: "Des projets réalisés pour nos clients, publiés avec leur accord.",
      emptyStories: "Nos premières références sont en cours de validation par nos clients et seront publiées prochainement.",
      emptyInsights: "Nos premiers articles arrivent bientôt.",
    },
    notice: {
      text: "Ce site n'utilise aucun cookie publicitaire. Nous mesurons l'audience de façon anonyme, sans cookie.",
      more: "En savoir plus", optOut: "Refuser la mesure d'audience", ok: "OK",
      optedOut: "Vous êtes exclu de la mesure d'audience.", optIn: "Accepter à nouveau la mesure d'audience", settings: "Cookies",
    },
  },
  es: {
    form: {
      required: "Los campos obligatorios están marcados con *",
      name: "Nombre y apellidos", email: "Correo profesional", emailPlain: "Correo electrónico", company: "Empresa", phone: "Teléfono", country: "País",
      service: "Servicio", servicePlaceholder: "Elija un servicio", serviceOther: "Otro / aún no lo sé",
      budget: "Presupuesto orientativo", budgetPlaceholder: "Elija un rango", budgetUnknown: "Aún no lo sé",
      message: "Su proyecto", messageHint: "Contexto, objetivos, plazo… unas líneas son suficientes.",
      consent: "Acepto que Adibone utilice esta información para responder a mi solicitud.",
      privacy: "Política de privacidad",
      send: "Enviar mi solicitud", sending: "Enviando…",
      successTitle: "Gracias, su solicitud ha sido enviada.",
      demoNote: "Modo demo: no se ha enviado ningún correo.",
      successText: "Un experto se pondrá en contacto con usted en breve. Revise también la carpeta de spam.",
      another: "Enviar otra solicitud",
      errors: {
        required: "Este campo es obligatorio.", email: "Introduzca un correo electrónico válido.",
        "file-type": "Formatos aceptados: PDF, DOC, DOCX.", "file-size": "El archivo no debe superar 5 MB.",
        summary: "Corrija los campos señalados.", "rate-limit": "Demasiados intentos. Inténtelo de nuevo en unos minutos.",
        send: "No se pudo enviar el mensaje. Inténtelo de nuevo o escríbanos directamente.", network: "Problema de conexión. Inténtelo de nuevo.",
      },
      linkedin: "Perfil de LinkedIn", cv: "CV", cvHint: "PDF, DOC o DOCX, 5 MB como máximo.", cvChoose: "Elegir un archivo", cvDrop: "o suéltelo aquí",
      motivation: "Mensaje", applyTitle: "Postularse a esta oferta", spontaneousTitle: "Candidatura espontánea",
      applySend: "Enviar mi candidatura", applySuccess: "Gracias, su candidatura ha sido enviada.",
      applySuccessText: "Leemos todas las candidaturas y respondemos en unas semanas.",
    },
    contact: {
      eyebrow: "Contacto", title: "Hablemos de su proyecto",
      lead: "Cuéntenos lo que necesita y el experto adecuado se pondrá en contacto con usted. También puede llamarnos o escribirnos directamente.",
      formTitle: "Solicitar presupuesto", coordinates: "Nuestras oficinas", byPhone: "Teléfono", byEmail: "Correo", hours: "Horario",
      whatsapp: "Escribir por WhatsApp", detailsSoon: "Datos de contacto disponibles próximamente.", payment: "Medios de pago",
    },
    whatsapp: { label: "Hable con nosotros por WhatsApp", text: "Hola Adibone, quisiera recibir información." },
    about: {
      eyebrow: "Quiénes somos", title: "Adibone Technology Services",
      lead: "Una empresa de consultoría TI y servicios digitales fundada en 2019, con equipos en Francia y en Camerún.",
      history: "Historia", leadership: "Dirección", partners: "Socios", values: "Lo que nos mueve",
    },
    careers: {
      eyebrow: "Empleo", title: "Únase a Adibone",
      lead: "Consultores, desarrolladores, ingenieros: contratamos en Francia y en África.",
      france: "Empleo en Francia", africa: "Empleo en África", none: "No hay puestos abiertos por el momento. Las candidaturas espontáneas son bienvenidas.",
      view: "Ver la oferta",
    },
    legal: {
      eyebrow: "Información legal", nav: "Páginas legales", updated: "Última actualización",
      pages: { notice: "Aviso legal", privacy: "Política de privacidad", cookies: "Cookies y medición de audiencia", accessibility: "Accesibilidad" },
    },
    filters: {
      label: "Filtrar", all: "Todos", service: "Servicio", industry: "Sector", country: "País", category: "Categoría",
      resultOne: "1 resultado", resultMany: "{n} resultados", reset: "Restablecer filtros", empty: "Ningún resultado para estos filtros.",
    },
    categories: { "ai-banking": "IA en la banca", compliance: "Cumplimiento", "digital-africa": "África digital", "company-news": "Noticias de la empresa" },
    listing: {
      expertise: "Seis líneas de servicio para diseñar, proteger y operar su sistema de información.",
      industries: "Nuestras ofertas adaptadas a las limitaciones de cada sector.",
      insights: "Análisis y noticias de nuestros expertos.",
      stories: "Proyectos realizados para nuestros clientes, publicados con su consentimiento.",
      emptyStories: "Nuestros primeros casos están siendo validados por nuestros clientes y se publicarán próximamente.",
      emptyInsights: "Nuestros primeros artículos llegarán pronto.",
    },
    notice: {
      text: "Este sitio no utiliza cookies publicitarias. Medimos la audiencia de forma anónima, sin cookies.",
      more: "Más información", optOut: "Rechazar la medición de audiencia", ok: "OK",
      optedOut: "Está excluido de la medición de audiencia.", optIn: "Volver a aceptar la medición de audiencia", settings: "Cookies",
    },
  },
} as const;

export type PageStrings = (typeof strings)[Locale];
export type FormStrings = PageStrings["form"];
export type ErrorCode = keyof FormStrings["errors"];

export function getPageStrings(locale: Locale): PageStrings {
  return strings[locale];
}

// Budget ranges in the entity's currency (EUR for France, XAF for Africa).
export function budgetOptions(currency: string | undefined): string[] {
  return currency === "XAF"
    ? ["< 3 M FCFA", "3 – 15 M FCFA", "15 – 35 M FCFA", "> 35 M FCFA"]
    : ["< 5 k€", "5 – 20 k€", "20 – 50 k€", "> 50 k€"];
}
