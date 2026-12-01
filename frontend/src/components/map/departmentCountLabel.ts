import type { Locale } from "@/src/i18n/config";

export function departmentCountLabel(name: string, projects: number, opportunities: number, locale: Locale) {
  const es = locale === "es";
  const number = new Intl.NumberFormat(es ? "es-HN" : "en-US");
  const projectLabel = projects === 1 ? (es ? "proyecto" : "project") : (es ? "proyectos" : "projects");
  const opportunityLabel = opportunities === 1 ? (es ? "oportunidad" : "opportunity") : (es ? "oportunidades" : "opportunities");
  return `${name}: ${number.format(projects)} ${projectLabel} ${es ? "y" : "and"} ${number.format(opportunities)} ${opportunityLabel}`;
}
