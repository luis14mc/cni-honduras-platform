import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";
import { cn } from "@/src/lib/utils";
import { layout, type as t } from "@/src/lib/typography";

const pillarIcons = [
  "01-punto-contacto-unico",
  "02-incidencia-clima-inversion",
  "03-acompanamiento-integral",
  "04-conexiones-estrategicas",
  "05-promocion-oferta-exportable",
  "06-respaldo-gubernamental",
  "07-posicionamiento-pais",
] as const;

export function HomePartnershipBenefits({ copy, href }: { copy: HomeCopy["partnership"]; href: string }) {
  return (
    <section aria-labelledby="home-partnership-title" className={cn("bg-white text-cni-primary", layout.section)}>
      <div className={layout.container}>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="home-partnership-title" className="max-w-2xl font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {copy.titleStart} <strong className="underline decoration-cni-gold decoration-4 underline-offset-4">{copy.titleAccent}</strong> {copy.titleEnd}
          </h2>
          <Link href={href} className="inline-flex min-h-12 w-fit shrink-0 items-center gap-2 rounded-full bg-cni-primary px-6 font-headline font-bold text-white hover:bg-cni-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cni-primary">
            {copy.cta}<ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ol role="list" className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {copy.pillars.map((title, index) => (
            <li
              key={pillarIcons[index]}
              className={cn(
                "group flex min-h-44 flex-col justify-between border border-cni-primary/10 bg-gradient-to-br from-white via-white to-[#EEF2F7] p-6 transition-colors hover:border-cni-primary/25",
                index === copy.pillars.length - 1 && "sm:col-span-2 lg:col-span-3",
              )}
            >
              <Image
                src={`/home_index/socio-estrategico/${pillarIcons[index]}.webp`}
                alt=""
                width={56}
                height={56}
                className="size-12 object-contain motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
              />
              <div className="mt-6">
                <span aria-hidden="true" className="font-display text-sm font-bold tabular-nums text-[#16744F]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className={cn(t.h3Card, "mt-1 uppercase tracking-tight")}>{title}</h3>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
