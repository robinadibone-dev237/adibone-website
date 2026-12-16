// The two legal entities (spec §9). The entity is resolved from the host name:
// adibone-ts.com -> france, africa.adibone-ts.com -> africa.
// Pending CEO answer to question 1 (page vs sub-site); this follows the proposed option.

export const entities = ["france", "africa"] as const;
export type Entity = (typeof entities)[number];

export function isEntity(value: string | undefined): value is Entity {
  return !!value && (entities as readonly string[]).includes(value);
}

export function entityFromHost(host: string | null): Entity {
  const hostname = (host ?? "").split(":")[0].toLowerCase();
  // Works in production (africa.adibone-ts.com) and locally (africa.localhost:3000).
  return hostname.startsWith("africa.") ? "africa" : "france";
}

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://adibone-ts.com";
const africaHost = process.env.NEXT_PUBLIC_AFRICA_HOST ?? "africa.adibone-ts.com";

export function entityOrigin(entity: Entity): string {
  if (entity === "france") return siteUrl;
  const { protocol } = new URL(siteUrl);
  return `${protocol}//${africaHost}`;
}
