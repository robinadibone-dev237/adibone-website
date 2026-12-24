"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";

// Sanity visual editing, downloaded only while an editor previews drafts. Importing it from the
// "next-sanity" barrel put the whole Sanity client (about 60 KB compressed) in every visitor's
// JavaScript, even though it is never rendered for them.
const VisualEditing = dynamic(() => import("next-sanity/visual-editing/client-component"), { ssr: false });

// The Studio asks for a refresh as soon as the editor changes something on screen, which can be
// before Sanity has saved it (slow office network). One refresh then reads the old draft and a
// single change, like a paragraph style, never shows. So the page refreshes now and again later.
const LATER_MS = [1500, 4000];

export function DraftVisualEditing() {
  const router = useRouter();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const refresh = useCallback(() => {
    // Draft pages are rendered on each request, so a router refresh reads the latest draft.
    router.refresh();
    timers.current.forEach(clearTimeout);
    timers.current = LATER_MS.map((ms) => setTimeout(() => router.refresh(), ms));
    return Promise.resolve();
  }, [router]);

  return <VisualEditing refresh={refresh} />;
}
