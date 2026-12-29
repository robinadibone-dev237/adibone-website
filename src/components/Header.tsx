import Image from "next/image";
import Link from "next/link";
import logoFrance from "@/assets/brand/logo-adibone.png";
import logoAfrica from "@/assets/brand/logo-adibone-africa.png";
import type { Locale } from "@/i18n/config";
import { sectionPath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import type { Entity } from "@/lib/entity";
import { buildMenu } from "@/lib/navigation";
import { RegionPicker } from "./interactive/RegionPicker";
import { ThemeToggle } from "./interactive/ThemeToggle";
import { MegaMenu } from "./MegaMenu";

// Five menu entries with mega-menu (spec §4), drawer on mobile.
// Entity + language picker grouped in one control, as on capgemini.com.
export function Header({ locale, entity }: { locale: Locale; entity: Entity }) {
  const t = getDictionary(locale);
  const pickerLabels = { entity: t.entity, language: t.language };
  const drawerFooter = (
    <>
      <RegionPicker locale={locale} entity={entity} labels={pickerLabels} variant="inline" />
      <ThemeToggle label={t.theme} variant="inline" />
      <Link href={sectionPath(locale, "contact")} className="btn btn-primary drawer-cta">
        {t.cta.quote}
      </Link>
    </>
  );

  return (
    <header className="site-header">
      <div className="container bar">
        <Link href={`/${locale}`} className="logo">
          {/* Official logo from the old site (wp-content/uploads/2022/08), resized to 1200 px.
              The Africa site uses its own variant (map of Africa tucked behind the "e"), same scale. */}
          {entity === "africa" ? (
            <Image src={logoAfrica} alt="Adibone Technology Services Africa" priority sizes="180px" className="logo-img" />
          ) : (
            <Image src={logoFrance} alt="Adibone Technology Services" priority sizes="160px" className="logo-img" />
          )}
        </Link>
        <MegaMenu entries={buildMenu(locale, entity)} labels={{ open: t.menu.open, close: t.menu.close }} footer={drawerFooter} />
        <div className="header-end">
          {/* No quote button on desktop: the pages carry their own calls to action. Phones keep it in the drawer. */}
          <ThemeToggle label={t.theme} />
          <RegionPicker locale={locale} entity={entity} labels={pickerLabels} />
        </div>
      </div>
    </header>
  );
}
