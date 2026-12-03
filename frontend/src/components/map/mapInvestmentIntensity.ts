// Resolved value of --cni-tertiary-gold for SVG and the intensity legend.
export const CNI_GREEN = "#35A963";

export const INVESTMENT_BANDS = [
  { minimum: 0, color: "#FFFFFF", label: { es: "Sin monto", en: "No amount" } },
  { minimum: 0.01, color: "#D9EEDF", label: { es: "< USD 10 MM", en: "< USD 10 MM" } },
  { minimum: 10_000_000, color: "#A9DABC", label: { es: "USD 10–<100 MM", en: "USD 10–<100 MM" } },
  { minimum: 100_000_000, color: "#73C393", label: { es: "USD 100–<1,000 MM", en: "USD 100–<1,000 MM" } },
  { minimum: 1_000_000_000, color: CNI_GREEN, label: { es: "≥ USD 1,000 MM", en: "≥ USD 1,000 MM" } },
] as const;

export function investmentBand(value?: string | null) {
  const amount = Number(value);
  for (let index = INVESTMENT_BANDS.length - 1; index > 0; index--) {
    if (amount >= INVESTMENT_BANDS[index].minimum) return INVESTMENT_BANDS[index];
  }
  return INVESTMENT_BANDS[0];
}
