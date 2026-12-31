import { draftMode } from "next/headers";
import type { Locale } from "@/i18n/config";
import { previewToken } from "@/sanity/client";
import { DraftVisualEditing } from "./interactive/DraftVisualEditing";
import { FixedTextHint } from "./interactive/FixedTextHint";

const labels: Record<Locale, { text: string; exit: string }> = {
  fr: { text: "Aperçu des brouillons : contenu non publié", exit: "Quitter l'aperçu" },
  en: { text: "Draft preview: unpublished content", exit: "Exit preview" },
  es: { text: "Vista previa de borradores: contenido no publicado", exit: "Salir de la vista previa" },
};

// Shown only while an editor previews drafts (Studio > Aperçu). Visual editing refreshes the page
// as soon as a draft changes in the Studio. Nothing is rendered for visitors.
export async function DraftBar({ locale }: { locale: Locale }) {
  if (!previewToken || !(await draftMode()).isEnabled) return null;
  const l = labels[locale];
  return (
    <>
      <div className="draft-bar" role="status">
        {l.text}
        <a href={`/api/draft-mode/disable?to=/${locale}`}>{l.exit}</a>
      </div>
      <DraftVisualEditing />
      <FixedTextHint />
    </>
  );
}
