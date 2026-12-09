"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/src/i18n/config";
import { facilidadesMigratoriasPageCopy } from "@/src/i18n/copy/facilidadesMigratoriasPage";
import mapData from "@/src/data/investorEntryMap.json";
import { type as t } from "@/src/lib/typography";
import { cn } from "@/src/lib/utils";

const PLOTLY_SRC = "https://cdn.plot.ly/plotly-3.3.1.min.js";

type PlotlyInstance = {
  react: (root: HTMLElement, data: unknown, layout?: unknown, config?: unknown) => Promise<void>;
  purge: (root: HTMLElement) => void;
};

declare global {
  interface Window {
    Plotly?: PlotlyInstance;
  }
}

function loadPlotly(): Promise<PlotlyInstance> {
  if (window.Plotly) return Promise.resolve(window.Plotly);

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${PLOTLY_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Plotly!), { once: true });
      existing.addEventListener("error", () => reject(new Error("Plotly failed to load")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = PLOTLY_SRC;
    script.async = true;
    script.onload = () => resolve(window.Plotly!);
    script.onerror = () => reject(new Error("Plotly failed to load"));
    document.head.appendChild(script);
  });
}

type Tone = "green" | "amber" | "red";

const TONE_COLOR: Record<Tone, string> = {
  green: "#35A963",
  amber: "#E9A23B",
  red: "#D64545",
};
const DESTINATION_COLOR = "#252A58";

const MAP_CONFIG = {
  responsive: true,
  displayModeBar: false,
  scrollZoom: false,
  doubleClick: false,
  showTips: false,
} as const;

const NAMES = mapData.names as Record<string, { es: string; en: string }>;
const CATEGORIES = mapData.categories as Record<Tone, string[]>;

const HOVER = "<b>%{customdata[0]}</b><br><span style='color:#5b6075'>%{customdata[1]}</span><extra></extra>";

type Props = {
  locale: Locale;
};

export function InvestorEntryMap({ locale }: Props) {
  const copy = facilidadesMigratoriasPageCopy[locale];
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Tone | null>(null);
  const [failed, setFailed] = useState(false);

  // Trazas Plotly construidas en el idioma elegido (nombres de país, categoría y tooltip).
  const traces = useMemo(() => {
    const layer = (locations: string[], color: string, label: string, dim: boolean) => ({
      type: "choropleth",
      locationmode: "ISO-3",
      locations,
      z: locations.map(() => 1),
      customdata: locations.map((iso) => [NAMES[iso]?.[locale] ?? iso, label]),
      hovertemplate: HOVER,
      colorscale: [
        [0, color],
        [1, color],
      ],
      showscale: false,
      showlegend: false,
      marker: { line: { color: "#ffffff", width: 0.4 }, opacity: dim ? 0.18 : 1 },
      hoverlabel: { bgcolor: "#ffffff", bordercolor: "#e3e5ee", font: { family: "Montserrat, sans-serif", size: 13, color: DESTINATION_COLOR } },
    });

    return [
      ...copy.mapLegend.map((item) =>
        layer(CATEGORIES[item.tone], TONE_COLOR[item.tone], item.label, active !== null && active !== item.tone),
      ),
      layer([mapData.destination], DESTINATION_COLOR, copy.mapHondurasLabel, false),
    ];
  }, [active, copy, locale]);

  const layout = useMemo(
    () => ({
      geo: {
        ...mapData.geo,
        showcoastlines: false,
        showcountries: true,
        countrycolor: "#ffffff",
        landcolor: "#eef0f5",
        showocean: false,
        bgcolor: "rgba(0,0,0,0)",
        lataxis: { range: [-56, 84] },
        projection: { type: "natural earth", scale: 1.05 },
      },
      margin: { l: 0, r: 0, t: 0, b: 0 },
      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",
      dragmode: false,
      autosize: true,
    }),
    [],
  );

  useEffect(() => {
    let cancelled = false;
    loadPlotly()
      .then((Plotly) => {
        if (cancelled || !containerRef.current) return;
        return Plotly.react(containerRef.current, traces, layout, MAP_CONFIG);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [traces, layout]);

  useEffect(() => {
    const el = containerRef.current;
    return () => {
      if (el && window.Plotly) window.Plotly.purge(el);
    };
  }, []);

  return (
    <div className="al-migratory-map">
      <header className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="max-w-3xl">
          <h2 className={t.h2}>{copy.mapTitle}</h2>
          <div className={cn("mt-5", t.sectionRule)} aria-hidden />
          <p className={cn("mt-6", t.lead)}>{copy.mapDescription}</p>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-cni-primary/50">{copy.mapBaseline}</p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="relative overflow-hidden rounded-2xl border border-cni-primary/10 bg-white">
          {failed ? (
            <p className="p-6 text-sm text-red-700">
              {locale === "es" ? "No se pudo cargar el mapa interactivo." : "Could not load the interactive map."}
            </p>
          ) : null}
          <div
            ref={containerRef}
            role="img"
            aria-label={copy.mapTitle}
            className="al-migratory-map-plot aspect-[2/1] w-full"
          />
        </div>

        <aside className="flex flex-col">
          <p className="font-headline text-[10px] font-bold uppercase tracking-[0.18em] text-cni-primary/50">
            {copy.mapFilterHint}
          </p>
          <ul className="mt-3 divide-y divide-cni-primary/10 border-y border-cni-primary/10">
            {copy.mapLegend.map((item) => {
              const isActive = active === item.tone;
              const isDimmed = active !== null && !isActive;
              return (
                <li key={item.tone}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActive(isActive ? null : item.tone)}
                    className={cn(
                      "group flex w-full gap-4 py-5 text-left transition-opacity",
                      isDimmed ? "opacity-45 hover:opacity-80" : "opacity-100",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "mt-1 h-3.5 w-3.5 shrink-0 rounded-full ring-4 transition",
                        isActive ? "ring-cni-primary/15" : "ring-transparent",
                      )}
                      style={{ backgroundColor: TONE_COLOR[item.tone] }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-display text-base font-bold text-cni-primary">{item.label}</span>
                        <span className="font-mono text-xs tabular-nums text-cni-primary/50">
                          {CATEGORIES[item.tone].length} {copy.mapCountries}
                        </span>
                      </span>
                      <span className="mt-1.5 block font-body text-sm leading-relaxed text-cni-primary/70">{item.text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={() => setActive(null)}
            disabled={active === null}
            className={cn(
              "mt-4 self-start font-headline text-[11px] font-bold uppercase tracking-[0.14em] text-[#16744F] underline-offset-4 transition hover:underline disabled:pointer-events-none disabled:opacity-0",
            )}
          >
            {copy.mapShowAll}
          </button>
          <p className="mt-auto pt-6 font-body text-xs leading-relaxed text-cni-primary/55">{copy.mapNote}</p>
        </aside>
      </div>
    </div>
  );
}
