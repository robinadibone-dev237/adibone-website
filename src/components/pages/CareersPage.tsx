import Link from "next/link";
import { ApplicationForm } from "@/components/forms/ApplicationForm";
import { ArrowIcon } from "@/components/Icons";
import heroImage from "@/assets/hero/careers-code.jpg";
import { PageHero, heroImageOr, type SanityHeroImage } from "@/components/templates/shared";
import { legalPath, sectionPath, type Locale } from "@/i18n/config";
import { contractLabel } from "@/i18n/dictionary";
import { getPageStrings } from "@/i18n/pages";
import { entityOrigin, type Entity } from "@/lib/entity";
import { sanityFetch } from "@/sanity/client";
import { editAttr } from "@/sanity/edit";
import { jobsListQuery, pageQuery } from "@/sanity/queries";

type Job = { title: string; slug: string; location?: string; contract?: string; entities?: Entity[] | null };
type Page = { title?: string; intro?: string; heroImage?: SanityHeroImage } | null;

// Careers (spec §5): offers grouped by entity (menu anchors #france and #africa),
// then a spontaneous application with CV.
export async function CareersPage({ locale, entity }: { locale: Locale; entity: Entity }) {
  const s = getPageStrings(locale);
  const c = careersExtra[locale];
  // Both sites list the jobs of both entities, each list filtered on its own entity.
  const [page, france, africa] = await Promise.all([
    sanityFetch<Page>(pageQuery, { key: "careers", locale, entity }, null),
    sanityFetch<Job[]>(jobsListQuery, { locale, entity: "france" }, []),
    sanityFetch<Job[]>(jobsListQuery, { locale, entity: "africa" }, []),
  ]);
  // A job without entities shows on both lists, like everywhere else on the site.
  const groups: { id: Entity; title: string; jobs: Job[] }[] = [
    { id: "france", title: s.careers.france, jobs: france },
    { id: "africa", title: s.careers.africa, jobs: africa },
  ];
  if (entity === "africa") groups.reverse();
  // A job page only answers on the site of its own entity: a job of the other entity links to that site.
  const jobHref = (j: Job, group: Entity) => {
    const path = sectionPath(locale, "careers", j.slug);
    return !j.entities?.length || j.entities.includes(entity) ? path : `${entityOrigin(group)}${path}`;
  };

  return (
    <>
      <PageHero
        eyebrow={s.careers.eyebrow}
        title={page?.title ?? s.careers.title}
        lead={page?.intro ?? s.careers.lead}
        image={heroImageOr(page?.heroImage, heroImage)}
        edit={editAttr(page, "heroImage")}
      >
        <p>
          <a className="btn btn-primary" href="#apply">
            {s.form.spontaneousTitle} <ArrowIcon />
          </a>
        </p>
      </PageHero>
      <div className="container">
        {groups.map((g) => (
          <section key={g.id} id={g.id} className="block job-group" aria-labelledby={`h-${g.id}`}>
            <div className="job-group-head">
              <h2 id={`h-${g.id}`}>{g.title}</h2>
              <span className="job-count">{c.count(g.jobs.length)}</span>
            </div>
            {g.jobs.length ? (
              <ul className="job-cards">
                {g.jobs.map((j, i) => (
                  <li key={j.slug} data-reveal style={{ "--i": i } as React.CSSProperties}>
                    <Link className="job-card" href={jobHref(j, g.id)}>
                      <h3 className="job-title">{j.title}</h3>
                      <span className="job-chips">
                        {j.location && <span>{j.location}</span>}
                        {j.contract && <span>{contractLabel(locale, j.contract)}</span>}
                      </span>
                      <span className="link-arrow">
                        {s.careers.view} <ArrowIcon size={14} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-state">{s.careers.none}</p>
            )}
          </section>
        ))}
      </div>

      {/* Spontaneous application: a short invitation beside the form, on a tinted band. */}
      {/* The form keeps its own heading (read by screen readers); the big title here is visual only. */}
      <section id="apply" className="section section-tint apply-band">
        <div className="container apply-layout">
          <div className="apply-intro" data-reveal="left">
            <p className="eyebrow">{s.careers.eyebrow}</p>
            <p className="apply-heading" aria-hidden="true">
              {s.form.spontaneousTitle}
            </p>
            <p className="lead">{c.spontaneous}</p>
          </div>
          <div className="form-card">
            <ApplicationForm strings={s.form} privacyHref={legalPath(locale, "privacy")} title={s.form.spontaneousTitle} />
          </div>
        </div>
      </section>
    </>
  );
}

const careersExtra: Record<Locale, { count: (n: number) => string; spontaneous: string }> = {
  fr: {
    count: (n) => (n > 1 ? `${n} offres` : `${n} offre`),
    spontaneous: "Votre profil ne correspond à aucune offre ? Envoyez-nous votre CV et quelques lignes sur vous.",
  },
  en: {
    count: (n) => (n === 1 ? "1 job" : `${n} jobs`),
    spontaneous: "Your profile does not match any job? Send us your CV and a few lines about yourself.",
  },
  es: {
    count: (n) => (n === 1 ? "1 oferta" : `${n} ofertas`),
    spontaneous: "¿Su perfil no corresponde a ninguna oferta? Envíenos su CV y unas líneas sobre usted.",
  },
};
