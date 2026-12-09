"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, CheckCircle2, Handshake, Loader2, ShieldCheck, UserRoundCheck } from "lucide-react";
import Image from "next/image";
import { brandHeroCta } from "@/src/components/cni/BrandPageHero";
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

type Step = 1 | 2 | 3;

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
  const [activeStep, setActiveStep] = useState<Step>(1);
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
    <fieldset className="md:col-span-2" aria-describedby={describedBy(field)} aria-invalid={Boolean(errors[field])}>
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
    wide = false,
  ) => (
    <div className={wide ? "md:col-span-2" : undefined}>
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

  const text = (field: Labeled, props: React.InputHTMLAttributes<HTMLInputElement> = {}, required = true, wide = false) => (
    <div className={wide ? "md:col-span-2" : undefined}>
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

  const section = (step: Step, title: string, children: React.ReactNode) => (
    <fieldset
      id={`paso-${step}`}
      onFocusCapture={() => setActiveStep(step)}
      className="scroll-mt-32 rounded-2xl border border-cni-primary/10 bg-white p-6 md:p-10"
    >
      <legend className="sr-only">{title}</legend>
      <div className="mb-8 flex items-baseline gap-4 border-b border-cni-primary/10 pb-5" aria-hidden>
        <span className="font-display text-3xl font-extrabold leading-none tabular-nums text-[#35A963]">{`0${step}`}</span>
        <span className="font-display text-xl font-bold text-cni-primary md:text-2xl">{title}</span>
      </div>
      <div className="grid grid-cols-1 gap-x-6 gap-y-7 md:grid-cols-2">{children}</div>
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
      {/* 1 · Hero: texto a la izquierda, render del proyecto a la derecha */}
      <header className="relative overflow-hidden bg-cni-primary pt-36 pb-20 text-white md:pt-44 md:pb-28">
        <div className="site-footer-mesh pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden />
        <div className={cn(layout.container, "relative grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-20")}>
          <div>
            <h1 className={cn("text-white", t.heroTitle)}>{c.hero.title}</h1>
            <p className={cn("mt-7 max-w-xl text-white/75", t.heroLead)}>
              {c.hero.lead} <strong className="font-semibold text-white">{c.hero.leadStrong}</strong> {c.hero.leadRest}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-6">
              <a href="#formulario" className={cn(brandHeroCta(true), "inline-flex items-center gap-3")}>
                {c.hero.cta}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
              <a href="#why-title" className="font-headline text-[11px] font-bold uppercase tracking-[0.2em] text-white/70 underline-offset-8 transition hover:text-white hover:underline">
                {c.why.title}
              </a>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -left-4 -top-4 h-24 w-24 border-l-2 border-t-2 border-[#35A963] md:-left-6 md:-top-6" aria-hidden />
            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl ring-1 ring-white/10">
              <Image src={HERO_IMAGE} alt="" fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            </div>
          </div>
        </div>
      </header>

      {/* 2 · ¿Por qué postular? */}
      <section aria-labelledby="why-title" className={cn("bg-[#f8f9fa]", layout.section)}>
        <div className={layout.container}>
          <header className="max-w-3xl scroll-mt-32">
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
      <section id="formulario" aria-labelledby="form-title" className={cn("scroll-mt-28 bg-[#f4f5f8]", layout.section)}>
        <div className={cn(layout.container, "grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-16")}>
          <aside className="lg:sticky lg:top-32 lg:self-start">
            <h2 id="form-title" className={t.h2}>
              {f.title}
            </h2>
            <div className={cn("mt-5", t.sectionRule)} aria-hidden />
            {state === "success" ? null : (
              <ol className="mt-10 hidden space-y-1 lg:block">
                {([f.sections.investor, f.sections.project, f.sections.consent] as const).map((title, index) => {
                  const step = (index + 1) as Step;
                  const active = activeStep === step;
                  return (
                    <li key={title}>
                      <a
                        href={`#paso-${step}`}
                        aria-current={active ? "step" : undefined}
                        className={cn(
                          "flex items-center gap-4 border-l-2 py-3 pl-5 transition-colors",
                          active ? "border-[#35A963] text-cni-primary" : "border-cni-primary/10 text-cni-primary/45 hover:text-cni-primary/80",
                        )}
                      >
                        <span className="font-mono text-xs tabular-nums">{`0${step}`}</span>
                        <span className="font-display text-[15px] font-bold">{title}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            )}
            <p className="mt-10 flex gap-3 font-body text-sm leading-relaxed text-cni-primary/60">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16744F]" aria-hidden />
              {c.why.items[1].text}
            </p>
          </aside>

          <div>

          {state === "success" ? (
            <div role="status" className="rounded-2xl border border-[#35A963]/30 bg-[#35A963]/[0.05] px-8 py-12 text-center">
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
            <form noValidate onSubmit={submit} className="space-y-6">
              {section(
                1,
                f.sections.investor,
                <>
                  <div className="md:col-span-2">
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
                  {text("country", { autoComplete: "country-name", maxLength: 120 }, true, true)}
                </>,
              )}

              {section(
                2,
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
                  <div className="md:col-span-2">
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
                  {select("project_stage", projectStageOptions, true)}
                </>,
              )}

              {section(
                3,
                f.sections.consent,
                <div className="md:col-span-2">
                  <label className="flex items-start gap-4 rounded-xl border border-cni-primary/10 bg-[#f8f9fa] p-5">
                    <input
                      {...fieldProps("consent")}
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => setValue("consent", e.target.checked)}
                      className="mt-1 h-5 w-5 shrink-0 accent-[#16744F]"
                    />
                    <span className="font-body text-sm leading-relaxed text-cni-primary/75">
                      {f.labels.consent}
                      {requiredMark}
                    </span>
                  </label>
                  {errorText("consent")}
                </div>,
              )}

              <div className="sr-only" aria-hidden>
                <label htmlFor="company_fax">Company fax</label>
                <input id="company_fax" name="company_fax" autoComplete="off" tabIndex={-1} maxLength={0} value={form.company_fax} onChange={(e) => setValue("company_fax", e.target.value)} />
              </div>

              {state === "server-error" ? (
                <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 font-body text-sm font-medium text-red-800">
                  {c.serverError}
                </p>
              ) : null}

              <div className="flex justify-end">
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
        </div>
      </section>
    </div>
  );
}
