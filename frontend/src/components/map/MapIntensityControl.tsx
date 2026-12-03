import type { Locale } from "@/src/i18n/config";
import { INVESTMENT_BANDS } from "./mapInvestmentIntensity";

export function MapIntensityControl({ locale, enabled, onToggle }: {
  locale: Locale; enabled: boolean; onToggle: () => void;
}) {
  const label = locale === "es" ? "Intensidad de inversión" : "Investment intensity";
  return (
    <div className="cni-map-intensity">
      <button type="button" className="cni-map-icon" aria-pressed={enabled} onClick={onToggle}>{label}</button>
      {enabled && <ul className="mt-2 space-y-1 rounded-lg bg-[#222b49] p-2 text-xs" aria-label={label}>
        {INVESTMENT_BANDS.map(({ minimum, color, label }) => (
          <li key={minimum} className="flex items-center gap-2">
            <span className="size-3 rounded-sm border border-white/40" style={{ background: color }} aria-hidden />
            {label[locale]}
          </li>
        ))}
      </ul>}
    </div>
  );
}
