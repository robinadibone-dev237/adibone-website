import type { Locale } from "@/i18n/config";

// Fallback texts for the privacy, cookies and accessibility pages, shown until the
// CEO-validated version is published in Sanity (page types "privacy", "cookies",
// "accessibility"). They describe what this site really does; have them reviewed
// before go-live. Placeholders: {legalName}, {email}.
export type LegalText = { title: string; intro?: string; sections: { h: string; p: string[] }[] };

type Key = "privacy" | "cookies" | "accessibility";

export const legalContent: Record<Key, Record<Locale, LegalText>> = {
  privacy: {
    fr: {
      title: "Politique de confidentialité",
      intro:
        "Cette page explique quelles données personnelles ce site collecte, pourquoi, combien de temps elles sont conservées et comment exercer vos droits (RGPD).",
      sections: [
        {
          h: "Responsable du traitement",
          p: [
            "{legalName}, joignable à l'adresse {email}. Les demandes envoyées depuis africa.adibone-ts.com sont traitées par Adibone Technology Services Africa.",
          ],
        },
        {
          h: "Données collectées et finalités",
          p: [
            "Demande de devis : nom, email, société, téléphone, pays, service, budget indicatif et message. Finalité : répondre à votre demande et préparer une proposition. Base légale : mesures précontractuelles prises à votre demande.",
            "Candidature : nom, email, téléphone, profil LinkedIn, CV et message. Finalité : étudier votre candidature. Base légale : mesures précontractuelles prises à votre demande.",
            "Mesure d'audience : pages vues, adresse IP tronquée, type de navigateur, sans cookie. Finalité : connaître la fréquentation du site et l'améliorer. Base légale : intérêt légitime. Vous pouvez vous y opposer à tout moment depuis la page Cookies.",
            "Journaux techniques du serveur (adresse IP, date, page demandée). Finalité : sécurité du site. Base légale : intérêt légitime.",
          ],
        },
        {
          h: "Durées de conservation",
          p: [
            "Demandes de devis : 3 ans après le dernier contact. Candidatures : 2 ans après le dernier contact, sauf embauche. Mesure d'audience : 25 mois au plus. Journaux techniques : 12 mois.",
            "Les formulaires ne stockent rien sur le serveur du site : les informations sont transmises par email à l'équipe concernée.",
          ],
        },
        {
          h: "Destinataires",
          p: [
            "Les équipes d'Adibone chargées de votre demande, ainsi que nos sous-traitants techniques : l'hébergeur du site (OVHcloud, France) et notre prestataire de messagerie. Vos données ne sont ni vendues ni utilisées à des fins publicitaires.",
            "La carte de la page Contact est fournie par OpenStreetMap (Fondation OpenStreetMap, Royaume-Uni) : elle ne se charge que si vous cliquez sur « Afficher la carte » et reçoit alors votre adresse IP, sans cookie. Le Royaume-Uni bénéficie d'une décision d'adéquation de la Commission européenne.",
          ],
        },
        {
          h: "Transferts hors de l'Union européenne",
          p: [
            "Les demandes adressées à Adibone Technology Services Africa sont traitées au Cameroun. Ces transferts sont encadrés par des garanties appropriées au sens du RGPD.",
          ],
        },
        {
          h: "Vos droits",
          p: [
            "Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité. Écrivez-nous à {email} ; nous répondons sous un mois.",
            "Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (cnil.fr).",
          ],
        },
      ],
    },
    en: {
      title: "Privacy policy",
      intro: "This page explains which personal data this site collects, why, how long it is kept and how to exercise your rights (GDPR).",
      sections: [
        {
          h: "Data controller",
          p: [
            "{legalName}, reachable at {email}. Requests sent from africa.adibone-ts.com are handled by Adibone Technology Services Africa.",
          ],
        },
        {
          h: "Data collected and purposes",
          p: [
            "Quote request: name, email, company, phone, country, service, indicative budget and message. Purpose: answer your request and prepare a proposal. Legal basis: pre-contractual steps taken at your request.",
            "Job application: name, email, phone, LinkedIn profile, CV and message. Purpose: review your application. Legal basis: pre-contractual steps taken at your request.",
            "Audience measurement: pages viewed, truncated IP address, browser type, without cookies. Purpose: understand and improve the use of the site. Legal basis: legitimate interest. You can object at any time from the Cookies page.",
            "Server logs (IP address, date, requested page). Purpose: security of the site. Legal basis: legitimate interest.",
          ],
        },
        {
          h: "Retention periods",
          p: [
            "Quote requests: 3 years after the last contact. Applications: 2 years after the last contact, unless you are hired. Audience measurement: 25 months at most. Server logs: 12 months.",
            "The forms store nothing on the web server: the information is sent by email to the team concerned.",
          ],
        },
        {
          h: "Recipients",
          p: [
            "The Adibone teams handling your request and our technical processors: the site host (OVHcloud, France) and our email provider. Your data is never sold or used for advertising.",
            "The map on the Contact page is provided by OpenStreetMap (OpenStreetMap Foundation, United Kingdom): it only loads when you click “Show the map” and then receives your IP address, without cookies. The United Kingdom is covered by an adequacy decision of the European Commission.",
          ],
        },
        {
          h: "Transfers outside the European Union",
          p: [
            "Requests sent to Adibone Technology Services Africa are processed in Cameroon. These transfers are covered by appropriate safeguards under the GDPR.",
          ],
        },
        {
          h: "Your rights",
          p: [
            "You have the right to access, rectify, erase, restrict, object and to data portability. Write to {email}; we answer within one month.",
            "If you believe your rights are not respected, you can lodge a complaint with the CNIL (cnil.fr) or your local data protection authority.",
          ],
        },
      ],
    },
    es: {
      title: "Política de privacidad",
      intro:
        "Esta página explica qué datos personales recoge este sitio, por qué, durante cuánto tiempo se conservan y cómo ejercer sus derechos (RGPD).",
      sections: [
        {
          h: "Responsable del tratamiento",
          p: [
            "{legalName}, con quien puede contactar en {email}. Las solicitudes enviadas desde africa.adibone-ts.com las gestiona Adibone Technology Services Africa.",
          ],
        },
        {
          h: "Datos recogidos y finalidades",
          p: [
            "Solicitud de presupuesto: nombre, correo, empresa, teléfono, país, servicio, presupuesto orientativo y mensaje. Finalidad: responder a su solicitud y preparar una propuesta. Base jurídica: medidas precontractuales adoptadas a petición suya.",
            "Candidatura: nombre, correo, teléfono, perfil de LinkedIn, CV y mensaje. Finalidad: estudiar su candidatura. Base jurídica: medidas precontractuales adoptadas a petición suya.",
            "Medición de audiencia: páginas vistas, dirección IP truncada, tipo de navegador, sin cookies. Finalidad: conocer y mejorar el uso del sitio. Base jurídica: interés legítimo. Puede oponerse en cualquier momento desde la página Cookies.",
            "Registros técnicos del servidor (dirección IP, fecha, página solicitada). Finalidad: seguridad del sitio. Base jurídica: interés legítimo.",
          ],
        },
        {
          h: "Plazos de conservación",
          p: [
            "Solicitudes de presupuesto: 3 años desde el último contacto. Candidaturas: 2 años desde el último contacto, salvo contratación. Medición de audiencia: 25 meses como máximo. Registros técnicos: 12 meses.",
            "Los formularios no almacenan nada en el servidor del sitio: la información se envía por correo al equipo correspondiente.",
          ],
        },
        {
          h: "Destinatarios",
          p: [
            "Los equipos de Adibone que gestionan su solicitud y nuestros encargados técnicos: el alojamiento del sitio (OVHcloud, Francia) y nuestro proveedor de correo. Sus datos nunca se venden ni se utilizan con fines publicitarios.",
            "El mapa de la página Contacto lo proporciona OpenStreetMap (Fundación OpenStreetMap, Reino Unido): solo se carga si hace clic en «Mostrar el mapa» y entonces recibe su dirección IP, sin cookies. El Reino Unido cuenta con una decisión de adecuación de la Comisión Europea.",
          ],
        },
        {
          h: "Transferencias fuera de la Unión Europea",
          p: [
            "Las solicitudes dirigidas a Adibone Technology Services Africa se tratan en Camerún. Estas transferencias están cubiertas por garantías adecuadas en el sentido del RGPD.",
          ],
        },
        {
          h: "Sus derechos",
          p: [
            "Tiene derecho de acceso, rectificación, supresión, limitación, oposición y portabilidad. Escríbanos a {email}; respondemos en el plazo de un mes.",
            "Si considera que no se respetan sus derechos, puede presentar una reclamación ante la CNIL (cnil.fr) o la autoridad de protección de datos de su país.",
          ],
        },
      ],
    },
  },
  cookies: {
    fr: {
      title: "Cookies et mesure d'audience",
      intro:
        "Ce site n'utilise aucun cookie publicitaire ni de réseau social. Aucun consentement n'est donc demandé, conformément aux recommandations de la CNIL.",
      sections: [
        {
          h: "Cookie de langue",
          p: ["NEXT_LOCALE mémorise la langue choisie pendant 12 mois. Il est nécessaire au fonctionnement du site."],
        },
        {
          h: "Mesure d'audience sans cookie",
          p: [
            "Nous utilisons Matomo, configuré sans cookie, avec adresse IP tronquée et données conservées 25 mois au plus, hébergé pour Adibone. Ces statistiques ne servent qu'à améliorer le site et ne sont pas partagées.",
            "La mesure n'est pas effectuée si votre navigateur envoie le signal « Do Not Track » ou « Global Privacy Control ».",
          ],
        },
        {
          h: "Vous opposer à la mesure d'audience",
          p: ["Utilisez le bouton ci-dessous. Votre choix est enregistré dans votre navigateur (stockage local), sans cookie."],
        },
      ],
    },
    en: {
      title: "Cookies and audience measurement",
      intro:
        "This site uses no advertising or social network cookies. No consent is therefore requested, in line with the CNIL guidelines.",
      sections: [
        { h: "Language cookie", p: ["NEXT_LOCALE remembers the language you chose for 12 months. It is required for the site to work."] },
        {
          h: "Cookieless audience measurement",
          p: [
            "We use Matomo, configured without cookies, with truncated IP addresses and data kept 25 months at most, hosted for Adibone. These statistics are only used to improve the site and are not shared.",
            'No measurement takes place if your browser sends the "Do Not Track" or "Global Privacy Control" signal.',
          ],
        },
        {
          h: "Opt out of audience measurement",
          p: ["Use the button below. Your choice is saved in your browser (local storage), without a cookie."],
        },
      ],
    },
    es: {
      title: "Cookies y medición de audiencia",
      intro:
        "Este sitio no utiliza cookies publicitarias ni de redes sociales. Por lo tanto, no se solicita consentimiento, de acuerdo con las recomendaciones de la CNIL.",
      sections: [
        {
          h: "Cookie de idioma",
          p: ["NEXT_LOCALE recuerda el idioma elegido durante 12 meses. Es necesaria para el funcionamiento del sitio."],
        },
        {
          h: "Medición de audiencia sin cookies",
          p: [
            "Utilizamos Matomo, configurado sin cookies, con dirección IP truncada y datos conservados 25 meses como máximo, alojado para Adibone. Estas estadísticas solo sirven para mejorar el sitio y no se comparten.",
            "No se realiza ninguna medición si su navegador envía la señal «Do Not Track» o «Global Privacy Control».",
          ],
        },
        {
          h: "Oponerse a la medición de audiencia",
          p: ["Utilice el botón de abajo. Su elección se guarda en su navegador (almacenamiento local), sin cookies."],
        },
      ],
    },
  },
  accessibility: {
    fr: {
      title: "Accessibilité",
      intro: "Adibone s'engage à rendre ce site accessible à tous, y compris aux personnes en situation de handicap.",
      sections: [
        {
          h: "Objectif",
          p: [
            "Le site vise le niveau AA des règles WCAG 2.1. Un audit de conformité n'a pas encore été réalisé : le site est donc déclaré « non audité ».",
          ],
        },
        {
          h: "Mesures prises",
          p: [
            "Contrastes de couleurs vérifiés, navigation complète au clavier, lien d'évitement vers le contenu, textes alternatifs des images, formulaires avec messages d'erreur explicites, respect du réglage « réduire les animations » du système.",
          ],
        },
        {
          h: "Signaler un problème",
          p: [
            "Si vous ne parvenez pas à accéder à un contenu ou à un service, écrivez-nous à {email}. Nous vous fournirons l'information sous une autre forme et corrigerons le problème.",
          ],
        },
      ],
    },
    en: {
      title: "Accessibility",
      intro: "Adibone is committed to making this site accessible to everyone, including people with disabilities.",
      sections: [
        {
          h: "Target",
          p: [
            'The site targets level AA of WCAG 2.1. No compliance audit has been carried out yet, so the site is declared "not audited".',
          ],
        },
        {
          h: "Measures taken",
          p: [
            'Checked colour contrast, full keyboard navigation, skip link to the content, alternative text for images, forms with clear error messages, support for the system "reduce motion" setting.',
          ],
        },
        {
          h: "Report a problem",
          p: [
            "If you cannot access some content or a service, write to {email}. We will provide the information in another form and fix the problem.",
          ],
        },
      ],
    },
    es: {
      title: "Accesibilidad",
      intro: "Adibone se compromete a que este sitio sea accesible para todas las personas, incluidas las personas con discapacidad.",
      sections: [
        {
          h: "Objetivo",
          p: [
            "El sitio aspira al nivel AA de las pautas WCAG 2.1. Todavía no se ha realizado una auditoría de conformidad, por lo que el sitio se declara «no auditado».",
          ],
        },
        {
          h: "Medidas adoptadas",
          p: [
            "Contraste de colores verificado, navegación completa con teclado, enlace para saltar al contenido, textos alternativos en las imágenes, formularios con mensajes de error claros, respeto del ajuste «reducir movimiento» del sistema.",
          ],
        },
        {
          h: "Informar de un problema",
          p: [
            "Si no puede acceder a un contenido o servicio, escríbanos a {email}. Le facilitaremos la información en otro formato y corregiremos el problema.",
          ],
        },
      ],
    },
  },
};

// Legal notice labels (the values come from Entity settings).
export const noticeLabels: Record<Locale, Record<string, string>> = {
  fr: {
    title: "Mentions légales",
    publisher: "Éditeur du site",
    legalForm: "Forme juridique",
    capital: "Capital social",
    registration: "Immatriculation",
    vat: "N° de TVA intracommunautaire",
    address: "Siège",
    phone: "Téléphone",
    email: "Email",
    director: "Directeur de la publication",
    host: "Hébergement",
    ip: "Propriété intellectuelle",
    ipText:
      "L'ensemble des contenus de ce site (textes, logos, images) est la propriété d'Adibone Technology Services, sauf mention contraire. Toute reproduction sans autorisation écrite est interdite.",
  },
  en: {
    title: "Legal notice",
    publisher: "Site publisher",
    legalForm: "Legal form",
    capital: "Share capital",
    registration: "Registration",
    vat: "VAT number",
    address: "Registered office",
    phone: "Phone",
    email: "Email",
    director: "Publication director",
    host: "Hosting",
    ip: "Intellectual property",
    ipText:
      "All content on this site (texts, logos, images) is the property of Adibone Technology Services unless stated otherwise. Any reproduction without written permission is prohibited.",
  },
  es: {
    title: "Aviso legal",
    publisher: "Editor del sitio",
    legalForm: "Forma jurídica",
    capital: "Capital social",
    registration: "Registro",
    vat: "Número de IVA",
    address: "Domicilio social",
    phone: "Teléfono",
    email: "Correo",
    director: "Director de la publicación",
    host: "Alojamiento",
    ip: "Propiedad intelectual",
    ipText:
      "Todos los contenidos de este sitio (textos, logotipos, imágenes) son propiedad de Adibone Technology Services, salvo indicación contraria. Queda prohibida cualquier reproducción sin autorización escrita.",
  },
};

// The site is hosted on the OVH VPS (spec §8).
export const host = ["OVH SAS", "2 rue Kellermann, 59100 Roubaix, France", "ovhcloud.com"];

export function fill(text: string, vars: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
}
