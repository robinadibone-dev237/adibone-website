"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import heroImage from "@/assets/hero/home-network.jpg";
import { isLocale, sectionPath, type Locale } from "@/i18n/config";
import { ArrowIcon } from "../Icons";

const copy: Record<Locale, { eyebrow: string; title: string; lead: string; home: string; expertise: string; contact: string }> = {
  fr: {
    eyebrow: "Erreur 404",
    title: "Cette page n'existe pas",
    lead: "Le lien est peut-être ancien ou mal saisi. Voici quelques points de départ.",
    home: "Retour à l'accueil",
    expertise: "Nos expertises",
    contact: "Nous contacter",
  },
  en: {
    eyebrow: "Error 404",
    title: "This page does not exist",
    lead: "The link may be old or mistyped. Here are a few places to start.",
    home: "Back to home",
    expertise: "Our expertise",
    contact: "Contact us",
  },
  es: {
    eyebrow: "Error 404",
    title: "Esta página no existe",
    lead: "Puede que el enlace sea antiguo o esté mal escrito. Aquí tiene algunos puntos de partida.",
    home: "Volver al inicio",
    expertise: "Nuestros servicios",
    contact: "Contactar",
  },
};

// Page not found, in the language of the URL (not-found pages get no route params). The path can be
// the public one (/fr/...) or the internal one (/france/fr/...), so the first language segment wins.
export function NotFoundContent() {
  const pathname = usePathname() ?? "";
  const locale = pathname.split("/").find((s) => isLocale(s)) ?? "fr";
  const c = copy[locale];
  return (
    <section className="page-hero section page-hero-photo not-found">
      <Image className="hero-photo" src={heroImage} alt="" fill priority placeholder="blur" sizes="100vw" />
      <div className="container">
        <p className="eyebrow">{c.eyebrow}</p>
        <h1>{c.title}</h1>
        <p className="lead">{c.lead}</p>
        <div className="not-found-actions">
          <Link className="btn btn-accent" href={`/${locale}`}>
            {c.home} <ArrowIcon />
          </Link>
          <Link className="btn btn-ghost-light" href={sectionPath(locale, "expertise")}>
            {c.expertise}
          </Link>
          <Link className="btn btn-ghost-light" href={sectionPath(locale, "contact")}>
            {c.contact}
          </Link>
        </div>
      </div>
    </section>
  );
}
