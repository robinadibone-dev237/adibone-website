import { stegaClean } from "@sanity/client/stega";
import { createDataAttribute } from "next-sanity";
import { dataset, projectId } from "./env";

// Click-to-edit for pictures in the Studio "Aperçu". Texts are clickable thanks to stega (invisible
// markers added to every string by previewClient); pictures carry no text, so they get a
// data-sanity attribute that tells the Aperçu which document and field to open.
//
// The attribute is only made when the document's texts carry stega markers, which only happens in
// the Aperçu: visitors never get it, and no extra check of the draft mode is needed (this also
// works in sync code such as the card mappers). Server only: never import this in a client component.

type EditableDoc = { _id?: string | null; _type?: string | null; [key: string]: unknown } | null | undefined;

function hasStega(doc: NonNullable<EditableDoc>): boolean {
  return Object.values(doc).some((value) => typeof value === "string" && stegaClean(value) !== value);
}

/** data-sanity value that opens `path` (e.g. "heroImage") of `doc` in the Studio, or undefined outside the Aperçu. */
export function editAttr(doc: EditableDoc, path: string): string | undefined {
  if (!doc?._id || !doc._type || !hasStega(doc)) return undefined;
  return createDataAttribute({ projectId, dataset, baseUrl: "/studio", id: doc._id, type: doc._type, path }).toString();
}
