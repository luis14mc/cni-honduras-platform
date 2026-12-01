import L from "leaflet";
import { Marker, Pane, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { LeafletMapProps } from "./leafletMapProps";
import { formatMapInvestment } from "@/src/lib/types/investment-map";

export function MapDepartmentMarkers({ data, summaries, mode, locale, selectedDepartmentSlug, onSelectDepartment }: LeafletMapProps) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  if (mode === "infrastructure" || (mode === "projects" && zoom >= 8)) return null;

  return <Pane name="cni-department-counts" style={{zIndex: 459}}>
    {data.features.map(({ properties, geometry }) => {
      if (!geometry || properties.slug === selectedDepartmentSlug) return null;
      const summary = summaries.get(properties.slug);
      const lat = summary?.department.center_lat ?? properties.center_lat;
      const lng = summary?.department.center_lng ?? properties.center_lng;
      if (lat == null || lng == null || !summary) return null;
      const { projects_count: projects, opportunities_count: opportunities } = summary;
      if (mode === "projects" && !projects && !opportunities) return null;
      const size = mode === "statistics" ? 12 : 36;
      return <Marker key={properties.slug} position={[lat, lng]} title={properties.name}
        icon={L.divIcon({
          className: mode === "statistics" ? "cni-map-centroid" : "cni-map-count",
          iconSize:[size,size], iconAnchor:[size/2,size/2],
          html: mode === "statistics" ? "" : `<b>${projects}</b><span>${opportunities}</span>`,
        })}
        eventHandlers={{click:()=>onSelectDepartment(properties),keydown:({originalEvent})=>{
          if (originalEvent.key === "Enter" || originalEvent.key === " ") {
            originalEvent.preventDefault();
            onSelectDepartment(properties);
          }
        }}}>
        <Tooltip direction="top">
          <strong>{properties.name}</strong><br />
          {projects} {locale === "es" ? "proyectos" : "projects"} · {opportunities} {locale === "es" ? "oportunidades" : "opportunities"}<br />
          {formatMapInvestment(summary.total_investment, locale)}
        </Tooltip>
      </Marker>;
    })}
  </Pane>;
}

export function MapDepartmentConnector({ data, summaries, selectedDepartmentSlug }: LeafletMapProps) {
  const map = useMap();
  const [box, setBox] = useState<number[] | null>(null);
  useEffect(() => {
    const mapElement = map.getContainer();
    const viewport = mapElement.closest(".cni-map-viewport");
    const feature = data.features.find(({properties}) => properties.slug === selectedDepartmentSlug);
    if (!viewport || !feature?.geometry || !selectedDepartmentSlug) return;
    const center = summaries.get(selectedDepartmentSlug)?.department;
    const update = () => {
      const card = viewport.querySelector("[data-map-card]");
      if (!card) return setBox(null);
      const area = mapElement.getBoundingClientRect();
      const target = card.getBoundingClientRect();
      const fallback = L.geoJSON(feature as unknown as GeoJSON.GeoJsonObject).getBounds().getCenter();
      const pos = map.latLngToContainerPoint(center?.center_lat != null && center.center_lng != null
        ? [center.center_lat, center.center_lng] : fallback);
      setBox([pos.x,pos.y,target.left-area.left,target.top-area.top+30]);
    };
    map.on("move zoom resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    update();
    return () => { map.off("move zoom resize", update); observer.disconnect(); };
  }, [map,data,summaries,selectedDepartmentSlug]);
  if (!selectedDepartmentSlug || !box) return null;
  const [x,y,toX,toY] = box;
  const middle = (x+toX)/2;
  return createPortal(
    <svg className="cni-map-linkline" aria-hidden="true">
      <path d={`M${x} ${y} C${middle} ${y},${middle} ${toY},${toX} ${toY}`}
        fill="none" stroke="#d2f39f" strokeWidth="2" strokeDasharray="3 7" />
      <circle cx={x} cy={y} r="4" fill="#d2f39f" />
    </svg>, map.getContainer().closest(".cni-map-viewport")!,
  );
}
