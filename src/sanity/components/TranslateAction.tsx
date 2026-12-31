"use client";

import { TranslateIcon } from "@sanity/icons";
import { Badge, Button, Card, Flex, Stack, Text, useToast } from "@sanity/ui";
import { useCallback, useEffect, useState } from "react";
import { useClient, type DocumentActionComponent, type SanityDocument } from "sanity";
import { useRouter } from "sanity/router";
import { translatedTypes } from "../schemaTypes";
import { METADATA, TARGETS_QUERY, buildCopy, metaRef, referencedIds, type Found } from "../translate";

// "Créer la version EN / ES" on French documents: a copy of the French document in English or Spanish,
// as an unpublished draft, linked to the French one (same metadata as @sanity/document-internationalization,
// so its "Translations" menu shows it too). The editor then only translates the texts.
// Compared with the plugin's own button, the copy:
// - links to the English / Spanish expertises and sectors, not the French ones (dropped when none exists);
// - has no page address, which must be generated again from the translated title (else "already in use").

const API = "2025-02-19";
const targets = [
  { id: "en", title: "English" },
  { id: "es", title: "Español" },
] as const;

type Translation = { _key: string; id: string };
type Metadata = { _id: string; translations?: Translation[] } | null;

const baseId = (id: string) => id.replace(/^drafts\./, "");

export const TranslateAction: DocumentActionComponent = (props) => {
  const { id, type, draft, published } = props;
  const source = (draft ?? published) as (SanityDocument & { language?: string }) | null;
  const client = useClient({ apiVersion: API });
  const toast = useToast();
  const { navigateIntent } = useRouter();
  const [open, setOpen] = useState(false);
  const [metadata, setMetadata] = useState<Metadata | undefined>(undefined);
  const [busy, setBusy] = useState<string | null>(null);
  const docId = baseId(id);

  useEffect(() => {
    if (!open) return;
    client
      .fetch<Metadata>(`*[_type == $m && references($id)][0]{ _id, "translations": translations[]{ _key, "id": value._ref } }`, {
        m: METADATA,
        id: docId,
      })
      .then(setMetadata)
      .catch(() => setMetadata(null));
  }, [open, client, docId]);

  const create = useCallback(
    async (lang: string, title: string) => {
      if (!source) return;
      setBusy(lang);
      try {
        // Referenced expertises / sectors / stories and their version in the target language.
        const ids = referencedIds(source);
        const found = ids.length ? await client.fetch<Found[]>(TARGETS_QUERY, { ids, m: METADATA, lang }) : [];
        const newId = crypto.randomUUID();
        const { copy, dropped } = buildCopy(source, found, translatedTypes, lang, newId);

        const metadataId = metadata?._id ?? crypto.randomUUID();
        const tx = client.transaction().create(copy);
        tx.createIfNotExists({ _id: metadataId, _type: METADATA, schemaTypes: [type], translations: [metaRef("fr", docId, type)] });
        tx.patch(
          client
            .patch(metadataId)
            .setIfMissing({ translations: [metaRef("fr", docId, type)] })
            .insert("after", "translations[-1]", [metaRef(lang, newId, type)]),
        );
        await tx.commit();

        toast.push({
          status: "success",
          title: `Version ${title} créée (brouillon)`,
          description:
            "Traduisez les textes, cliquez sur « Générer » pour l'adresse de la page, puis Publier." +
            (dropped ? ` ${dropped} lien(s) sans version ${title} ont été retirés.` : ""),
          duration: 10000,
        });
        setOpen(false);
        props.onComplete();
        navigateIntent("edit", { id: newId, type });
      } catch (error) {
        toast.push({
          status: "error",
          title: "La copie n'a pas pu être créée",
          description: error instanceof Error ? error.message : String(error),
        });
      } finally {
        setBusy(null);
      }
    },
    [source, client, metadata, type, docId, toast, props, navigateIntent],
  );

  if (!translatedTypes.includes(type) || source?.language !== "fr") return null;

  const existing = new Set((metadata?.translations ?? []).map((t) => t._key));

  return {
    label: "Créer la version EN / ES",
    icon: TranslateIcon,
    disabled: !published && !draft,
    onHandle: () => setOpen(true),
    dialog: open && {
      type: "dialog",
      header: "Créer une version traduite",
      onClose: () => setOpen(false),
      content: (
        <Stack space={4}>
          <Text size={1}>
            Une copie de ce document français est créée en brouillon, déjà liée à cette page. Il ne reste qu&apos;à traduire les textes,
            générer l&apos;adresse de la page à partir du titre traduit, puis publier. Rien n&apos;est publié automatiquement.
          </Text>
          {metadata === undefined ? (
            <Text size={1} muted>
              Chargement…
            </Text>
          ) : (
            <Stack space={2}>
              {targets.map((t) => (
                <Card key={t.id} padding={3} radius={2} border>
                  <Flex align="center" gap={3}>
                    <Text weight="semibold" style={{ flex: 1 }}>
                      {t.title}
                    </Text>
                    {existing.has(t.id) ? (
                      <Badge tone="positive">Existe déjà</Badge>
                    ) : (
                      <Button
                        text={busy === t.id ? "Création…" : `Créer la version ${t.title}`}
                        tone="primary"
                        icon={TranslateIcon}
                        disabled={!!busy}
                        onClick={() => create(t.id, t.title)}
                      />
                    )}
                  </Flex>
                </Card>
              ))}
            </Stack>
          )}
          {existing.size > 0 && (
            <Text size={1} muted>
              Pour ouvrir une version existante : bouton « Translations » en haut du document.
            </Text>
          )}
        </Stack>
      ),
    },
  };
};
TranslateAction.displayName = "TranslateAction";
