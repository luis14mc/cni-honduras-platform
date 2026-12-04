"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Anchor, BadgePercent, ChevronLeft, ChevronRight, Globe2, GraduationCap, TrendingUp, Truck } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";
import { cn } from "@/src/lib/utils";

const icons = [Globe2, Truck, Anchor, TrendingUp, GraduationCap, BadgePercent];

/**
 * Carrusel «Razones para invertir»: tarjetas con panel visual, resumen y cifras clave.
 * El detalle completo vive en /invertir/por-que-honduras (cada tarjeta enlaza allí).
 */
export function HomeWhyHonduras({ copy, href }: { copy: HomeCopy["porque"]; href: string }) {
  const track = useRef<HTMLOListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 24, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 24 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: "smooth" });
  };

  return (
    <section
      aria-labelledby="home-investment-reasons"
      className="overflow-hidden bg-[radial-gradient(80%_60%_at_100%_100%,rgba(124,92,255,0.07),transparent),#F7F8FB] py-16 text-cni-primary lg:py-24"
    >
      <div className="mx-auto max-w-screen-xl px-4 sm:px-8 lg:px-12">
        <header className="flex flex-col gap-6 border-b border-cni-primary/10 pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-[#35A963]/10 px-3 py-1 font-headline text-[11px] font-bold uppercase tracking-wider text-[#1F7A45]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#35A963]" />
              {copy.eyebrow}
            </p>
            <h2 id="home-investment-reasons" className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              {copy.title}
            </h2>
            <p className="mt-3 font-body text-base leading-relaxed text-slate-600">{copy.description}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            {([[-1, copy.prev, ChevronLeft, edges.start], [1, copy.next, ChevronRight, edges.end]] as const).map(([dir, label, Icon, disabled]) => (
              <button
                key={dir}
                type="button"
                aria-label={label}
                aria-controls="home-investment-reasons-track"
                disabled={disabled}
                onClick={() => scroll(dir)}
                className="grid size-11 place-items-center rounded-xl border border-cni-primary/15 bg-white text-cni-primary shadow-sm transition hover:border-cni-primary/40 disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cni-primary"
              >
                <Icon className="size-5" aria-hidden />
              </button>
            ))}
          </div>
        </header>

        <ol
          id="home-investment-reasons-track"
          ref={track}
          onScroll={update}
          role="list"
          className="-mx-4 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-5 [scrollbar-color:rgba(37,42,88,0.25)_transparent] [scrollbar-width:thin] sm:-mx-8 sm:px-8 lg:-mx-2 lg:px-2"
        >
          {copy.cards.map((card, index) => {
            const Icon = icons[index] ?? Globe2;
            return (
              <li
                key={card.title}
                className="flex w-[85%] shrink-0 snap-start flex-col rounded-3xl border border-cni-primary/10 bg-white p-3 shadow-[0_10px_30px_-18px_rgba(37,42,88,0.35)] sm:w-[21rem] lg:w-[22.5rem]"
              >
                <div className="relative flex h-40 flex-col justify-between overflow-hidden rounded-2xl bg-[radial-gradient(120%_120%_at_100%_0%,#1d3a63_0%,#0b1630_60%)] p-3 text-white">
                  <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:22px_22px]" />
                  <div className="relative flex items-start justify-between">
                    <span className="rounded-lg bg-white/90 px-2 py-0.5 font-headline text-xs font-bold tabular-nums text-cni-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="grid size-8 place-items-center rounded-lg bg-white/10 text-[#5BD68C]">
                      <Icon className="size-4" aria-hidden />
                    </span>
                  </div>
                  {card.chips ? (
                    <dl className="relative grid grid-cols-4 gap-1.5">
                      {card.chips.map((chip) => (
                        <div key={chip.label} className="flex flex-col-reverse items-center rounded-lg border border-white/10 bg-white/5 py-1.5">
                          <dt className="font-body text-[10px] text-white/70">{chip.label}</dt>
                          <dd className="font-display text-lg font-extrabold tabular-nums">{chip.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="relative font-display text-3xl font-extrabold leading-none tabular-nums text-[#5BD68C]">{card.value}</p>
                  )}
                  <p className="relative font-headline text-[11px] font-semibold text-white/85">{card.chips ? card.tag : card.label}</p>
                </div>

                <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
                  <p className="font-headline text-[11px] font-bold uppercase tracking-wider text-[#1F7A45]">{card.kicker}</p>
                  <h3 className="mt-1.5 text-balance font-headline text-lg font-bold leading-snug">
                    <Link href={href} className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cni-primary">
                      {card.title}
                    </Link>
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-slate-600">{card.summary}</p>
                  <dl className="mt-auto flex flex-wrap gap-2 border-t border-cni-primary/10 pt-4">
                    {card.footer.map((item) => (
                      <div
                        key={item.label}
                        className={cn(
                          "flex flex-1 flex-col items-center justify-center whitespace-nowrap rounded-xl px-2 py-2 text-center",
                          item.accent ? "bg-[#35A963]/10 text-[#1F7A45]" : "bg-slate-100 text-cni-primary",
                        )}
                      >
                        <dt className="order-2 font-body text-[11px] leading-tight text-slate-600">{item.label}</dt>
                        <dd className="order-1 font-display text-sm font-extrabold tabular-nums">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
