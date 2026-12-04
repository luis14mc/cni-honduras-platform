"use client";

import { useEffect, useRef, useState } from "react";
import { BriefcaseBusiness, Landmark, Languages } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";
import { cn } from "@/src/lib/utils";
import { layout, type as t } from "@/src/lib/typography";

type Indicator = HomeCopy["investmentClimate"]["indicators"][number];

const indicatorIcons = { business: BriefcaseBusiness, fdi: Landmark, english: Languages };
const GREEN = "#16744F";
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Se activa una vez cuando el panel entra en pantalla (con «reducir movimiento» la sección anula las transiciones). */
function useReveal<T extends Element>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShown(true);
        observer.disconnect();
      }
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, shown] as const;
}

/** Partes visibles de «#1 en Centroamérica» / «USD 5,688 millones»: la cifra grande y el complemento. */
function splitValue(value: string) {
  const rank = value.match(/^(#\d+)\s+(.*)$/);
  if (rank) return { lead: rank[1], rest: rank[2] };
  const money = value.match(/^(USD\s+[\d.,]+)\s+(.*)$/);
  if (money) return { lead: money[1], rest: money[2] };
  return { lead: value, rest: "" };
}

/** Escala real del GCBI: 81 jurisdicciones, Honduras en el puesto 65. */
function BusinessPanel({ panel }: { panel: Indicator["panel"] }) {
  const position = (65 - 1) / (81 - 1);
  const [ref, shown] = useReveal<HTMLDivElement>();
  const at = `${(shown ? position : 0) * 100}%`;
  return (
    <div ref={ref} className="border-t border-cni-primary/10 pt-5">
      <div className="flex items-baseline justify-between gap-2 font-headline text-[11px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
        <span>{panel.title}</span>
        <span style={{ color: GREEN }}>{panel.position}</span>
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-slate-500">
        <span>{panel.start}</span>
        <span style={{ color: GREEN }}>{panel.end}</span>
      </div>
      <div className="relative mt-3 h-2 rounded-full bg-slate-200">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-slate-300 to-[#1F8A4C]"
          style={{ width: at, transition: `width 1.6s ${EASE}` }}
        />
        <span
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow ring-2 ring-[#1F8A4C]"
          style={{ left: at, backgroundColor: GREEN, transition: `left 1.6s ${EASE}` }}
        />
      </div>
      <div aria-hidden="true" className="mt-2 flex justify-between text-[10px] tabular-nums text-slate-400">
        {[1, 20, 40, 60, 81].map((tick) => <span key={tick}>{tick}</span>)}
      </div>
      <div className="mt-3 flex justify-end">
        <span
          className="font-headline text-[11px] font-bold uppercase tracking-[0.14em] text-cni-primary"
          style={{ opacity: shown ? 1 : 0, transition: "opacity 0.5s ease 1.3s" }}
        >
          {panel.marker}
        </span>
      </div>
    </div>
  );
}

/** Solo hay un dato oficial (acumulado al corte); la curva es decorativa y no tiene escala. */
function FdiPanel({ panel }: { panel: Indicator["panel"] }) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="border-t border-cni-primary/10 pt-5">
      <div className="flex items-baseline justify-between gap-2 font-headline text-[11px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
        <span>{panel.title}</span>
        <span style={{ color: GREEN }}>{panel.cut}</span>
      </div>
      <div className="relative mt-3 h-24">
        <svg aria-hidden="true" viewBox="0 0 300 90" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="fdi-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={GREEN} stopOpacity="0.22" />
              <stop offset="1" stopColor={GREEN} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 80 C 80 74, 150 60, 210 42 S 280 34, 300 30 L 300 90 L 0 90 Z" fill="url(#fdi-fill)" style={{ opacity: shown ? 1 : 0, transition: "opacity 0.8s ease 1s" }} />
          <path d="M0 80 C 80 74, 150 60, 210 42 S 280 34, 300 30" fill="none" stroke={GREEN} strokeWidth="2.5" vectorEffect="non-scaling-stroke"
            pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: shown ? 0 : 1, transition: `stroke-dashoffset 1.8s ${EASE}` }} />
        </svg>
        <span
          className="absolute right-0 top-0 font-display text-sm font-extrabold text-cni-primary"
          style={{ opacity: shown ? 1 : 0, transition: "opacity 0.5s ease 1.5s" }}
        >
          {panel.marker}
        </span>
      </div>
    </div>
  );
}

function EnglishPanel({ panel, lead }: { panel: Indicator["panel"]; lead: string }) {
  const [ref, shown] = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="border-t border-cni-primary/10 pt-5">
      <div className="flex items-baseline justify-between gap-2 font-headline text-[11px] font-bold uppercase tracking-[0.14em] text-[#64748B]">
        <span>{panel.title}</span>
        <span style={{ color: GREEN }}>{panel.rank}</span>
      </div>
      <div className="mt-3 flex items-center gap-4">
        <div aria-hidden="true" className="relative grid size-20 shrink-0 place-items-center">
          <svg viewBox="0 0 80 80" className="absolute inset-0 size-full -rotate-90">
            <circle cx="40" cy="40" r="33" fill="none" stroke="#e2e8f0" strokeWidth="10" />
            <circle
              cx="40" cy="40" r="33" fill="none" stroke={GREEN} strokeWidth="10"
              pathLength={1} strokeDasharray="1"
              style={{ strokeDashoffset: shown ? 0.15 : 1, transition: `stroke-dashoffset 1.6s ${EASE}` }}
            />
          </svg>
          <div className="relative grid size-14 place-items-center rounded-full bg-white text-center leading-none">
            <span className="font-display text-xl font-extrabold">{panel.ringValue ?? lead}</span>
            <span className="text-[9px] font-semibold text-slate-500">{panel.ring}</span>
          </div>
        </div>
        <dl className="grid flex-1 gap-2 text-xs">
          {[[panel.centers, panel.centersHint], [panel.students, panel.studentsHint]].map(([value, hint]) => (
            <div key={value} className="border-l-2 pl-2" style={{ borderColor: GREEN }}>
              <dt className="font-bold">{value}</dt>
              <dd className="text-slate-500">{hint}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

export function HomeInvestmentClimate({ copy }: { copy: HomeCopy["investmentClimate"] }) {
  return (
    <section aria-labelledby="home-investment-climate" className={cn("overflow-hidden bg-white motion-reduce:[&_*]:!transition-none", layout.section)}>
      <div className={layout.container}>
        <header className="mb-12 max-w-3xl">
          <p className={t.eyebrow}>{copy.eyebrow}</p>
          <h2 id="home-investment-climate" className={cn(t.h2, "mt-4 lg:text-5xl")}>{copy.title}</h2>
          <div aria-hidden="true" className={cn(t.sectionRule, "mt-5")} />
          <p className={cn(t.lead, "mt-5")}>{copy.description}</p>
        </header>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {copy.indicators.map((indicator) => {
            const { id, title, value, description, source, badge, subtitle, panel } = indicator;
            const Icon = indicatorIcons[id];
            const { lead, rest } = splitValue(value);
            return (
              <article key={id} className="flex flex-col border border-cni-primary/15 border-t-4 border-t-cni-gold bg-white p-6 text-cni-primary md:p-8">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Icon aria-hidden="true" className="size-6 shrink-0" strokeWidth={1.5} />
                    <h3 className={t.metricLabel}>{title}</h3>
                  </div>
                  <span className={cn(t.caption, "shrink-0 text-[#16744F]")}>{badge}</span>
                </div>
                <p className="mt-6 font-display leading-none">
                  <span className="text-4xl font-extrabold tabular-nums">{lead}</span>{" "}
                  <span className="text-xl font-extrabold text-[#16744F]">{rest}</span>
                </p>
                <p className={cn(t.bodySm, "mt-3")}>{subtitle}</p>
                <div className="mt-6">
                  {id === "business" && <BusinessPanel panel={panel} />}
                  {id === "fdi" && <FdiPanel panel={panel} />}
                  {id === "english" && <EnglishPanel panel={panel} lead={lead} />}
                </div>
                <p className={cn(t.body, "mt-6 border-t border-cni-primary/10 pt-5 text-cni-primary")}>{description}</p>
                <p className="mt-auto pt-5">
                  <span className={t.caption}>{copy.sourceLabel}: </span>
                  <span className="font-body text-xs text-[#64748B]">{source}</span>
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
