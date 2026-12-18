"use client";

import dynamic from "next/dynamic";

// Sanity visual editing, downloaded only while an editor previews drafts. Importing it from the
// "next-sanity" barrel put the whole Sanity client (about 60 KB compressed) in every visitor's
// JavaScript, even though it is never rendered for them.
const VisualEditing = dynamic(() => import("next-sanity/visual-editing/client-component"), { ssr: false });

export function DraftVisualEditing() {
  return <VisualEditing />;
}
