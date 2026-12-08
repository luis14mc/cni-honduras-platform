"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";
import { cn } from "@/src/lib/utils";
import { layout } from "@/src/lib/typography";
import { ledgerHomeShell } from "@/src/lib/themes/ledger-home";

const { dotGridSubtle } = ledgerHomeShell();

/** Fotos de cada razón. Al reemplazar una foto, cambiar el nombre del archivo para que el CDN no sirva la anterior. */
const photos = ["01", "02", "03", "04", "05", "06"].map((n) => `/images/razones/razon-${n}.webp`);

const arrowClass =
  "grid size-9 place-items-center rounded-md border border-white/20 text-white transition-colors hover:border-[#29AB85] hover:text-[#29AB85] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29AB85]";

/**
 * «Razones para invertir»: una razón a la vez, con foto a la izquierda y texto a la derecha.
 * El nombre de cada razón enlaza al detalle en /invertir/por-que-honduras.
 */
export function HomeWhyHonduras({ copy, href }: { copy: HomeCopy["porque"]; href: string }) {
  const [active, setActive] = useState(0);
  const total = copy.cards.length;
  const words = copy.title.split(" ");
  const accent = words.pop();

  return (
    <section
      aria-labelledby="home-investment-reasons"
      className={cn("overflow-hidden bg-[#020817] text-white", layout.section)}
      style={{ backgroundImage: dotGridSubtle, backgroundSize: "24px 24px" }}
    >
      <div className={cn(layout.container, "grid items-center gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-16")}>
        <div className="mx-auto w-full max-w-sm rounded-xl border border-white/10 bg-white/[0.02] p-3 lg:max-w-[26rem]">
          <div className="relative aspect-square overflow-hidden rounded-lg">
            {copy.cards.map((card, index) => (
              <Image
                key={card.title}
                src={photos[index]}
                alt={index === active ? card.kicker : ""}
                fill
                sizes="(min-width: 1024px) 416px, 384px"
                className={cn("object-cover transition-opacity duration-700", index === active ? "opacity-100" : "opacity-0")}
                priority={index === 0}
              />
            ))}
          </div>
        </div>

        <div>
          <h2 id="home-investment-reasons" className="font-display text-3xl font-extrabold uppercase leading-tight tracking-tight md:text-4xl lg:text-5xl">
            {words.join(" ")} <span className="text-white/60">{accent}</span>
          </h2>

          {copy.cards.map((card, index) => (
            <article key={card.title} hidden={index !== active} className="mt-8">
              <p aria-hidden="true" className="font-display text-6xl font-extrabold leading-none tabular-nums text-white/10 md:text-7xl">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 font-headline text-xl font-bold uppercase tracking-wide text-[#29AB85] md:text-2xl">
                <Link href={href} className="hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29AB85]">
                  {card.kicker}
                </Link>
              </h3>
              <p className="mt-2 font-headline text-base font-semibold text-white/90">{card.title}</p>
              <p className="mt-4 max-w-xl font-body text-sm leading-relaxed text-white/65 md:text-base">{card.summary}</p>
              <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                {card.footer.map((item) => (
                  <div key={item.label} className="flex flex-col-reverse">
                    <dt className="mt-1 font-headline text-[10px] font-bold uppercase tracking-[0.16em] text-white/50">{item.label}</dt>
                    <dd className={cn("font-display text-2xl font-extrabold tabular-nums", item.accent ? "text-[#29AB85]" : "text-white")}>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}

          <div className="mt-10 flex items-center gap-3">
            <button type="button" aria-label={copy.prev} onClick={() => setActive((active - 1 + total) % total)} className={arrowClass}>
              <ArrowLeft className="size-4" aria-hidden />
            </button>
            <button type="button" aria-label={copy.next} onClick={() => setActive((active + 1) % total)} className={arrowClass}>
              <ArrowRight className="size-4" aria-hidden />
            </button>
            <div className="ml-4 flex gap-1.5">
              {copy.cards.map((card, index) => (
                <button
                  key={card.title}
                  type="button"
                  aria-label={card.kicker}
                  aria-current={index === active ? "true" : undefined}
                  onClick={() => setActive(index)}
                  className="py-2"
                >
                  <span className={cn("block h-0.5 w-6 transition-colors", index === active ? "bg-[#29AB85]" : "bg-white/20 hover:bg-white/40")} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
