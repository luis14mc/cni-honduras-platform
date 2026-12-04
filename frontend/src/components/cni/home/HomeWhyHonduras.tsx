"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";
import { cn } from "@/src/lib/utils";
import { layout, type as t } from "@/src/lib/typography";
import { ledgerHomeShell } from "@/src/lib/themes/ledger-home";

const { dotGridSubtle } = ledgerHomeShell();

/**
 * Carrusel «Razones para invertir»: panel institucional con la cifra, título, resumen y cifras clave.
 * Cada título enlaza al detalle en /invertir/por-que-honduras.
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
    <section aria-labelledby="home-investment-reasons" className={cn("overflow-hidden bg-[#F7F8FB]", layout.section)}>
      <div className={layout.container}>
        <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <h2 id="home-investment-reasons" className={cn(t.h2, "lg:text-5xl")}>{copy.title}</h2>
            <div aria-hidden="true" className={cn(t.sectionRule, "mt-5")} />
            <p className={cn(t.lead, "mt-5")}>{copy.description}</p>
          </div>
          <div className="flex shrink-0 gap-3">
            {([[-1, copy.prev, ArrowLeft, edges.start], [1, copy.next, ArrowRight, edges.end]] as const).map(([dir, label, Icon, disabled]) => (
              <button
                key={dir}
                type="button"
                aria-label={label}
                aria-controls="home-investment-reasons-track"
                disabled={disabled}
                onClick={() => scroll(dir)}
                className="grid size-12 place-items-center rounded-full border border-cni-primary/25 text-cni-primary transition-colors hover:bg-cni-primary hover:text-white disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cni-primary"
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
          className="-mx-6 mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth scroll-px-6 px-6 pb-6 [scrollbar-color:rgba(37,42,88,0.25)_transparent] [scrollbar-width:thin] md:-mx-10 md:scroll-px-10 md:px-10"
        >
          {copy.cards.map((card, index) => (
            <li key={card.title} className="flex w-[85%] shrink-0 snap-start flex-col border-t-4 border-cni-primary bg-white sm:w-[21.5rem] lg:w-[23.5rem]">
              <div
                className="flex h-44 flex-col justify-between bg-cni-primary p-6 text-white"
                style={{ backgroundImage: dotGridSubtle, backgroundSize: "24px 24px" }}
              >
                <span aria-hidden="true" className="font-display text-sm font-bold tabular-nums text-[#29AB85]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {card.chips ? (
                  <dl className="grid grid-cols-4 items-end divide-x divide-white/15">
                    {card.chips.map((chip) => (
                      <div key={chip.label} className="flex flex-col-reverse px-2 first:pl-0">
                        <dt className="mt-1 font-headline text-[10px] font-bold uppercase tracking-[0.08em] whitespace-nowrap text-white/60">{chip.label}</dt>
                        <dd className="font-display text-3xl font-extrabold tabular-nums">{chip.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <div>
                    <p className="font-display text-4xl font-extrabold leading-none tabular-nums">{card.value}</p>
                    <p className="mt-2 font-headline text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">{card.label}</p>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className={t.eyebrow}>{card.kicker}</p>
                <h3 className={cn(t.h3Card, "mt-3 text-balance leading-snug")}>
                  <Link href={href} className="hover:text-[#16744F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cni-primary">
                    {card.title}
                  </Link>
                </h3>
                <p className={cn(t.bodySm, "mt-3")}>{card.summary}</p>
                <dl className="mt-auto grid grid-cols-2 items-end divide-x divide-cni-primary/10 border-t border-cni-primary/10 pt-5">
                  {card.footer.map((item) => (
                    <div key={item.label} className="flex flex-col-reverse px-4 first:pl-0">
                      <dt className="mt-1 font-headline text-[10px] font-bold uppercase tracking-[0.14em] text-[#64748B]">{item.label}</dt>
                      <dd className={cn("whitespace-nowrap font-display text-base font-extrabold tabular-nums", item.accent ? "text-[#16744F]" : "text-cni-primary")}>{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
