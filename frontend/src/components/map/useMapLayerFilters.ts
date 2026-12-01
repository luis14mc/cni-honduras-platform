import { useMemo, useState } from "react";
import { MAP_ITEM_KINDS, type MapItemKind, type MapKindFilter, type MapInvestmentProject, type MapQueryState } from "@/src/lib/types/investment-map";

export function useMapLayerFilters(initialQueryState: MapQueryState) {
  const [kindFilter, setSingleKind] = useState<MapKindFilter>(initialQueryState.kind ?? "all");
  const [kindLayers, setKindLayers] = useState(initialQueryState.kinds ?? "");
  const [sectorLayers, setSectorLayers] = useState(initialQueryState.sectors?.split(",") ?? []);
  const enabledKinds = kindLayers ? MAP_ITEM_KINDS.filter((kind) => kindLayers.split(",").includes(kind))
    : kindFilter === "all" ? MAP_ITEM_KINDS : [kindFilter];

  function setKindFilter(kind: MapKindFilter) {
    setSingleKind(kind);
    setKindLayers("");
  }

  function toggleKind(kind: MapItemKind) {
    const next = enabledKinds.includes(kind) ? enabledKinds.filter((entry) => entry !== kind) : [...enabledKinds, kind];
    setSingleKind("all");
    setKindLayers(next.length === MAP_ITEM_KINDS.length ? "" : next.join(",") || "none");
  }

  return { kindFilter, kindLayers, sectorLayers, setSectorLayers, enabledKinds, setKindFilter, toggleKind };
}

export function useMapLayerResults(
  scopedProjects: MapInvestmentProject[],
  territorialCatalog: MapInvestmentProject[],
  kindLayers: string,
  sectorLayers: string[],
) {
  const visibleProjects = useMemo(() => scopedProjects.filter((item) =>
    (!kindLayers || kindLayers.split(",").includes(item.kind ?? "project"))
    && (!sectorLayers.length || sectorLayers.includes(item.sector?.slug ?? "")),
  ), [scopedProjects, kindLayers, sectorLayers]);
  const kindCounts = useMemo(() => {
    const counts = { project: 0, opportunity: 0, case: 0 };
    for (const item of scopedProjects) {
      if (!sectorLayers.length || sectorLayers.includes(item.sector?.slug ?? "")) counts[item.kind ?? "project"]++;
    }
    return counts;
  }, [scopedProjects, sectorLayers]);
  const sectorCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of territorialCatalog) {
      const slug = item.sector?.slug;
      if (slug) counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
    return counts;
  }, [territorialCatalog]);
  return { visibleProjects, kindCounts, sectorCounts };
}
