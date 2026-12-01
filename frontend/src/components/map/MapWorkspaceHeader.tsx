import { Circle, Diamond, Star } from "lucide-react";
import type { Locale } from "@/src/i18n/config";
import type { InvestmentMapCopy } from "@/src/i18n/copy/investmentMap";
import type { MapItemKind } from "@/src/lib/types/investment-map";
import { sectorPalette } from "@/src/lib/sectorVisuals";
import type { Sector } from "@/src/types/investment";
import type { MapMode } from "./MapDepartmentCard";

export function MapWorkspaceHeader({ locale, copy, mode, onModeChange }: {
  locale: Locale;
  copy: InvestmentMapCopy;
  mode: MapMode;
  onModeChange: (mode: MapMode) => void;
}) {
  return (
    <header className="cni-map-header">
      <div>
        <h1 className="font-headline text-2xl font-extrabold tracking-tight sm:text-3xl">{copy.title}</h1>
        <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">{copy.description}</p>
      </div>
      <div role="group" aria-label={locale === "es" ? "Modo del mapa" : "Map mode"} className="cni-map-modes">
        {([
          ["statistics", locale === "es" ? "Estadísticas por departamento" : "Department statistics"],
          ["projects", locale === "es" ? "Proyectos y oportunidades" : "Projects and opportunities"],
          ["infrastructure", locale === "es" ? "Infraestructura estratégica" : "Strategic infrastructure"],
        ] as const).map(([value, label]) => (
          <button key={value} type="button" aria-pressed={mode === value} onClick={() => onModeChange(value)}>{label}</button>
        ))}
      </div>
    </header>
  );
}

export function MapLayerBar({ locale, sectors, activeSector, sectorLayers, enabledKinds, kindCounts, sectorCounts, toggleKind, toggleSector }: {
  locale: Locale;
  sectors: Sector[];
  activeSector: string;
  sectorLayers: string[];
  enabledKinds: readonly MapItemKind[];
  kindCounts: Record<MapItemKind, number>;
  sectorCounts: Map<string, number>;
  toggleKind: (kind: MapItemKind) => void;
  toggleSector: (slug: string) => void;
}) {
  return (
    <div className="cni-map-layerbar" aria-label={locale === "es" ? "Capas y sectores" : "Layers and sectors"} role="group">
      {([
        ["project", locale === "es" ? "Proyectos" : "Projects", Circle],
        ["opportunity", locale === "es" ? "Oportunidades" : "Opportunities", Diamond],
        ["case", locale === "es" ? "Casos de éxito" : "Success stories", Star],
      ] as const).map(([kind, label, Icon]) => (
        <button type="button" key={kind} aria-pressed={enabledKinds.includes(kind)} onClick={() => toggleKind(kind)}>
          <Icon aria-hidden size={13} />{label} · {kindCounts[kind]}
        </button>
      ))}
      {sectors.map((sector) => (
        <button type="button" key={sector.slug} aria-pressed={activeSector === sector.slug || sectorLayers.includes(sector.slug)} onClick={() => toggleSector(sector.slug)}>
          <span aria-hidden className="cni-map-layer-dot" style={{ backgroundColor: sectorPalette(sector).accent }} />
          {sector.name} · {sectorCounts.get(sector.slug) ?? 0}
        </button>
      ))}
    </div>
  );
}
