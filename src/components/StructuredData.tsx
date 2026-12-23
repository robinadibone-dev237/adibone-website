import logoFrance from "@/assets/brand/logo-adibone.png";
import logoAfrica from "@/assets/brand/logo-adibone-africa.png";
import type { Entity } from "@/lib/entity";
import { entityOrigin } from "@/lib/entity";
import type { EntityInfo } from "@/lib/entity-info";

// schema.org JSON-LD (spec §8 SEO). "<" is escaped so content can never close the script tag.
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

// LinkedIn is the company's only social account shown on the site.
const sameAs = ["https://www.linkedin.com/company/adibone-technology-services/"];

export function organizationLd(entity: Entity, info: EntityInfo): Record<string, unknown> {
  const url = entityOrigin(entity);
  const org: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${url}/#organization`,
    name: info.legalName,
    url,
    slogan: "Think digitally",
    logo: `${url}${(entity === "africa" ? logoAfrica : logoFrance).src}`,
    foundingDate: "2019",
    sameAs,
  };
  if (info.email) org.email = info.email;
  if (info.phones[0]) org.telephone = info.phones[0];
  if (info.addressLines.length || info.country) {
    org.address = {
      "@type": "PostalAddress",
      streetAddress: info.addressLines[0],
      addressLocality: info.addressLines[1]?.replace(/^\d+\s*/, ""),
      postalCode: info.addressLines[1]?.match(/^\d+/)?.[0],
      addressCountry: info.country === "France" ? "FR" : info.country === "Cameroun" ? "CM" : info.country,
    };
  }
  if (entity === "africa") org.parentOrganization = { "@id": `${entityOrigin("france")}/#organization` };
  return org;
}

export function articleLd(args: {
  url: string;
  title: string;
  description?: string;
  image?: string;
  published?: string;
  modified?: string;
  author?: string;
  entity: Entity;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: args.title,
    description: args.description,
    image: args.image ? [args.image] : undefined,
    datePublished: args.published,
    dateModified: args.modified ?? args.published,
    author: args.author ? { "@type": "Person", name: args.author } : { "@id": `${entityOrigin(args.entity)}/#organization` },
    publisher: { "@id": `${entityOrigin(args.entity)}/#organization` },
    mainEntityOfPage: args.url,
  };
}

const employmentTypes: Record<string, string> = { CDI: "FULL_TIME", CDD: "TEMPORARY", Freelance: "CONTRACTOR", Internship: "INTERN" };

export function jobPostingLd(args: {
  title: string;
  description: string;
  posted?: string;
  contract?: string;
  location?: string;
  entity: Entity;
  info: EntityInfo;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: args.title,
    description: args.description,
    datePosted: args.posted,
    employmentType: args.contract ? employmentTypes[args.contract] : undefined,
    hiringOrganization: { "@type": "Organization", name: args.info.legalName, sameAs: entityOrigin(args.entity) },
    jobLocation: {
      "@type": "Place",
      address: { "@type": "PostalAddress", addressLocality: args.location, addressCountry: args.entity === "africa" ? "CM" : "FR" },
    },
  };
}
