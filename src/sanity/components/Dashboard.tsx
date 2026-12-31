"use client";

import {
  AddIcon,
  BookIcon,
  CogIcon,
  DocumentIcon,
  EarthGlobeIcon,
  EyeOpenIcon,
  HelpCircleIcon,
  LaunchIcon,
  StarIcon,
  UsersIcon,
  WarningOutlineIcon,
} from "@sanity/icons";
import { Badge, Box, Card, Container, Flex, Grid, Heading, Spinner, Stack, Text, type CardProps } from "@sanity/ui";
import { useCallback, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { useClient, useCurrentUser, useSchema } from "sanity";
import { translatedTypes } from "../schemaTypes";
import { useIntentLink, useRouter, type IntentParameters } from "sanity/router";

// "Accueil" tool, the first screen of the Studio: the frequent tasks in one click, what is waiting to be
// published, the last changes, and the guide. Read-only: it only opens documents, it never changes them.

const API = "2025-01-01";
const TYPES = ["article", "job", "story", "homePage", "page", "service", "industry", "author", "entitySettings"];
// Editor guide (PDF or shared link). Set in the environment, not in the code: the repository is public.
const GUIDE_URL = process.env.NEXT_PUBLIC_STUDIO_GUIDE_URL;

type Row = { _id: string; _type: string; title?: string; language?: string; _updatedAt: string; published?: boolean; missing?: string[] };
type Data = { drafts: Row[]; recent: Row[]; samples: number; untranslated: Row[]; untranslatedCount: number };
type Raw = Omit<Data, "untranslated" | "untranslatedCount"> & { french: (Row & { has?: string[] | null })[] };

const QUERY = `{
  "drafts": *[_id in path("drafts.**") && _type in $types] | order(_updatedAt desc)[0...8]{
    _id, _type, _updatedAt, language,
    "title": coalesce(title, heroTitle, name, legalName),
    "published": defined(*[_id == string::split(^._id, "drafts.")[1]][0]._id)
  },
  "recent": *[_type in $types] | order(_updatedAt desc)[0...24]{
    _id, _type, _updatedAt, language, "title": coalesce(title, heroTitle, name, legalName)
  },
  "samples": count(*[_id match "sample-*" && !(_id in path("drafts.**"))]),
  "french": *[_type in $translated && language == "fr" && !(_id in path("drafts.**")) && !(_id match "sample-*")] | order(_updatedAt desc){
    _id, _type, _updatedAt, language, "title": coalesce(title, heroTitle),
    "has": *[_type == "translation.metadata" && references(^._id)][0].translations[]._key
  }
}`;

const baseId = (id: string) => id.replace(/^drafts\./, "");

function ago(date: string): string {
  const minutes = Math.round((Date.now() - new Date(date).getTime()) / 60000);
  const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
  if (minutes < 60) return rtf.format(-Math.max(minutes, 0), "minute");
  if (minutes < 60 * 24) return rtf.format(-Math.round(minutes / 60), "hour");
  if (minutes < 60 * 24 * 30) return rtf.format(-Math.round(minutes / 60 / 24), "day");
  return new Intl.DateTimeFormat("fr", { dateStyle: "medium" }).format(new Date(date));
}

// A card that opens a Studio intent ("create" or "edit") like a normal link: right click, new tab, keyboard.
function IntentCard({ intent, params, children, ...props }: CardProps & { intent: string; params: IntentParameters; children: ReactNode }) {
  const { href, onClick } = useIntentLink({ intent, params });
  return (
    <Card {...props} as="a" href={href} onClick={onClick}>
      {children}
    </Card>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack space={3}>
      <Heading as="h2" size={1}>
        {title}
      </Heading>
      {children}
    </Stack>
  );
}

// One shortcut tile. `create`: new document in French; `edit`: a fixed document; `href`: a link.
function Shortcut({
  icon: Icon,
  title,
  text,
  create,
  edit,
  onClick,
  href,
}: {
  icon: ComponentType;
  title: string;
  text: string;
  create?: string;
  edit?: { id: string; type: string };
  onClick?: () => void;
  href?: string;
}) {
  const body = (
    <Flex gap={3} align="flex-start">
      <Text size={3}>
        <Icon />
      </Text>
      <Stack space={2}>
        <Text weight="semibold">{title}</Text>
        <Text size={1} muted>
          {text}
        </Text>
      </Stack>
    </Flex>
  );
  const props = { padding: 4, radius: 2, border: true, tone: "default" as const };
  if (create)
    return (
      <IntentCard {...props} intent="create" params={{ type: create, template: `${create}-fr` }}>
        {body}
      </IntentCard>
    );
  if (edit)
    return (
      <IntentCard {...props} intent="edit" params={edit}>
        {body}
      </IntentCard>
    );
  if (href)
    return (
      <Card {...props} as="a" href={href} target="_blank" rel="noopener noreferrer">
        {body}
      </Card>
    );
  if (onClick)
    return (
      <Card {...props} as="button" onClick={onClick} style={{ textAlign: "left", cursor: "pointer" }}>
        {body}
      </Card>
    );
  return <Card {...props}>{body}</Card>;
}

function DocList({ rows, empty, draftBadge }: { rows: Row[]; empty: string; draftBadge?: boolean }) {
  const schema = useSchema();
  if (!rows.length)
    return (
      <Card padding={4} radius={2} border tone="positive">
        <Text size={1}>{empty}</Text>
      </Card>
    );
  return (
    <Card radius={2} border>
      <Stack>
        {rows.map((row, i) => (
          <IntentCard key={row._id} intent="edit" params={{ id: baseId(row._id), type: row._type }} padding={3} borderTop={i > 0}>
            <Flex gap={3} align="center">
              <Box flex={1}>
                <Stack space={2}>
                  <Text weight="medium" textOverflow="ellipsis">
                    {row.title || "Sans titre"}
                  </Text>
                  <Text size={1} muted>
                    {schema.get(row._type)?.title ?? row._type}
                    {row.language ? ` · ${row.language.toUpperCase()}` : ""} · {ago(row._updatedAt)}
                  </Text>
                </Stack>
              </Box>
              {draftBadge ? (
                <Badge tone={row.published ? "caution" : "primary"}>{row.published ? "Modifié, non publié" : "Jamais publié"}</Badge>
              ) : (
                <>
                  {row.missing && <Badge tone="primary">Manque {row.missing.map((l) => l.toUpperCase()).join(", ")}</Badge>}
                  {row._id.startsWith("drafts.") && <Badge tone="caution">Brouillon</Badge>}
                </>
              )}
            </Flex>
          </IntentCard>
        ))}
      </Stack>
    </Card>
  );
}

export function Dashboard() {
  const client = useClient({ apiVersion: API });
  const user = useCurrentUser();
  const router = useRouter();
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    client
      .fetch<Raw>(QUERY, { types: TYPES, translated: translatedTypes }, { perspective: "raw" })
      .then((d) => {
        // A document with a draft shows once in "Modifiés récemment" (its latest version).
        const seen = new Set<string>();
        const recent = d.recent.filter((r) => !seen.has(baseId(r._id)) && seen.add(baseId(r._id))).slice(0, 8);
        // French documents without an English or Spanish version (samples left out: they will be removed).
        const untranslated = d.french
          .map(({ has, ...row }) => ({ ...row, missing: ["en", "es"].filter((l) => !has?.includes(l)) }))
          .filter((row) => row.missing.length);
        setData({ ...d, recent, untranslated: untranslated.slice(0, 8), untranslatedCount: untranslated.length });
        setFailed(false);
      })
      .catch(() => setFailed(true));
  }, [client]);

  useEffect(() => {
    load();
    // Fresh lists when the editor comes back to the tab.
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [load]);

  const firstName = user?.name?.split(" ")[0];

  return (
    <Box height="fill" overflow="auto">
      <Container width={2} padding={[4, 5, 6]}>
        <Stack space={6}>
          <Stack space={3}>
            <Heading as="h1" size={3}>
              {firstName ? `Bonjour ${firstName}` : "Bonjour"}
            </Heading>
            <Text muted>Que voulez-vous faire ? Un clic ouvre le bon formulaire. Rien n&apos;est publié sans le bouton « Publier ».</Text>
          </Stack>

          <Section title="Actions rapides">
            <Grid columns={[1, 2, 3]} gap={3}>
              <Shortcut icon={BookIcon} title="Nouvel article" text="Blog, en français" create="article" />
              <Shortcut icon={UsersIcon} title="Nouvelle offre d'emploi" text="Carrières, en français" create="job" />
              <Shortcut icon={StarIcon} title="Nouvelle référence client" text="Avec l'accord écrit du client" create="story" />
              <Shortcut
                icon={EyeOpenIcon}
                title="Aperçu du site"
                text="Le site avec les brouillons : cliquez sur un texte ou une photo pour le modifier"
                onClick={() => router.navigateUrl({ path: "/studio/presentation" })}
              />
              <Shortcut
                icon={CogIcon}
                title="Réglages France"
                text="Adresse, téléphones, mentions légales"
                edit={{ id: "seed-settings-france", type: "entitySettings" }}
              />
              <Shortcut
                icon={EarthGlobeIcon}
                title="Réglages Africa"
                text="Adresse, téléphones, paiement"
                edit={{ id: "seed-settings-africa", type: "entitySettings" }}
              />
            </Grid>
          </Section>

          {failed && (
            <Card padding={4} radius={2} border tone="critical">
              <Text size={1}>Les listes n&apos;ont pas pu être chargées. Vérifiez la connexion, puis revenez sur cet onglet.</Text>
            </Card>
          )}
          {!data && !failed && (
            <Flex justify="center" padding={5}>
              <Spinner muted />
            </Flex>
          )}

          {data && (
            <>
              {data.samples > 0 && (
                <Card padding={4} radius={2} border tone="caution">
                  <Flex gap={3} align="flex-start">
                    <Text size={2}>
                      <WarningOutlineIcon />
                    </Text>
                    <Text size={1}>
                      {data.samples} contenus d&apos;exemple (badge « Exemple ») sont encore en ligne. Ils sont fictifs et seront supprimés
                      par le développeur avant la mise en ligne : inutile de les modifier.
                    </Text>
                  </Flex>
                </Card>
              )}
              <Grid columns={[1, 1, 2]} gap={5}>
                <Section title="À publier">
                  <DocList rows={data.drafts} empty="Rien en attente : tout est publié." draftBadge />
                </Section>
                <Section title="Modifiés récemment">
                  <DocList rows={data.recent} empty="Aucun document pour l'instant." />
                </Section>
              </Grid>
              <Section
                title={`Traductions manquantes${data.untranslatedCount > data.untranslated.length ? ` (${data.untranslatedCount})` : ""}`}
              >
                <Text size={1} muted>
                  Ouvrez le document français, puis « Créer la version EN / ES » dans le menu du bouton Publier.
                </Text>
                <DocList rows={data.untranslated} empty="Tout est traduit en anglais et en espagnol." />
              </Section>
            </>
          )}

          <Section title="Aide">
            <Grid columns={[1, 2]} gap={3}>
              {GUIDE_URL ? (
                <Shortcut icon={HelpCircleIcon} title="Guide du Studio" text="Pas à pas, avec captures d'écran" href={GUIDE_URL} />
              ) : (
                <Shortcut icon={HelpCircleIcon} title="Guide du Studio" text="Demandez le guide PDF au développeur" />
              )}
              <Shortcut icon={LaunchIcon} title="Voir le site public" text="Seulement ce qui est publié" href="/fr" />
            </Grid>
          </Section>

          <Text size={1} muted>
            <DocumentIcon /> Les autres contenus (pages, expertises, secteurs, auteurs) sont dans l&apos;onglet « Contenu ». <AddIcon />{" "}
            crée un nouveau document.
          </Text>
        </Stack>
      </Container>
    </Box>
  );
}
