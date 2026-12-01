"use client";

import { GeoJSON, MapContainer, Pane } from "react-leaflet";

import "leaflet/dist/leaflet.css";
import { HONDURAS_CENTER, HONDURAS_BOUNDS } from "./mapLeafletVisuals";
import type { LeafletMapProps } from "./leafletMapProps";
import { ViewportController } from "./MapViewportController";
import { MapLayer } from "./MapLayer";
import { MapMarkerLayers } from "./MapMarkerLayers";
import { MapDepartmentConnector, MapDepartmentMarkers } from "./MapDepartmentMarkers";
import neighbors from "./neighbor-context.json";

export function InvestmentMapLeaflet(props: LeafletMapProps) {
  const { data, selectedDepartmentSlug, selectedMunicipalitySlug, municipalities,
    selectedProjectPosition, projectFocusKey, zoomInLabel, zoomOutLabel,
    mapAriaLabel, mapInstructions, regionMode, regions, selectedRegionCode } = props;
  const selectedRegion = regionMode && selectedRegionCode
    ? regions?.features.find((feature) => feature.properties.code === selectedRegionCode) ?? null
    : null;

  const maxZoom = 12;
  return (
    <MapContainer
      center={HONDURAS_CENTER}
      zoom={7}
      minZoom={5}
      maxZoom={maxZoom}
      maxBounds={HONDURAS_BOUNDS}
      maxBoundsViscosity={0.92}
      scrollWheelZoom={false}
      zoomSnap={0.25}
      zoomControl
      attributionControl={false}
      className="h-full w-full"
      style={{ background: "#171d38" }}
      aria-label={mapAriaLabel}
      aria-description={mapInstructions}
    >
      <ViewportController
        data={data}
        selectedDepartmentSlug={selectedDepartmentSlug}
        selectedMunicipalitySlug={selectedMunicipalitySlug}
        municipalities={municipalities}
        selectedProjectPosition={selectedProjectPosition}
        projectFocusKey={projectFocusKey}
        zoomInLabel={zoomInLabel}
        zoomOutLabel={zoomOutLabel}
        selectedRegion={selectedRegion}
      />
      <Pane name="cni-neighbor-context" style={{ zIndex: 310, pointerEvents: "none" }}>
        <GeoJSON data={neighbors as GeoJSON.GeoJsonObject} interactive={false}
          style={{ color:"#505975", weight:1, fillColor:"#242c48", fillOpacity:1 }} />
      </Pane>
      <MapLayer {...props} />
      <MapDepartmentMarkers {...props} />
      <MapDepartmentConnector {...props} />
      <MapMarkerLayers {...props} />
    </MapContainer>
  );
}
