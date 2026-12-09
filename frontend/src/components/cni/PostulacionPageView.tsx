"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, CheckCircle2, Handshake, Loader2, ShieldCheck, UserRoundCheck } from "lucide-react";
import { BrandPageHero, brandHeroCta } from "@/src/components/cni/BrandPageHero";
import { ApiError } from "@/src/lib/api";
import {
  apiFieldErrors,
  beginSubmission,
  buildProjectApplicationPayload,
  DESCRIPTION_MAX,
  emptyProjectSubmission,
  feasibilityOptions,
  firstInvalidField,
  hondurasPresenceOptions,
  investmentRanges,
  projectStageOptions,
  projectTypeOptions,
  validateProjectSubmission,
  type FieldErrors,
  type ProjectSubmissionField,
  type ProjectSubmissionValues,
} from "@/src/lib/projectSubmission";
import { postulacionPageCopy } from "@/src/i18n/copy/postulacionPage";
import type { Locale } from "@/src/i18n/config";
import { resolveHref } from "@/src/i18n/path";
import { trackEvent } from "@/src/lib/analytics";
import { layout, type as t } from "@/src/lib/typography";
import { cn } from "@/src/lib/utils";
import { submitProjectApplication } from "@/src/services/forms";

type Option = { slug: string; name: string };
type State = "idle" | "submitting" | "success" | "validation-error" | "server-error";
type Labeled = Exclude<ProjectSubmissionField, "company_fax" | "consent">;

const HERO_IMAGE = "/images/home/proyecto-inversion.webp";
const WHY_ICONS = [UserRoundCheck, ShieldCheck, Handshake, BarChart3] as const;

const inputClass =
  "block w-full rounded-lg border border-cni-primary/15 bg-white px-4 py-3 font-body text-[15px] text-cni-primary outline-none transition placeholder:text-cni-primary/35 hover:border-cni-primary/30 focus:border-[#16744F] focus:ring-2 focus:ring-[#35A963]/20 aria-[invalid=true]:border-red-500 disabled:cursor-not-allowed disabled:opacity-60";

export function PostulacionPageView({
  locale,
  sectors,
  sectorsStatus = "ok",
}: {
  locale: Locale;
  sectors: ReadonlyArray<Option>;
  sectorsStatus?: "ok" | "error";
}) {
  const c = postulacionPageCopy[locale];
  const f = c.form;
  const [form, setForm] = useState<ProjectSubmissionValues>(emptyProjectSubmission);
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [reference, setReference] = useState("");
  const submittingRef = useRef(false);

  const setValue = (field: ProjectSubmissionField, value: string | boolean) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    if (state === "server-error" || state === "validation-error") setState("idle");
  };

  const focusFirst = (next: FieldErrors) =>
    requestAnimationFrame(() => {
      const field = firstInvalidField(next);
      if (!field) return;
      (document.getElementById(field) ?? document.querySelector<HTMLInputElement>(`[name="${field}"]`))?.focus();
    });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const guard = beginSubmission(submittingRef.current);
    if (!guard.allowed) return;
    const nextErrors = validateProjectSubmission(form, c.validation);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setState("validation-error");
      focusFirst(nextErrors);
      return;
    }
    submittingRef.current = true;
    setState("submitting");
    try {
      const response = await submitProjectApplication(buildProjectApplicationPayload(form, locale));
      setReference(response.reference_code);
      setState("success");
      const analytics = { form: "project_application", locale } as const;
      trackEvent("form_submit", analytics);
      trackEvent("lead_submit", analytics);
      requestAnimationFrame(() => document.getElementById("formulario")?.scrollIntoView({ behavior: "smooth" }));
    } catch (error) {
      const fieldErrors = error instanceof ApiError ? apiFieldErrors(error.data) : {};
      setErrors(fieldErrors);
      setState("server-error");
      if (Object.keys(fieldErrors).length) focusFirst(fieldErrors);
    } finally {
      submittingRef.current = false;
    }
  };

  const describedBy = (field: ProjectSubmissionField, extra?: string) =>
    [errors[field] ? `${field}-error` : "", extra ?? ""].filter(Boolean).join(" ") || undefined;
  const fieldProps = (field: ProjectSubmissionField) => ({
    id: field,
    name: field,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": describedBy(field),
  });
  const errorText = (field: ProjectSubmissionField) =>
    errors[field] ? (
      <p id={`${field}-error`} className="mt-2 font-body text-sm font-medium text-red-700">
        {errors[field]}
      </p>
    ) : null;
  const requiredMark = (
    <span className="ml-1.5 font-body text-[11px] font-normal text-[#c2410c]">({f.required})</span>
  );
  const Label = ({ field, required = true }: { field: Labeled; required?: boolean }) => (
    <label htmlFor={field} className="mb-2 block font-display text-[15px] font-bold text-cni-primary">
      {f.labels[field]}
      {required ? requiredMark : null}
    </label>
  );

  const radioGroup = <K extends "honduras_presence" | "project_type">(
    field: K,
    values: ReadonlyArray<keyof (typeof f.options)[K] & string>,
  ) => (
    <fieldset aria-describedby={describedBy(field)} aria-invalid={Boolean(errors[field])}>
      <legend className="mb-3 block font-display text-[15px] font-bold text-cni-primary">
        {f.labels[field]}
        {requiredMark}
      </legend>
      <div className="flex flex-wrap gap-3">
        {values.map((value, index) => {
          const checked = form[field] === value;
          return (
            <label
              key={value}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 font-body text-[15px] transition",
                checked
                  ? "border-[#16744F] bg-[#35A963]/[0.06] text-cni-primary"
                  : "border-cni-primary/15 bg-white text-cni-primary/80 hover:border-cni-primary/35",
              )}
            >
              <input
                type="radio"
                id={index === 0 ? field : undefined}
                name={field}
                value={value}
                checked={checked}
                onChange={() => setValue(field, value)}
                className="h-4 w-4 accent-[#16744F]"
              />
              {(f.options[field] as Record<string, string>)[value]}
            </label>
          );
        })}
      </div>
      {errorText(field)}
    </fieldset>
  );

  const select = <K extends "investment_range" | "feasibility_studies" | "project_stage">(
    field: K,
    values: ReadonlyArray<string>,
  ) => (
    <div>
      <Label field={field} />
      <select {...fieldProps(field)} value={form[field]} onChange={(e) => setValue(field, e.target.value)} className={inputClass}>
        <option value="">{f.select}</option>
        {values.map((value) => (
          <option key={value} value={value}>
            {(f.options[field] as Record<string, string>)[value]}
          </option>
        ))}
      </select>
      {errorText(field)}
    </div>
  );

  const text = (field: Labeled, props: React.InputHTMLAttributes<HTMLInputElement> = {}, required = true) => (
    <div>
      <Label field={field} required={required} />
      <input
        {...fieldProps(field)}
        value={form[field] as string}
        onChange={(e) => setValue(field, e.target.value)}
        className={inputClass}
        {...props}
      />
      {errorText(field)}
    </div>
  );

  const section = (title: string, children: React.ReactNode) => (
    <fieldset className="border-t border-cni-primary/10 pt-8">
      <legend className="float-left mb-8 w-full font-display text-2xl font-bold text-cni-primary">{title}</legend>
      <div className="clear-both space-y-7">{children}</div>
    </fieldset>
  );

  const reset = () => {
    setForm(emptyProjectSubmission);
    setErrors({});
    setReference("");
    setState("idle");
  };

  return (
    <div className="-mt-28 flex flex-1 flex-col bg-white">
      {/* 1 · Hero */}
      <BrandPageHero
        title={c.hero.title}
        description={`${c.hero.lead} ${c.hero.leadStrong} ${c.hero.leadRest}`}
        imageSrc={HERO_IMAGE}
        imageAlt=""
      >
        <a href="#formulario" className={brandHeroCta(true)}>
          {c.hero.cta}
        </a>
      </BrandPageHero>

      {/* 2 · ¿Por qué postular? */}
      <section aria-labelledby="why-title" className={cn("bg-[#f8f9fa]", layout.section)}>
        <div className={layout.container}>
          <header className="max-w-3xl">
            <h2 id="why-title" className={t.h2}>
              {c.why.title}
            </h2>
            <div className={cn("mt-5", t.sectionRule)} aria-hidden />
            <p className={cn("mt-6", t.lead)}>{c.why.description}</p>
          </header>
          <ol className="mt-14 grid grid-cols-1 border-t border-cni-primary/10 sm:grid-cols-2 lg:grid-cols-4">
            {c.why.items.map((item, index) => {
              const Icon = WHY_ICONS[index];
              return (
                <li
                  key={item.title}
                  className="border-b border-cni-primary/10 py-8 sm:px-6 sm:[&:nth-child(odd)]:pl-0 lg:border-b-0 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl font-extrabold leading-none tabular-nums text-cni-primary/15">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <Icon className="h-6 w-6 text-[#16744F]" strokeWidth={1.6} aria-hidden />
                  </div>
                  <h3 className="mt-6 font-display text-lg font-bold text-cni-primary">{item.title}</h3>
                  <p className={cn("mt-2", t.bodySm)}>{item.text}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 3 · Formulario (mismos campos que WordPress) */}
      <section id="formulario" aria-labelledby="form-title" className={cn("scroll-mt-28", layout.section)}>
        <div className="mx-auto max-w-3xl px-6">
          <h2 id="form-title" className={cn(t.h2, "text-center")}>
            {f.title}
          </h2>
          <div className={cn("mx-auto mt-5", t.sectionRule)} aria-hidden />

          {state === "success" ? (
            <div role="status" className="mt-14 rounded-2xl border border-[#35A963]/30 bg-[#35A963]/[0.05] px-8 py-12 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#16744F]" aria-hidden />
              <h3 className="mt-5 font-display text-2xl font-bold text-cni-primary">{c.success.title}</h3>
              <p className={cn("mx-auto mt-3 max-w-md", t.body)}>{c.success.text}</p>
              <p className="mt-6 font-body text-sm text-cni-primary/70">
                {c.success.reference}: <strong className="font-mono text-cni-primary">{reference}</strong>
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href={resolveHref(locale, "/")} className="rounded-lg bg-cni-primary px-6 py-3 font-headline text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#16744F]">
                  {c.success.home}
                </Link>
                <button type="button" onClick={reset} className="rounded-lg border border-cni-primary/20 px-6 py-3 font-headline text-[11px] font-bold uppercase tracking-[0.16em] text-cni-primary transition hover:border-cni-primary">
                  {c.success.another}
                </button>
              </div>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="mt-14 space-y-12">
              {section(
                f.sections.investor,
                <>
                  <div>
                    <p className="mb-2 font-display text-[15px] font-bold text-cni-primary">
                      {f.fullName}
                      {requiredMark}
                    </p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="first_name" className="mb-1.5 block font-body text-sm text-cni-primary/70">
                          {f.labels.first_name}
                        </label>
                        <input {...fieldProps("first_name")} autoComplete="given-name" maxLength={100} value={form.first_name} onChange={(e) => setValue("first_name", e.target.value)} className={inputClass} />
                        {errorText("first_name")}
                      </div>
                      <div>
                        <label htmlFor="last_name" className="mb-1.5 block font-body text-sm text-cni-primary/70">
                          {f.labels.last_name}
                        </label>
                        <input {...fieldProps("last_name")} autoComplete="family-name" maxLength={100} value={form.last_name} onChange={(e) => setValue("last_name", e.target.value)} className={inputClass} />
                        {errorText("last_name")}
                      </div>
                    </div>
                  </div>
                  {text("company_name", { autoComplete: "organization", maxLength: 200 })}
                  {text("job_title", { autoComplete: "organization-title", maxLength: 150 })}
                  {text("email", { type: "email", autoComplete: "email", maxLength: 254 })}
                  {text("website", { type: "url", inputMode: "url", placeholder: f.websitePlaceholder, maxLength: 500 }, false)}
                  {text("country", { autoComplete: "country-name", maxLength: 120 })}
                </>,
              )}

              {section(
                f.sections.project,
                <>
                  {text("project_name", { maxLength: 255 }, false)}
                  <div>
                    <Label field="sector" />
                    <select {...fieldProps("sector")} value={form.sector} disabled={sectorsStatus === "error"} onChange={(e) => setValue("sector", e.target.value)} className={inputClass}>
                      <option value="">{sectorsStatus === "error" ? c.sectorError : f.select}</option>
                      {sectors.map((option) => (
                        <option key={option.slug} value={option.slug}>
                          {option.name}
                        </option>
                      ))}
                    </select>
                    {errorText("sector")}
                  </div>
                  {radioGroup("honduras_presence", hondurasPresenceOptions)}
                  {radioGroup("project_type", projectTypeOptions)}
                  <div>
                    <Label field="project_description" />
                    <textarea
                      {...fieldProps("project_description")}
                      aria-describedby={describedBy("project_description", "project_description-count")}
                      rows={4}
                      maxLength={DESCRIPTION_MAX}
                      value={form.project_description}
                      onChange={(e) => setValue("project_description", e.target.value)}
                      className={cn(inputClass, "resize-y")}
                    />
                    <p id="project_description-count" className="mt-1.5 font-body text-xs text-cni-primary/55" aria-live="polite">
                      {f.counter(form.project_description.length, DESCRIPTION_MAX)}
                    </p>
                    {errorText("project_description")}
                  </div>
                  {select("investment_range", investmentRanges)}
                  {select("feasibility_studies", feasibilityOptions)}
                  {select("project_stage", projectStageOptions)}
                </>,
              )}

              <fieldset className="rounded-xl border border-cni-primary/10 bg-[#f8f9fa] p-6">
                <legend className="px-2 font-display text-[15px] font-bold text-cni-primary">
                  {f.sections.consent}
                  {requiredMark}
                </legend>
                <label className="flex items-start gap-4">
                  <input
                    {...fieldProps("consent")}
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => setValue("consent", e.target.checked)}
                    className="mt-1 h-5 w-5 shrink-0 accent-[#16744F]"
                  />
                  <span className="font-body text-sm leading-relaxed text-cni-primary/75">{f.labels.consent}</span>
                </label>
                {errorText("consent")}
              </fieldset>

              <div className="sr-only" aria-hidden>
                <label htmlFor="company_fax">Company fax</label>
                <input id="company_fax" name="company_fax" autoComplete="off" tabIndex={-1} maxLength={0} value={form.company_fax} onChange={(e) => setValue("company_fax", e.target.value)} />
              </div>

              {state === "server-error" ? (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 font-body text-sm font-medium text-red-800">
                  {c.serverError}
                </p>
              ) : null}

              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={state === "submitting"}
                  className="inline-flex min-w-48 items-center justify-center gap-3 rounded-lg bg-[#16744F] px-10 py-4 font-headline text-[12px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-cni-primary disabled:opacity-60"
                >
                  {state === "submitting" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
                  {state === "submitting" ? f.submitting : f.submit}
                  {state === "submitting" ? null : <ArrowRight className="h-4 w-4" aria-hidden />}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
