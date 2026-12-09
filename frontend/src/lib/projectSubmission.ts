import { z } from "zod";
import type { ProjectApplicationPayload } from "@/src/types/forms";

export const investmentRanges = ["2m_10m", "10m_50m", "50m_100m", "over_100m"] as const;
export const hondurasPresenceOptions = ["yes", "no", "evaluating"] as const;
export const projectTypeOptions = ["new", "expansion"] as const;
export const feasibilityOptions = ["yes", "in_progress", "no"] as const;
export const projectStageOptions = ["planning", "permits", "execution", "operating"] as const;
export const DESCRIPTION_MAX = 150;

/** Mismos campos y orden que el formulario de WordPress. */
export const projectSubmissionFields = [
  "first_name", "last_name", "company_name", "job_title", "email", "website", "country",
  "project_name", "sector", "honduras_presence", "project_type", "project_description",
  "investment_range", "feasibility_studies", "project_stage", "consent", "company_fax",
] as const;
export type ProjectSubmissionField = (typeof projectSubmissionFields)[number];
export type ProjectSubmissionValues = Record<Exclude<ProjectSubmissionField, "consent">, string> & { consent: boolean };
export type FieldErrors = Partial<Record<ProjectSubmissionField, string>>;

export const emptyProjectSubmission: ProjectSubmissionValues = {
  first_name: "", last_name: "", company_name: "", job_title: "", email: "", website: "", country: "",
  project_name: "", sector: "", honduras_presence: "", project_type: "", project_description: "",
  investment_range: "", feasibility_studies: "", project_stage: "", consent: false, company_fax: "",
};

const required = z.string().trim().min(1);
const schema = z.object({
  first_name: required,
  last_name: required,
  company_name: required,
  job_title: required,
  email: z.string().trim().email(),
  website: z.union([z.literal(""), z.string().trim().url()]),
  country: required,
  project_name: z.string(),
  sector: required,
  honduras_presence: z.enum(hondurasPresenceOptions),
  project_type: z.enum(projectTypeOptions),
  project_description: z.string().trim().min(1).max(DESCRIPTION_MAX),
  investment_range: z.enum(investmentRanges),
  feasibility_studies: z.enum(feasibilityOptions),
  project_stage: z.enum(projectStageOptions),
  consent: z.literal(true),
  company_fax: z.string().max(0),
});

export function validateProjectSubmission(values: ProjectSubmissionValues, messages: Record<"required" | "email" | "url" | "description" | "consent", string>): FieldErrors {
  const result = schema.safeParse(values);
  if (result.success) return {};
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ProjectSubmissionField;
    if (errors[field]) continue;
    if (field === "email") errors[field] = messages.email;
    else if (field === "website") errors[field] = messages.url;
    else if (field === "project_description" && values.project_description.trim()) errors[field] = messages.description;
    else if (field === "consent") errors[field] = messages.consent;
    else errors[field] = messages.required;
  }
  return errors;
}

export function firstInvalidField(errors: FieldErrors): ProjectSubmissionField | undefined {
  return projectSubmissionFields.find((field) => Boolean(errors[field]));
}

export function buildProjectApplicationPayload(
  values: ProjectSubmissionValues,
  locale: ProjectApplicationPayload["locale"] = "es",
): ProjectApplicationPayload {
  const text = (value: string) => value.trim();
  return {
    locale,
    first_name: text(values.first_name),
    last_name: text(values.last_name),
    company_name: text(values.company_name),
    job_title: text(values.job_title),
    email: text(values.email),
    ...(text(values.website) ? { website: text(values.website) } : {}),
    country: text(values.country),
    project_name: text(values.project_name),
    sector: values.sector,
    honduras_presence: values.honduras_presence as ProjectApplicationPayload["honduras_presence"],
    project_type: values.project_type as ProjectApplicationPayload["project_type"],
    project_description: text(values.project_description),
    investment_range: values.investment_range as ProjectApplicationPayload["investment_range"],
    feasibility_studies: values.feasibility_studies as ProjectApplicationPayload["feasibility_studies"],
    project_stage: values.project_stage as ProjectApplicationPayload["project_stage"],
    consent: values.consent,
    company_fax: values.company_fax,
  };
}

export function apiFieldErrors(data: unknown): FieldErrors {
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  const errors: FieldErrors = {};
  for (const field of projectSubmissionFields) {
    const value = (data as Record<string, unknown>)[field];
    if (typeof value === "string") errors[field] = value;
    else if (Array.isArray(value) && typeof value[0] === "string") errors[field] = value[0];
  }
  return errors;
}

export function beginSubmission(inFlight: boolean): { allowed: boolean; inFlight: boolean } {
  return inFlight ? { allowed: false, inFlight: true } : { allowed: true, inFlight: true };
}
