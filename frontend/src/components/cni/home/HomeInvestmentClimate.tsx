import { BadgeCheck, BriefcaseBusiness, Landmark, Languages } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";
import { cn } from "@/src/lib/utils";

type Indicator = HomeCopy["investmentClimate"]["indicators"][number];

const indicatorIcons = { business: BriefcaseBusiness, fdi: Landmark, english: Languages };
const GREEN = "#1F8A4C";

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
  return (
    <div className="rounded-2xl border border-cni-primary/10 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-2 text-xs font-bold">
        <span>{panel.title}</span>
        <span style={{ color: GREEN }}>{panel.position}</span>
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-slate-500">
        <span>{panel.start}</span>
        <span style={{ color: GREEN }}>{panel.end}</span>
      </div>
      <div className="relative mt-3 h-2 rounded-full bg-gradient-to-r from-slate-200 via-slate-300 to-[#1F8A4C]">
        <span
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow ring-2 ring-[#1F8A4C]"
          style={{ left: `${position * 100}%`, backgroundColor: GREEN }}
        />
      </div>
      <div aria-hidden="true" className="mt-2 flex justify-between text-[10px] tabular-nums text-slate-400">
        {[1, 20, 40, 60, 81].map((tick) => <span key={tick}>{tick}</span>)}
      </div>
      <div className="mt-3 flex justify-end">
        <span className="rounded-md bg-cni-primary px-2.5 py-1 text-[11px] font-bold text-white">{panel.marker}</span>
      </div>
    </div>
  );
}

/** Solo hay un dato oficial (acumulado al corte); la curva es decorativa y no tiene escala. */
function FdiPanel({ panel }: { panel: Indicator["panel"] }) {
  return (
    <div className="rounded-2xl border border-cni-primary/10 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-2 text-xs font-bold">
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
          <path d="M0 80 C 80 74, 150 60, 210 42 S 280 14, 300 8 L 300 90 L 0 90 Z" fill="url(#fdi-fill)" />
          <path d="M0 80 C 80 74, 150 60, 210 42 S 280 14, 300 8" fill="none" stroke={GREEN} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute right-0 top-0 rounded-md bg-cni-primary px-2.5 py-1 text-[11px] font-bold text-white">{panel.marker}</span>
      </div>
    </div>
  );
}

function EnglishPanel({ panel, lead }: { panel: Indicator["panel"]; lead: string }) {
  return (
    <div className="rounded-2xl border border-cni-primary/10 bg-slate-50 p-4">
      <div className="flex items-center justify-between gap-2 text-xs font-bold">
        <span>{panel.title}</span>
        <span style={{ color: GREEN }}>{panel.rank}</span>
      </div>
      <div className="mt-3 flex items-center gap-4">
        <div aria-hidden="true" className="relative grid size-20 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${GREEN} 0 85%, #e2e8f0 85% 100%)` }}>
          <div className="grid size-14 place-items-center rounded-full bg-slate-50 text-center leading-none">
            <span className="font-display text-xl font-extrabold">{lead}</span>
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
    <section aria-labelledby="home-investment-climate" className="overflow-hidden bg-[#F7F8FB] py-16 lg:py-28">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-8">
        <header className="mb-8 flex flex-col gap-5 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 font-headline text-xs font-bold uppercase tracking-widest text-cni-primary">{copy.eyebrow}</p>
            <h2 id="home-investment-climate" className="font-display text-3xl font-extrabold leading-tight tracking-tight text-cni-primary sm:text-4xl lg:text-5xl">
              {copy.title}
            </h2>
            <p className="mt-3 font-body text-base leading-relaxed text-slate-600">{copy.description}</p>
          </div>
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-cni-primary/10 bg-white px-4 py-2 font-headline text-xs font-semibold text-cni-primary shadow-sm">
            <BadgeCheck aria-hidden="true" className="size-4" style={{ color: GREEN }} />
            {copy.sourcesBadge}
          </p>
        </header>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
          {copy.indicators.map((indicator) => {
            const { id, title, value, description, source, badge, subtitle, panel } = indicator;
            const Icon = indicatorIcons[id];
            const { lead, rest } = splitValue(value);
            return (
              <article key={id} className="flex flex-col rounded-3xl border border-cni-primary/10 bg-white p-5 text-cni-primary shadow-[0_12px_32px_-22px_rgba(37,42,88,0.4)] sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-xl bg-slate-100">
                      <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                    </span>
                    <h3 className="font-headline text-xs font-bold uppercase tracking-wider">{title}</h3>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold",
                      id === "fdi" ? "bg-cni-primary text-white" : "bg-[#1F8A4C]/10 text-[#1F8A4C]",
                    )}
                  >
                    {badge}
                  </span>
                </div>
                <p className="mt-5 font-display leading-none">
                  <span className="text-4xl font-extrabold tabular-nums">{lead}</span>{" "}
                  <span className="text-xl font-bold" style={{ color: id === "fdi" ? undefined : GREEN }}>{rest}</span>
                </p>
                <p className="mt-2 font-body text-sm text-slate-600">{subtitle}</p>
                <div className="mt-5">
                  {id === "business" && <BusinessPanel panel={panel} />}
                  {id === "fdi" && <FdiPanel panel={panel} />}
                  {id === "english" && <EnglishPanel panel={panel} lead={lead} />}
                </div>
                <p className="mt-5 border-t border-cni-primary/10 pt-4 font-body text-sm leading-relaxed text-slate-700">{description}</p>
                <p className="mt-auto flex justify-between gap-3 pt-4 text-xs">
                  <span className="font-bold">{copy.sourceLabel}:</span>
                  <span className="text-right text-slate-600">{source}</span>
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
