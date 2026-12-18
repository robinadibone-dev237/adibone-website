"use client";

import { useEffect, useState } from "react";
import type { FormStrings } from "@/i18n/pages";
import { ConsentField, FormStatus, Honeypot, SelectField, SubmitButton, Success, TextArea, TextField } from "./Field";
import { requireFields, useAjaxForm } from "./useAjaxForm";

type Option = { value: string; label: string };

const validate = (form: FormData) => requireFields(form, ["name", "email", "message", "consent"]);

// Quote request form (Contact page). "?service=<slug>" in the URL preselects the service,
// so the call to action of each expertise page lands on a prefilled form.
export function QuoteForm({
  strings,
  services,
  budgets,
  privacyHref,
  defaultCountry,
}: {
  strings: FormStrings;
  services: Option[];
  budgets: string[];
  privacyHref: string;
  defaultCountry?: string;
}) {
  const { formRef, status, errors, globalError, enhanced, demo, onSubmit, reset, clearError } = useAjaxForm("/api/quote", validate);
  const [service, setService] = useState("");

  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("service");
    if (wanted && services.some((s) => s.value === wanted)) setService(wanted);
  }, [services]);

  if (status === "success") {
    return (
      <Success
        title={strings.successTitle}
        text={strings.successText}
        again={strings.another}
        onAgain={reset}
        note={demo ? strings.demoNote : undefined}
      />
    );
  }

  const common = { errors, strings, onInput: clearError };
  return (
    <form ref={formRef} className="form" action="/api/quote" method="post" noValidate={enhanced} onSubmit={onSubmit}>
      <p className="form-required">{strings.required}</p>
      <div className="form-grid">
        <TextField name="name" label={strings.name} required autoComplete="name" maxLength={120} {...common} />
        <TextField name="email" type="email" label={strings.email} required autoComplete="email" maxLength={160} {...common} />
        <TextField name="company" label={strings.company} autoComplete="organization" maxLength={160} {...common} />
        <TextField name="phone" type="tel" label={strings.phone} autoComplete="tel" maxLength={40} {...common} />
        <TextField
          name="country"
          label={strings.country}
          autoComplete="country-name"
          maxLength={80}
          defaultValue={defaultCountry}
          {...common}
        />
        <SelectField
          name="service"
          label={strings.service}
          placeholder={strings.servicePlaceholder}
          options={[...services, { value: "other", label: strings.serviceOther }]}
          value={service}
          onChange={setService}
          {...common}
        />
        <SelectField
          name="budget"
          label={strings.budget}
          placeholder={strings.budgetPlaceholder}
          options={[...budgets.map((b) => ({ value: b, label: b })), { value: "unknown", label: strings.budgetUnknown }]}
          wide
          {...common}
        />
        <TextArea name="message" label={strings.message} hint={strings.messageHint} required {...common} />
        <ConsentField errors={errors} strings={strings} privacyHref={privacyHref} onInput={clearError} />
      </div>
      <Honeypot />
      <FormStatus status={status} globalError={globalError} strings={strings} />
      <SubmitButton status={status} label={strings.send} sending={strings.sending} />
    </form>
  );
}
