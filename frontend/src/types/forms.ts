export interface ProjectApplicationPayload {
  /** Idioma de la respuesta automática al inversionista. */
  locale?: "es" | "en";
  first_name: string;
  last_name: string;
  company_name: string;
  job_title: string;
  email: string;
  website?: string;
  country: string;
  project_name: string;
  sector: string;
  honduras_presence: "yes" | "no" | "evaluating";
  project_type: "new" | "expansion";
  project_description: string;
  investment_range: "2m_10m" | "10m_50m" | "50m_100m" | "over_100m";
  feasibility_studies: "yes" | "in_progress" | "no";
  project_stage: "planning" | "permits" | "execution" | "operating";
  consent: boolean;
  company_fax: string;
}

export interface ProjectApplicationResponse {
  reference_code: string;
  status: string;
  created_at: string;
}
