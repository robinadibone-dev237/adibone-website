import type { Entity } from "./entity";
import { sanityFetch } from "@/sanity/client";
import { settingsQuery } from "@/sanity/queries";

// Contact and legal details of each entity. Sanity "Entity settings" wins field by field;
// these fallbacks come from the old site (adibone-ts.com, 16 Dec 2026).
export type EntityInfo = {
  legalName: string;
  addressLines: string[];
  country: string;
  phones: string[];
  email?: string;
  whatsapp?: string;
  currency?: string;
  paymentMethods?: string[];
  legalForm?: string;
  shareCapital?: string;
  registration?: string;
  vatNumber?: string;
  publicationDirector?: string;
  /** Office position for the Contact page map. */
  geo?: { lat: number; lng: number };
};

export const entityFallbacks: Record<Entity, EntityInfo> = {
  france: {
    legalName: "Adibone Technology Services",
    addressLines: ["46 rue de l'Égalité", "92700 Colombes"],
    country: "France",
    phones: ["+33 1 47 82 77 87", "+33 6 02 48 98 21"],
    email: "contact@adibone-ts.com",
    currency: "EUR",
    publicationDirector: "Eric Pauwawe",
    // Rue de l'Égalité, Colombes (OpenStreetMap). Can be refined in Sanity (Entity settings > location).
    geo: { lat: 48.92154, lng: 2.24187 },
  },
  africa: {
    legalName: "Adibone Technology Services Africa",
    // Robin, 2026-12-29: the office is in Bonamoussadi, Douala. Same values as in Sanity.
    addressLines: ["Bonamoussadi", "Douala"],
    country: "Cameroun",
    phones: ["+237 6 96 83 08 89", "+237 6 96 81 77 65"],
    // Bonamoussadi (OpenStreetMap). Can be refined in Sanity (Entity settings > location).
    geo: { lat: 4.09435, lng: 9.73937 },
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_AFRICA || undefined,
    currency: "XAF",
    paymentMethods: ["Orange Money"],
    publicationDirector: "Eric Pauwawe",
  },
};

type SanitySettings = Partial<{
  legalName: string;
  address: string;
  phones: string[];
  email: string;
  whatsapp: string;
  currency: string;
  paymentMethods: string[];
  legalForm: string;
  shareCapital: string;
  registration: string;
  vatNumber: string;
  publicationDirector: string;
  location: { lat?: number; lng?: number };
}> | null;

export async function getEntityInfo(entity: Entity): Promise<EntityInfo> {
  const s = await sanityFetch<SanitySettings>(settingsQuery, { entity }, null);
  const base = entityFallbacks[entity];
  if (!s) return base;
  const pick = <K extends keyof EntityInfo>(key: K, value: EntityInfo[K] | undefined) =>
    value !== undefined && value !== null && value !== "" && !(Array.isArray(value) && !value.length) ? value : base[key];
  return {
    ...base,
    legalName: pick("legalName", s.legalName) as string,
    addressLines: s.address
      ? s.address
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean)
      : base.addressLines,
    phones: pick("phones", s.phones) as string[],
    email: pick("email", s.email),
    whatsapp: pick("whatsapp", s.whatsapp),
    currency: pick("currency", s.currency),
    paymentMethods: pick("paymentMethods", s.paymentMethods),
    legalForm: pick("legalForm", s.legalForm),
    shareCapital: pick("shareCapital", s.shareCapital),
    registration: pick("registration", s.registration),
    vatNumber: pick("vatNumber", s.vatNumber),
    publicationDirector: pick("publicationDirector", s.publicationDirector),
    geo:
      typeof s.location?.lat === "number" && typeof s.location?.lng === "number" ? { lat: s.location.lat, lng: s.location.lng } : base.geo,
  };
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function whatsappHref(number: string, text?: string): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
