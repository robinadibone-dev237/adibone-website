import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/brand/logo-adibone.png";
import type { Locale } from "@/i18n/config";
import { sectionPath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import type { Entity } from "@/lib/entity";
import { buildMenu } from "@/lib/navigation";
import { RegionPicker } from "./interactive/RegionPicker";
import { MegaMenu } from "./MegaMenu";

// Five menu entries with mega-menu (spec §4), drawer on mobile.
// Entity + language picker grouped in one control, as on capgemini.com.
export function Header({ locale, entity }: { locale: Locale; entity: Entity }) {
  const t = getDictionary(locale);
  const pickerLabels = { entity: t.entity, language: t.language };
  const drawerFooter = (
    <>
      <RegionPicker locale={locale} entity={entity} labels={pickerLabels} variant="inline" />
      <Link href={sectionPath(locale, "contact")} className="btn btn-primary drawer-cta">
        {t.cta.quote}
      </Link>
    </>
  );

  return (
    <header className="site-header">
      <div className="container bar">
        <Link href={`/${locale}`} className="logo">
          {/* Official logo from the old site (wp-content/uploads/2022/08), resized to 1200 px. */}
          <Image src={logo} alt="Adibone Technology Services" priority sizes="160px" className="logo-img" />
          {entity === "africa" && <span className="badge">AFRICA</span>}
        </Link>
        <MegaMenu entries={buildMenu(locale)} labels={{ open: t.menu.open, close: t.menu.close }} footer={drawerFooter} />
        <div className="header-end">
          <RegionPicker locale={locale} entity={entity} labels={pickerLabels} />
          <Link href={sectionPath(locale, "contact")} className="btn btn-primary">
            {t.cta.quote}
          </Link>
        </div>
      </div>
    </header>
  );
}
