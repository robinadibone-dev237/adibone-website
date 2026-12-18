"use client";

import { useId, useRef, useState } from "react";
import type { FormStrings } from "@/i18n/pages";
import { ConsentField, FormStatus, Honeypot, SubmitButton, Success, TextArea, TextField } from "./Field";
import { requireFields, useAjaxForm, type Errors } from "./useAjaxForm";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const validate = (form: FormData): Errors => {
  const errors = requireFields(form, ["name", "email", "consent"]);
  const cv = form.get("cv");
  if (!(cv instanceof File) || cv.size === 0) errors.cv = "required";
  else if (cv.size > MAX_BYTES) errors.cv = "file-size";
  else if (!/\.(pdf|docx?)$/i.test(cv.name)) errors.cv = "file-type";
  // The server checks the real file type again from its first bytes.
  return errors;
};

// Application with CV upload (job page and spontaneous application on Careers).
export function ApplicationForm({
  strings,
  job,
  privacyHref,
  title,
}: {
  strings: FormStrings;
  job?: string;
  privacyHref: string;
  title: string;
}) {
  const { formRef, status, errors, globalError, enhanced, demo, onSubmit, clearError } = useAjaxForm("/api/apply", validate);
  const headingId = useId();

  if (status === "success") {
    return <Success title={strings.applySuccess} text={strings.applySuccessText} note={demo ? strings.demoNote : undefined} />;
  }

  const common = { errors, strings, onInput: clearError };
  return (
    <form
      ref={formRef}
      className="form"
      action="/api/apply"
      method="post"
      encType="multipart/form-data"
      noValidate={enhanced}
      onSubmit={onSubmit}
      aria-labelledby={headingId}
    >
      <h2 id={headingId} className="form-title">
        {title}
      </h2>
      <p className="form-required">{strings.required}</p>
      {job && <input type="hidden" name="job" value={job} />}
      <div className="form-grid">
        <TextField name="name" label={strings.name} required autoComplete="name" maxLength={120} {...common} />
        <TextField name="email" type="email" label={strings.emailPlain} required autoComplete="email" maxLength={160} {...common} />
        <TextField name="phone" type="tel" label={strings.phone} autoComplete="tel" maxLength={40} {...common} />
        <TextField name="linkedin" type="url" label={strings.linkedin} autoComplete="url" maxLength={300} {...common} />
        <FileField strings={strings} errors={errors} onInput={clearError} />
        <TextArea name="message" label={strings.motivation} rows={5} {...common} />
        <ConsentField errors={errors} strings={strings} privacyHref={privacyHref} onInput={clearError} />
      </div>
      <Honeypot />
      <FormStatus status={status} globalError={globalError} strings={strings} />
      <SubmitButton status={status} label={strings.applySend} sending={strings.sending} />
    </form>
  );
}

// Styled drop zone around a real <input type="file">: keyboard and screen readers use the native control.
function FileField({ strings, errors, onInput }: { strings: FormStrings; errors: Errors; onInput: (name: string) => void }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; size: string } | null>(null);
  const [over, setOver] = useState(false);
  const error = errors.cv;

  const show = (f: File | undefined) => {
    setFile(f ? { name: f.name, size: `${(f.size / 1024 / 1024).toFixed(1)} Mo` } : null);
    onInput("cv");
  };

  return (
    <div className={`field field-wide${error ? " has-error" : ""}`}>
      <span className="label" id={`${id}-label`}>
        {strings.cv}
        <span className="req" aria-hidden="true">
          {" "}
          *
        </span>
      </span>
      <label
        className={`dropzone${over ? " is-over" : ""}${file ? " has-file" : ""}`}
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const dropped = e.dataTransfer.files?.[0];
          if (dropped && inputRef.current) {
            const dt = new DataTransfer();
            dt.items.add(dropped);
            inputRef.current.files = dt.files;
            show(dropped);
          }
        }}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5M12 18v-6M9 15l3-3 3 3" />
        </svg>
        {file ? (
          <span>
            <strong>{file.name}</strong> · {file.size}
          </span>
        ) : (
          <span>
            <strong className="dz-cta">{strings.cvChoose}</strong> {strings.cvDrop}
          </span>
        )}
        <input
          ref={inputRef}
          id={id}
          name="cv"
          type="file"
          accept={ACCEPT}
          required
          aria-required
          aria-labelledby={`${id}-label`}
          aria-invalid={!!error}
          aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
          onChange={(e) => show(e.target.files?.[0])}
        />
      </label>
      <p id={`${id}-hint`} className="field-hint">
        {strings.cvHint}
      </p>
      {error && (
        <p id={`${id}-error`} className="field-error">
          {strings.errors[error]}
        </p>
      )}
    </div>
  );
}
