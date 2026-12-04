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

/** Escalera: el bloque izquierdo crece fila a fila (4 → 6 → 8 de 12 columnas) y el último cubre todo el ancho. */
const tileSpans = ["lg:col-span-4", "lg:col-span-8", "lg:col-span-6", "lg:col-span-6", "lg:col-span-8", "lg:col-span-4", "lg:col-span-12"];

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

        <ol role="list" className="mt-12 grid grid-cols-1 gap-1 lg:grid-cols-12">
          {copy.pillars.map((title, index) => (
            <li
              key={pillarIcons[index]}
              className={cn(
                "group relative isolate flex min-h-24 items-center gap-4 overflow-hidden bg-gradient-to-br from-white via-[#F7F9FC] to-[#E9EEF5] px-6 py-4 md:px-8",
                tileSpans[index],
              )}
            >
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-cni-primary to-[#1b2048] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <Image
                src={`/home_index/socio-estrategico/${pillarIcons[index]}.webp`}
                alt=""
                width={96}
                height={96}
                className="size-12 shrink-0 object-contain md:size-14"
              />
              <div>
              <span aria-hidden="true" className="block font-display text-xl font-extrabold leading-none tabular-nums text-[#16744F] transition-colors group-hover:text-[#29AB85]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className={cn(t.h3Card, "mt-1 uppercase tracking-tight transition-colors group-hover:text-white md:text-base")}>{title}</h3>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
