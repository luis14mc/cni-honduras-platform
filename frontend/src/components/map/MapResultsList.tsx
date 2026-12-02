"use client";

import Image from "next/image";
import { useState } from "react";
import { SectorIcon } from "@/src/components/cni/SectorIcon";
import { sectorPalette } from "@/src/lib/sectorVisuals";
import type { Locale } from "@/src/i18n/config";
import type { InvestmentMapCopy } from "@/src/i18n/copy/investmentMap";
import type { MapInvestmentProject } from "@/src/lib/types/investment-map";
import { formatMapInvestment } from "@/src/lib/types/investment-map";

const PROJECT_COLOR = "var(--cni-tertiary-gold)";
const OPPORTUNITY_COLOR = "#F7BF06";

export function MapResultsList({
  locale,
  copy,
  projects,
  loading,
  error,
  emptyMessage,
  onSelectProject,
  onHoverProject,
}: {
  locale: Locale;
  copy: InvestmentMapCopy;
  projects: MapInvestmentProject[];
  loading: boolean;
  error: boolean;
  emptyMessage: string;
  onSelectProject: (project: MapInvestmentProject) => void;
  onHoverProject: (id: number | null) => void;
}) {
  const [order, setOrder] = useState("investment");
  const sorted = order === "name" ? [...projects].sort((a, b) => a.title.localeCompare(b.title, locale)) : projects;
  return (
    <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
      {loading ? <p className="text-sm text-[#d5e3ff]/70">{copy.loadingProjects}</p> : null}
      {error ? <p role="alert" className="rounded-lg border border-red-200/20 bg-red-950/25 p-3 text-sm text-red-100">{copy.projectsError}</p> : null}
      {!loading && !error && projects.length === 0 ? (
        <p className="text-sm text-[#d5e3ff]/70">{emptyMessage}</p>
      ) : null}
      {projects.length > 1 && (
        <label className="mb-3 flex items-center justify-between gap-2 text-sm">
          {locale === "es" ? "Ordenar por" : "Sort by"}
          <select className="rounded-lg border border-white/20 bg-[#171d38] px-2 py-1"
            value={order} onChange={(event) => setOrder(event.target.value)}>
            <option value="investment">{locale === "es" ? "Inversión" : "Investment"}</option>
            <option value="name">{locale === "es" ? "Nombre" : "Name"}</option>
          </select>
        </label>
      )}
      <ul className="space-y-2">
        {sorted.map((item) => {
          const kind = item.kind ?? "project";
          const amount = item.amountText || formatMapInvestment(item.investment_amount, locale);
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelectProject(item)}
                onMouseEnter={() => onHoverProject(item.id)}
                onMouseLeave={() => onHoverProject(null)}
                onFocus={() => onHoverProject(item.id)}
                onBlur={() => onHoverProject(null)}
                className="flex min-h-11 w-full gap-3 rounded-xl border border-white/10 bg-[#252A58]/55 p-3 text-left transition hover:border-[#F7BF06]/60 hover:bg-[#252A58]/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7BF06]"
              >
                <SheetThumb item={item} />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-snug">{item.title}</span>
                  {item.code ? <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-wide text-[#d5e3ff]/70">{item.code}</span> : null}
                  <span className="mt-1 flex items-center gap-1 text-xs text-[#d5e3ff]/75">
                    {item.sector && <SectorIcon slug={item.sector.slug} logo={item.sector.logo} size={20} />}
                    {item.sector?.name ?? "—"}
                    {amount ? ` · ${amount}` : ""}
                    {item.municipality?.name || item.locationText ? ` · ${item.municipality?.name || item.locationText}` : ""}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="mt-1 h-3 w-3 shrink-0 rounded-full border border-white"
                  style={{ backgroundColor: kind === "opportunity" ? OPPORTUNITY_COLOR : PROJECT_COLOR }}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SheetThumb({ item }: { item: MapInvestmentProject }) {
  const kind = item.kind ?? "project";
  return (
    <span
      className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg"
      style={{ backgroundColor: item.sector ? sectorPalette(item.sector).accent : kind === "opportunity" ? OPPORTUNITY_COLOR : PROJECT_COLOR }}
    >
      {item.coverImageUrl ? (
        <Image
          src={item.coverImageUrl}
          alt=""
          width={48}
          height={48}
          className="h-12 w-12 object-cover"
          onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}
        />
      ) : null}
    </span>
  );
}
