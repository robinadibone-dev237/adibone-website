"use client";

import { useId } from "react";
import type { FormStrings } from "@/i18n/pages";
import type { Errors, Status } from "./useAjaxForm";

type Common = {
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
  errors: Errors;
  strings: FormStrings;
  onInput?: (name: string) => void;
  wide?: boolean;
};

// Label, control, hint and error message wired together for screen readers.
function useFieldIds(name: string, errors: Errors, hint?: string) {
  const id = useId();
  const error = errors[name];
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return { id, error, hintId, errorId, describedBy: [hintId, errorId].filter(Boolean).join(" ") || undefined };
}

function Label({ htmlFor, label, required }: { htmlFor: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor}>
      {label}
      {required && (
        <span className="req" aria-hidden="true">
          {" "}
          *
        </span>
      )}
    </label>
  );
}

function Messages({
  hint,
  hintId,
  error,
  errorId,
  strings,
}: {
  hint?: string;
  hintId?: string;
  error?: keyof FormStrings["errors"];
  errorId?: string;
  strings: FormStrings;
}) {
  return (
    <>
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {strings.errors[error]}
        </p>
      )}
    </>
  );
}

export function TextField({
  type = "text",
  autoComplete,
  maxLength = 200,
  defaultValue,
  ...p
}: Common & { type?: string; autoComplete?: string; maxLength?: number; defaultValue?: string }) {
  const ids = useFieldIds(p.name, p.errors, p.hint);
  return (
    <div className={`field${p.wide ? " field-wide" : ""}${ids.error ? " has-error" : ""}`}>
      <Label htmlFor={ids.id} label={p.label} required={p.required} />
      <input
        id={ids.id}
        name={p.name}
        type={type}
        autoComplete={autoComplete}
        maxLength={maxLength}
        defaultValue={defaultValue}
        required={p.required}
        aria-required={p.required}
        aria-invalid={!!ids.error}
        aria-describedby={ids.describedBy}
        onInput={() => p.onInput?.(p.name)}
      />
      <Messages {...ids} hint={p.hint} strings={p.strings} />
    </div>
  );
}

export function TextArea({ rows = 6, maxLength = 5000, ...p }: Common & { rows?: number; maxLength?: number }) {
  const ids = useFieldIds(p.name, p.errors, p.hint);
  return (
    <div className={`field field-wide${ids.error ? " has-error" : ""}`}>
      <Label htmlFor={ids.id} label={p.label} required={p.required} />
      <textarea
        id={ids.id}
        name={p.name}
        rows={rows}
        maxLength={maxLength}
        required={p.required}
        aria-required={p.required}
        aria-invalid={!!ids.error}
        aria-describedby={ids.describedBy}
        onInput={() => p.onInput?.(p.name)}
      />
      <Messages {...ids} hint={p.hint} strings={p.strings} />
    </div>
  );
}

export function SelectField({
  options,
  placeholder,
  value,
  onChange,
  ...p
}: Common & { options: { value: string; label: string }[]; placeholder: string; value?: string; onChange?: (v: string) => void }) {
  const ids = useFieldIds(p.name, p.errors, p.hint);
  return (
    <div className={`field${p.wide ? " field-wide" : ""}${ids.error ? " has-error" : ""}`}>
      <Label htmlFor={ids.id} label={p.label} required={p.required} />
      <select
        id={ids.id}
        name={p.name}
        required={p.required}
        aria-invalid={!!ids.error}
        aria-describedby={ids.describedBy}
        {...(value !== undefined
          ? { value, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => onChange?.(e.target.value) }
          : { defaultValue: "" })}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Messages {...ids} hint={p.hint} strings={p.strings} />
    </div>
  );
}

export function ConsentField({
  errors,
  strings,
  privacyHref,
  onInput,
}: {
  errors: Errors;
  strings: FormStrings;
  privacyHref: string;
  onInput?: (name: string) => void;
}) {
  const ids = useFieldIds("consent", errors);
  return (
    <div className={`field field-wide field-check${ids.error ? " has-error" : ""}`}>
      <input
        id={ids.id}
        type="checkbox"
        name="consent"
        value="yes"
        required
        aria-required
        aria-invalid={!!ids.error}
        aria-describedby={ids.describedBy}
        onChange={() => onInput?.("consent")}
      />
      <label htmlFor={ids.id}>
        {strings.consent}{" "}
        <span className="req" aria-hidden="true">
          *
        </span>{" "}
        <a href={privacyHref} target="_blank" rel="noopener">
          {strings.privacy}
        </a>
      </label>
      <Messages {...ids} strings={strings} />
    </div>
  );
}

// Invisible to people (off-screen, not focusable); bots that fill every field reveal themselves.
export function Honeypot() {
  return (
    <div className="hp" aria-hidden="true">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function FormStatus({
  status,
  globalError,
  strings,
}: {
  status: Status;
  globalError: keyof FormStrings["errors"] | null;
  strings: FormStrings;
}) {
  return (
    <div className="form-status" role="status" aria-live="polite">
      {status === "error" && globalError && <p className="form-alert">{strings.errors[globalError]}</p>}
    </div>
  );
}

export function SubmitButton({ status, label, sending }: { status: Status; label: string; sending: string }) {
  const busy = status === "sending";
  return (
    <button type="submit" className="btn btn-primary btn-submit" disabled={busy} aria-disabled={busy}>
      {busy && <span className="spinner" aria-hidden="true" />}
      {busy ? sending : label}
    </button>
  );
}

export function Success({
  title,
  text,
  again,
  onAgain,
  note,
}: {
  title: string;
  text: string;
  again?: string;
  onAgain?: () => void;
  note?: string;
}) {
  return (
    <div className="form-success" role="status" aria-live="polite" tabIndex={-1} ref={(el) => el?.focus()}>
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true" className="success-check">
        <circle cx="28" cy="28" r="26" />
        <path d="M17 29l7 7 15-16" />
      </svg>
      <h3>{title}</h3>
      <p>{text}</p>
      {note && <p className="demo-note">{note}</p>}
      {again && onAgain && (
        <button type="button" className="btn btn-secondary" onClick={onAgain}>
          {again}
        </button>
      )}
    </div>
  );
}
