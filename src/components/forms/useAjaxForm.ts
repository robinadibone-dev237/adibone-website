"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ErrorCode } from "@/i18n/pages";

export type Status = "idle" | "sending" | "success" | "error";
export type Errors = Record<string, ErrorCode>;
type Validate = (form: FormData) => Errors;

// Progressive enhancement: without JavaScript the form posts natively and the API answers
// with a plain HTML page. With JavaScript it is sent in the background, errors are shown
// next to each field and focus moves to the first invalid one (WCAG 3.3.1, 3.3.3).
export function useAjaxForm(endpoint: string, validate: Validate) {
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [globalError, setGlobalError] = useState<ErrorCode | null>(null);
  const [enhanced, setEnhanced] = useState(false);
  // True when the server is in staging demo mode (nothing was actually emailed).
  const [demo, setDemo] = useState(false);

  // The fill-time anti-spam check starts when the form becomes interactive.
  const startedRef = useRef(0);
  useEffect(() => {
    startedRef.current = Date.now();
    setEnhanced(true);
  }, []);

  const focusFirstError = (errs: Errors) => {
    const first = Object.keys(errs)[0];
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
    el?.focus();
  };

  const onSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      form.set("started", String(startedRef.current));
      form.set("page", window.location.pathname);

      const clientErrors = validate(form);
      setErrors(clientErrors);
      setGlobalError(null);
      if (Object.keys(clientErrors).length) {
        setStatus("error");
        setGlobalError("summary");
        focusFirstError(clientErrors);
        return;
      }

      setStatus("sending");
      try {
        const res = await fetch(endpoint, { method: "POST", body: form, headers: { Accept: "application/json" } });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; demo?: boolean; error?: string; errors?: Errors };
        if (res.ok && data.ok) {
          setDemo(Boolean(data.demo));
          setStatus("success");
          formRef.current?.reset();
          return;
        }
        setStatus("error");
        if (data.errors) {
          setErrors(data.errors);
          setGlobalError("summary");
          focusFirstError(data.errors);
        } else {
          setGlobalError(data.error === "rate-limit" ? "rate-limit" : "send");
        }
      } catch {
        setStatus("error");
        setGlobalError("network");
      }
    },
    [endpoint, validate],
  );

  const reset = () => {
    setStatus("idle");
    setErrors({});
    setGlobalError(null);
    startedRef.current = Date.now();
  };

  const clearError = (name: string) =>
    setErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });

  return { formRef, status, errors, globalError, enhanced, demo, onSubmit, reset, clearError };
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function requireFields(form: FormData, names: string[]): Errors {
  const errors: Errors = {};
  for (const name of names) if (!String(form.get(name) ?? "").trim()) errors[name] = "required";
  const email = String(form.get("email") ?? "").trim();
  if (email && !EMAIL_RE.test(email)) errors.email = "email";
  return errors;
}
