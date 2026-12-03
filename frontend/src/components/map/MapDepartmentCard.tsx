"use client";

import { ArrowUpRight, X } from "lucide-react";
import Image from "next/image";
import { formatUsdPortfolioTotal, formatUsdShort } from "@/src/lib/formatUsdShort";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Locale } from "@/src/i18n/config";
import { SectorIcon } from "@/src/components/cni/SectorIcon";
import { departmentArea, departmentCorridors } from "./mapDepartmentIndicators";
import { sectorPalette } from "@/src/lib/sectorVisuals";
import {
  formatMapJobs, type DepartmentProperties, type GeoJSONGeometry, type InfrastructureFeature, type RoadCorridorFeatureCollection,
  type MapDepartmentSummary, type MapInvestmentProject,
} from "@/src/lib/types/investment-map";

export type MapMode = "statistics" | "projects" | "infrastructure";

export function MapDepartmentCard({ locale, mode, department, summary, onClose, onProposals, infrastructure, geometry, roads }: {
  locale: Locale;
  mode: MapMode;
  department: DepartmentProperties;
  summary?: MapDepartmentSummary;
  onClose: () => void;
  onProposals: () => void;
  infrastructure: InfrastructureFeature[];
  geometry?: GeoJSONGeometry | null;
  roads: RoadCorridorFeatureCollection | null;
}) {
  const es = locale === "es";
  const number = new Intl.NumberFormat(locale);
  const area = useMemo(() => mode === "statistics" ? departmentArea(geometry) : null, [mode, geometry]);
  const corridors = useMemo(
    () => mode === "infrastructure" ? departmentCorridors(roads, geometry) : null,
    [mode, roads, geometry],
  );
  const rows = mode === "infrastructure" ? [
    [es ? "Puertos" : "Ports", infrastructure.filter((f) => f.properties.infrastructure_type === "port").length],
    [es ? "Aeropuertos" : "Airports", infrastructure.filter((f) => f.properties.infrastructure_type === "airport").length],
    [es ? "Corredores" : "Corridors", corridors],
  ] : [
    ...(area !== null ? [[es ? "Área aproximada" : "Approximate area", `${number.format(Math.round(area))} km²`]] : []),
    [es ? "Proyectos" : "Projects", summary?.projects_count],
    [es ? "Oportunidades" : "Opportunities", summary?.opportunities_count],
    [es ? "Inversión total" : "Total investment", formatUsdPortfolioTotal(locale, Number(summary?.total_investment))],
    ...(mode === "projects" ? [[es ? "Empleos estimados" : "Estimated jobs", formatMapJobs(summary?.estimated_jobs, locale)]] : []),
  ];
  return (
    <aside className="cni-map-department" data-map-card aria-label={department.name}>
      <div className="flex items-center justify-between gap-4">
        <button className="flex items-center gap-2 text-left font-headline text-xl font-bold" onClick={onProposals}>
          {department.name}<ArrowUpRight size={16} aria-hidden />
        </button>
        <button type="button" onClick={onClose} aria-label={es ? "Cerrar departamento" : "Close department"} className="cni-map-icon"><X size={17} aria-hidden /></button>
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        {rows.map(([label, value]) => <div className="cni-map-stat" key={label}>
          <dt>{label}</dt><dd>{typeof value === "number" ? number.format(value) : value ?? "—"}</dd>
        </div>)}
      </dl>
      {mode !== "infrastructure" && Boolean(summary?.sectors.length) && (
        <ul className="mt-4 flex flex-wrap gap-1.5 text-xs">
          {summary?.sectors.map((sector) => (
            <li className="rounded-full border border-white/20 px-2 py-1" key={sector.slug}>{sector.name}</li>
          ))}
        </ul>
      )}
      <button type="button" className="cni-map-primary mt-4" onClick={onProposals}>{es ? "Ver propuestas" : "View proposals"}</button>
    </aside>
  );
}

export function MapProposalDialog({ open, onClose, locale, department, projects, filters, onSelect }: {
  open: boolean; onClose: () => void; locale: Locale; department: string;
  projects: MapInvestmentProject[]; filters: ReactNode; onSelect: (item: MapInvestmentProject) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState("amount");
  const es = locale === "es";
  useEffect(() => {
    const element = dialog.current;
    if (open && element && !element.open) {
      element.showModal();
      heading.current?.focus();
    }
    if (!open && element?.open) element.close();
  }, [open]);
  const sorted = [...projects].sort((a, b) => order === "name"
    ? a.title.localeCompare(b.title, locale)
    : Number(b.investment_amount ?? 0) - Number(a.investment_amount ?? 0));
  const total = Math.max(1, Math.ceil(sorted.length / 8));
  const current = Math.min(page, total);
  return (
    <dialog ref={dialog} onClose={onClose} className="cni-map-dialog" aria-labelledby="map-proposals-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 tabIndex={-1} ref={heading} id="map-proposals-title" className="font-headline text-2xl font-bold">{department}</h2>
          <p className="mt-1 text-sm text-slate-300" aria-live="polite">{projects.length} {es ? "propuestas" : "proposals"}</p>
        </div>
        <div className="flex items-center gap-3">
          <select aria-label={es ? "Orden" : "Sort"} className="rounded-md bg-transparent px-2 py-1 text-sm text-slate-200 [&>option]:bg-[#171d38]" value={order}
            onChange={(event) => { setOrder(event.target.value); setPage(1); }}>
            <option value="amount">{es ? "Inversión" : "Investment"}</option>
            <option value="name">{es ? "Nombre" : "Name"}</option>
          </select>
          <button type="button" className="cni-map-icon" aria-label={es ? "Cerrar" : "Close"} onClick={onClose}><X size={18} /></button>
        </div>
      </div>
      {filters}
      <div className="cni-map-proposals">
        {sorted.slice((current - 1) * 8, current * 8).map((project) => (
          <article key={project.id} className="overflow-hidden rounded-xl border border-white/15">
            <div className="relative grid aspect-video place-items-center" style={{ backgroundColor: sectorPalette(project.sector ?? { slug: "" }).accent }}>
              {project.coverImageUrl ? (
                <Image src={project.coverImageUrl} alt="" fill sizes="(max-width: 640px) 85vw, 25vw" className="object-cover" />
              ) : <SectorIcon slug={project.sector?.slug ?? ""} logo={project.sector?.logo} size={60} />}
            </div>
            <div className="flex items-center justify-between gap-2 p-3">
              <div>
                <h3 className="line-clamp-2 text-sm font-bold">{project.title}</h3>
                <p className="mt-1 text-xs text-slate-300">{formatUsdShort(locale, Number(project.investment_amount), project.amountText ?? undefined)}</p>
              </div>
              <button type="button" className="cni-map-icon shrink-0" onClick={() => onSelect(project)} aria-label={project.title}><ArrowUpRight size={16} /></button>
            </div>
          </article>
        ))}
      </div>
      {!projects.length && <p className="py-8 text-slate-300">{es ? "No hay propuestas en esta vista." : "There are no proposals in this view."}</p>}
      {total > 1 && <nav aria-label={es ? "Páginas de propuestas" : "Proposal pages"} className="mt-5 flex justify-center gap-2">
        {Array.from({ length: total }, (_, i) => <button className="cni-map-icon" key={i} type="button" aria-current={current === i + 1 ? "page" : undefined} onClick={() => setPage(i + 1)}>{i + 1}</button>)}
      </nav>}
    </dialog>
  );
}
