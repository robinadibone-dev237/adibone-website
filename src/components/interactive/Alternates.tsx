"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Locale } from "@/i18n/config";

// Lets a detail page tell the language switcher (in the header) where the same page lives
// in the other languages, using the translations linked in Sanity.
export type AlternatePaths = Partial<Record<Locale, string>>;

let current: AlternatePaths | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function useAlternates(): AlternatePaths | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => null,
  );
}

export function SetAlternates({ paths }: { paths: AlternatePaths }) {
  const key = JSON.stringify(paths);
  useEffect(() => {
    current = JSON.parse(key) as AlternatePaths;
    emit();
    return () => {
      current = null;
      emit();
    };
  }, [key]);
  return null;
}
