import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/src/lib/utils";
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
    <section aria-labelledby="home-partnership-title" className="bg-white py-16 text-cni-primary md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="mb-8 sm:mb-10">
          <h2 id="home-partnership-title" className="font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {copy.titleStart} <strong className="underline decoration-cni-gold decoration-4 underline-offset-4">{copy.titleAccent}</strong> {copy.titleEnd}
          </h2>
          <Link href={href} className="inline-flex min-h-12 w-fit shrink-0 items-center gap-2 rounded-full bg-cni-primary px-6 font-headline font-bold text-white hover:bg-cni-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cni-primary">
            {copy.cta}<ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ol role="list" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 xl:gap-6">
          {copy.pillars.map((title, index) => {
            const featured = index === pillarIcons.length - 1;

            return (
              <li
                key={pillarIcons[index]}
                tabIndex={0}
                className={cn(
                  "flex min-h-40 flex-col justify-between gap-4 rounded-2xl border border-cni-primary/10 p-7 shadow-sm lg:p-6 xl:p-7",
                  "hover:shadow-md focus-visible:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cni-primary",
                  "motion-safe:transition-[translate,box-shadow] motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5",
                  featured ? "bg-[#252A58] text-white md:col-span-2 lg:col-span-6" : "bg-white text-cni-primary lg:col-span-3",
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <span aria-hidden="true" className="font-display text-5xl font-extrabold leading-none tabular-nums text-[#35A963]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className={cn("size-12 shrink-0", featured && "rounded-full bg-white/10")}>
                    <Image
                      src={`/home_index/socio-estrategico/${pillarIcons[index]}.webp`}
                      alt=""
                      width={48}
                      height={48}
                      sizes="48px"
                      className={cn("size-full object-contain", featured && "mix-blend-screen contrast-150 grayscale invert")}
                    />
                  </div>
                </div>
                <span className="line-clamp-2 font-headline text-base font-bold leading-snug xl:text-lg">{title}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
