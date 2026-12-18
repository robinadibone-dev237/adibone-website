import { ImageResponse } from "next/og";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { isEntity } from "@/lib/entity";
import { OG_LOGO } from "./og-logo";

// Link preview image (Google Chat, WhatsApp, LinkedIn, Slack…), in the logo colours.
// Generated at build time for every entity x language; inner pages inherit it.
export const alt = "Adibone Technology Services";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ entity: string; locale: string }> }) {
  const { entity, locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "fr";
  const t = getDictionary(locale);
  const africa = isEntity(entity) && entity === "africa";
  const logoSrc = OG_LOGO.src;

  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#1c75bc", overflow: "hidden" }}>
      {/* Brand stripes, kept in the bottom-right corner, clear of the text */}
      <div
        style={{ position: "absolute", right: -330, top: 520, width: 700, height: 40, background: "#fbb040", transform: "rotate(-35deg)" }}
      />
      <div
        style={{
          position: "absolute",
          right: -300,
          top: 430,
          width: 700,
          height: 70,
          background: "rgba(255,255,255,0.08)",
          transform: "rotate(-35deg)",
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex", background: "#ffffff", borderRadius: 18, padding: "18px 26px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img */}
            <img src={logoSrc} alt="" width={300} height={88} style={{ objectFit: "contain" }} />
          </div>
          {africa && (
            <div
              style={{
                display: "flex",
                background: "#fbb040",
                color: "#1f2933",
                borderRadius: 999,
                padding: "10px 22px",
                fontSize: 28,
                fontWeight: 700,
              }}
            >
              AFRICA
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 780 }}>
          <div style={{ display: "flex", color: "#fbb040", fontSize: 26, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
            {t.home.eyebrow}
          </div>
          <div style={{ display: "flex", color: "#ffffff", fontSize: 58, fontWeight: 700, lineHeight: 1.12 }}>{t.home.title}</div>
        </div>
        <div style={{ display: "flex", color: "rgba(255,255,255,0.9)", fontSize: 28 }}>
          {africa ? "africa.adibone-ts.com" : "adibone-ts.com"} · Think digitally
        </div>
      </div>
    </div>,
    size,
  );
}
