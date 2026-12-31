// Pure helpers of "Créer la version EN / ES" (components/TranslateAction.tsx), kept apart from React
// so they can be checked against real data without the Studio.

export const METADATA = "translation.metadata";

// Referenced documents with their version in the target language ($lang), if any.
export const TARGETS_QUERY = `*[_id in $ids]{ _id, _type, "target": *[_type == $m && references(^._id)][0].translations[_key == $lang][0].value._ref }`;

export type Found = { _id: string; _type: string; target?: string | null };

// Same shape as @sanity/document-internationalization's references (weak until the translation is published).
export const metaRef = (lang: string, id: string, type: string) => ({
  _key: lang,
  _type: "internationalizedArrayReferenceValue",
  value: { _type: "reference", _ref: id, _weak: true, _strengthenOnPublish: { type } },
});

type Ref = { _type: "reference"; _ref: string };
const isRef = (v: unknown): v is Ref =>
  !!v && typeof v === "object" && (v as Ref)._type === "reference" && typeof (v as Ref)._ref === "string";

/** Ids of the documents a document refers to (images and files left out). */
export function referencedIds(value: unknown, out = new Set<string>()): string[] {
  if (isRef(value)) out.add(value._ref);
  else if (Array.isArray(value)) value.forEach((v) => referencedIds(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => referencedIds(v, out));
  return [...out].filter((id) => !/^(image|file)-/.test(id));
}

// Replaces references by their version in the target language (`map`) and removes those without one
// (`drop`). Other references (images, authors) are kept as they are.
function remap(value: unknown, map: Map<string, string>, drop: Set<string>): unknown {
  if (isRef(value)) {
    if (drop.has(value._ref)) return undefined;
    const to = map.get(value._ref);
    return to ? { ...value, _ref: to } : value;
  }
  if (Array.isArray(value)) return value.map((v) => remap(v, map, drop)).filter((v) => v !== undefined);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .map(([k, v]) => [k, remap(v, map, drop)])
        .filter(([, v]) => v !== undefined),
    );
  return value;
}

/**
 * The draft copy of `source` in `lang`: system fields and the page address removed (to generate again
 * from the translated title, else "already in use"), links to translated types moved to their `lang` version.
 */
export function buildCopy(
  source: Record<string, unknown>,
  found: Found[],
  translatedTypes: string[],
  lang: string,
  newId: string,
): { copy: { _id: string; _type: string; [key: string]: unknown }; dropped: number } {
  const map = new Map<string, string>();
  const drop = new Set<string>();
  for (const f of found) {
    if (!translatedTypes.includes(f._type)) continue;
    if (f.target) map.set(f._id, f.target);
    else drop.add(f._id);
  }
  const content: Record<string, unknown> = { ...source };
  for (const key of ["_id", "_rev", "_createdAt", "_updatedAt", "slug"]) delete content[key];
  const copy = {
    ...(remap(content, map, drop) as Record<string, unknown>),
    _id: `drafts.${newId}`,
    _type: String(source._type),
    language: lang,
  };
  return { copy, dropped: drop.size };
}
