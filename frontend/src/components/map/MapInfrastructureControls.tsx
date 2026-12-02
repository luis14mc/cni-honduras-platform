import { Anchor, Plane, Route } from "lucide-react";
import type { InvestmentMapCopy } from "@/src/i18n/copy/investmentMap";
import type { InfrastructureCache, InfrastructureLayer, RoadCorridorFeatureCollection } from "@/src/lib/types/investment-map";

type Status = "idle" | "loading" | "ready" | "error";
const layers = [
  { value: "airport", Icon: Plane },
  { value: "port", Icon: Anchor },
] as const;

export function MapInfrastructureControls({
  copy, active, cache, status, labels, roadsActive, roads, roadsStatus, onToggle, onToggleRoads,
}: {
  copy: InvestmentMapCopy;
  active: ReadonlySet<InfrastructureLayer>;
  cache: InfrastructureCache;
  status: Record<InfrastructureLayer, Status>;
  labels: Record<InfrastructureLayer, string>;
  roadsActive: boolean;
  roads: RoadCorridorFeatureCollection | null;
  roadsStatus: Status;
  onToggle: (layer: InfrastructureLayer) => void;
  onToggleRoads: () => void;
}) {
  const controls = [
    ...layers.map(({ value, Icon }) => ({
      value, Icon, label: labels[value], checked: active.has(value),
      count: cache[value]?.features.length, status: status[value], toggle: () => onToggle(value),
    })),
    {
      value: "roads", Icon: Route, label: copy.roadNetwork, checked: roadsActive,
      count: roads?.features.length, status: roadsStatus, toggle: onToggleRoads,
    },
  ];

  return (
    <details className="rounded-xl border border-white/10 bg-[#001a33]/45 p-3">
      <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider text-cni-gold">
        {copy.infrastructureLayers}
      </summary>
      {controls.map(({ value, Icon, label, checked, count, status, toggle }) => (
        <div key={value} className="mt-2">
          <label className="flex min-h-8 cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={checked} onChange={toggle} className="h-4 w-4 accent-[var(--cni-tertiary-gold)]" />
            <Icon aria-hidden size={16} />
            <span>{label}{count === undefined ? "" : ` · ${count}`}</span>
          </label>
          {checked && status === "loading" && <p role="status" className="ml-6 text-xs">{copy.layerLoading}</p>}
          {checked && status === "error" && <p role="alert" className="ml-6 text-xs text-red-200">{copy.layerError}</p>}
        </div>
      ))}
    </details>
  );
}
