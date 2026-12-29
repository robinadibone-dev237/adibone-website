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
import { jobsListQuery, pageQuery } from "@/sanity/queries";

type Job = { title: string; slug: string; location?: string; contract?: string; entities?: Entity[] | null };
type Page = { title?: string; intro?: string; heroImage?: SanityHeroImage } | null;

// Careers (spec §5): offers grouped by entity (menu anchors #france and #africa),
// then a spontaneous application with CV.
export async function CareersPage({ locale, entity }: { locale: Locale; entity: Entity }) {
  const s = getPageStrings(locale);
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
      >
        <p>
          <a className="btn btn-primary" href="#apply">
            {s.form.spontaneousTitle} <ArrowIcon />
          </a>
        </p>
      </PageHero>
      <div className="container">
        {groups.map((g) => (
          <section key={g.id} id={g.id} className="block" aria-labelledby={`h-${g.id}`}>
            <h2 id={`h-${g.id}`}>{g.title}</h2>
            {g.jobs.length ? (
              <ul className="job-list">
                {g.jobs.map((j) => (
                  <li key={j.slug}>
                    <Link className="job-row" href={jobHref(j, g.id)}>
                      <span className="job-title">{j.title}</span>
                      <span className="job-meta">
                        {[j.location, j.contract && contractLabel(locale, j.contract)].filter(Boolean).join(" · ")}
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

        <section id="apply" className="section">
          <div className="form-card">
            <ApplicationForm strings={s.form} privacyHref={legalPath(locale, "privacy")} title={s.form.spontaneousTitle} />
          </div>
        </section>
      </div>
    </>
  );
}
