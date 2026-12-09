import { describe, expect, it } from "vitest";
import { apiFieldErrors, beginSubmission, buildProjectApplicationPayload, DESCRIPTION_MAX, emptyProjectSubmission, firstInvalidField, validateProjectSubmission } from "./projectSubmission";

const messages = { required: "required", email: "email", url: "url", description: "description", consent: "consent" };
const valid = {
  ...emptyProjectSubmission,
  first_name: " Ada ", last_name: " Lovelace ", company_name: "CNI", job_title: "CEO", email: "ada@example.com",
  country: "HN", project_name: "", sector: "energia", honduras_presence: "evaluating", project_type: "new",
  project_description: "Parque solar.", investment_range: "10m_50m", feasibility_studies: "in_progress",
  project_stage: "planning", consent: true,
};

describe("project submission", () => {
  it("validates required values and returns deterministic first field", () => {
    const errors = validateProjectSubmission(emptyProjectSubmission, messages);
    expect(errors.email).toBe("email");
    expect(errors.project_stage).toBe("required");
    expect(errors.project_name).toBeUndefined();
    expect(firstInvalidField(errors)).toBe("first_name");
  });
  it("accepts a valid application (project name optional, like WordPress)", () => expect(validateProjectSubmission(valid, messages)).toEqual({}));
  it("limits the short description to 150 characters", () => {
    expect(validateProjectSubmission({ ...valid, project_description: "x".repeat(DESCRIPTION_MAX + 1) }, messages).project_description).toBe("description");
  });
  it("builds the API payload with trimmed values and locale", () => expect(buildProjectApplicationPayload(valid, "en")).toMatchObject({
    locale: "en", first_name: "Ada", last_name: "Lovelace", job_title: "CEO", honduras_presence: "evaluating",
    project_type: "new", investment_range: "10m_50m", feasibility_studies: "in_progress", project_stage: "planning", company_fax: "",
  }));
  it("omits an empty website", () => expect(buildProjectApplicationPayload(valid)).not.toHaveProperty("website"));
  it("maps DRF field errors and ignores unknown keys", () => expect(apiFieldErrors({ email: ["Taken"], source: ["No"] })).toEqual({ email: "Taken" }));
  it("guards double submission", () => { expect(beginSubmission(false).allowed).toBe(true); expect(beginSubmission(true).allowed).toBe(false); });
});
