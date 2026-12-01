import type { Locale } from "@/src/i18n/config";
import type { DepartmentProperties } from "@/src/lib/types/investment-map";
import type { Sector } from "@/src/types/investment";

const AMOUNT_BANDS = [
  { id: "all", min: "", max: "", es: "Todos los montos", en: "All amounts" },
  { id: "small", min: "", max: "9999999.99", es: "Menos de USD 10 MM", en: "Under USD 10 MM" },
  { id: "medium", min: "10000000", max: "100000000", es: "USD 10–100 MM", en: "USD 10–100 MM" },
  { id: "large", min: "100000000.01", max: "", es: "Más de USD 100 MM", en: "Over USD 100 MM" },
] as const;

export function MapProposalFilters({
  locale, departments, department, sectors, sector, sectorLayers, stages, stage, minInvestment, maxInvestment,
  onDepartment, onSector, onStage, onAmount,
}: {
  locale: Locale;
  departments: DepartmentProperties[];
  department: DepartmentProperties | null;
  sectors: Sector[];
  sector: string;
  sectorLayers: string[];
  stages: Record<string, string>;
  stage: string;
  minInvestment: string;
  maxInvestment: string;
  onDepartment: (department: DepartmentProperties | null) => void;
  onSector: (sector: string) => void;
  onStage: (stage: string) => void;
  onAmount: (min: string, max: string) => void;
}) {
  const es = locale === "es";
  const amount = AMOUNT_BANDS.find(({ min, max }) => min === minInvestment && max === maxInvestment)?.id ?? "custom";
  return (
    <div className="cni-map-proposal-filters">
      <label>
        {es ? "Departamento" : "Department"}
        <select value={department?.slug ?? ""} onChange={(event) => onDepartment(departments.find(({ slug }) => slug === event.target.value) ?? null)}>
          <option value="">{es ? "Todos los departamentos" : "All departments"}</option>
          {departments.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
        </select>
      </label>
      <label>
        Sector
        <select value={sectorLayers.length ? "selected-sectors" : sector} onChange={(event) => onSector(event.target.value)}>
          {sectorLayers.length > 0 && <option value="selected-sectors" disabled>{es ? "Sectores seleccionados" : "Selected sectors"}</option>}
          <option value="all">{es ? "Todos los sectores" : "All sectors"}</option>
          {sectors.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
        </select>
      </label>
      <label>
        {es ? "Monto" : "Amount"}
        <select value={amount} onChange={(event) => {
          const band = AMOUNT_BANDS.find(({ id }) => id === event.target.value);
          if (band) onAmount(band.min, band.max);
        }}>
          {amount === "custom" && <option value="custom">{es ? "Rango personalizado" : "Custom range"}</option>}
          {AMOUNT_BANDS.map((band) => <option key={band.id} value={band.id}>{band[locale]}</option>)}
        </select>
      </label>
      <label>
        {es ? "Etapa" : "Stage"}
        <select value={stage} onChange={(event) => onStage(event.target.value)}>
          <option value="">{es ? "Todas las etapas" : "All stages"}</option>
          {Object.entries(stages).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </label>
    </div>
  );
}
