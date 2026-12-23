import type { Locale } from "@/i18n/config";

// "Mobile apps" section of the Custom development expertise page: what we build, not client
// references (none are published yet). Draft written on 2026-12-23, to be validated by the CEO.
type MobileContent = { title: string; intro: string; items: { title: string; text: string }[] };

export const mobileUseCases: Record<Locale, MobileContent> = {
  fr: {
    title: "Applications mobiles : ce que nous construisons",
    intro: "Des applications iOS et Android pensées pour vos usages réels, y compris là où le réseau est faible.",
    items: [
      {
        title: "Paiement Mobile Money",
        text: "Encaissement par MTN Mobile Money et Orange Money directement dans votre application, relié à votre gestion.",
      },
      {
        title: "Applications terrain",
        text: "Collecte de données, inspections, photos et signatures pour vos équipes sur site, synchronisées dès que le réseau revient.",
      },
      {
        title: "Espace client",
        text: "Commandes, suivi de dossier, factures et notifications : vos clients vous retrouvent depuis leur téléphone.",
      },
      {
        title: "Outils internes",
        text: "Validation de demandes, planning et tableaux de bord : vos collaborateurs avancent où qu'ils soient.",
      },
    ],
  },
  en: {
    title: "Mobile apps: what we build",
    intro: "iOS and Android apps designed for how you actually work, including where the network is weak.",
    items: [
      {
        title: "Mobile Money payments",
        text: "MTN Mobile Money and Orange Money payments right inside your app, connected to your back office.",
      },
      {
        title: "Field apps",
        text: "Data collection, inspections, photos and signatures for on-site teams, synced as soon as the network is back.",
      },
      {
        title: "Customer portal",
        text: "Orders, case tracking, invoices and notifications: your customers reach you from their phone.",
      },
      {
        title: "Internal tools",
        text: "Request approvals, scheduling and dashboards: your staff keep moving wherever they are.",
      },
    ],
  },
  es: {
    title: "Aplicaciones móviles: lo que construimos",
    intro: "Aplicaciones iOS y Android pensadas para su uso real, incluso donde la red es débil.",
    items: [
      {
        title: "Pagos Mobile Money",
        text: "Cobros con MTN Mobile Money y Orange Money directamente en su aplicación, conectados a su gestión.",
      },
      {
        title: "Aplicaciones de campo",
        text: "Recogida de datos, inspecciones, fotos y firmas para sus equipos en el terreno, sincronizadas en cuanto vuelve la red.",
      },
      {
        title: "Espacio cliente",
        text: "Pedidos, seguimiento de expedientes, facturas y notificaciones: sus clientes le encuentran desde su teléfono.",
      },
      {
        title: "Herramientas internas",
        text: "Validación de solicitudes, planificación y paneles: sus equipos avanzan estén donde estén.",
      },
    ],
  },
};
