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

/** Foto de fondo, velo y posición en el mosaico de cada pilar (4 columnas en escritorio). */
const tiles = [
  { photo: "logistica", tone: "light", span: "md:col-span-2 md:row-span-2" },
  { photo: "energia", tone: "dark", span: "" },
  { photo: "agricultura", tone: "green", span: "" },
  { photo: "turismo", tone: "green", span: "" },
  { photo: "logistica", tone: "light", span: "" },
  { photo: "agricultura", tone: "dark", span: "md:col-span-2" },
  { photo: "turismo", tone: "light", span: "md:col-span-2" },
] as const;

const tones = {
  light: { veil: "bg-white/85", text: "text-cni-primary", number: "text-[#16744F]" },
  dark: { veil: "bg-cni-primary/90", text: "text-white", number: "text-[#29AB85]" },
  green: { veil: "bg-[#16744F]/85", text: "text-white", number: "text-white/70" },
} as const;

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

        <ol role="list" className="mt-12 grid grid-cols-1 gap-1 sm:grid-cols-2 md:auto-rows-[13rem] md:grid-cols-4">
          {copy.pillars.map((title, index) => {
            const tile = tiles[index];
            const tone = tones[tile.tone];
            return (
              <li key={pillarIcons[index]} className={cn("group relative isolate flex min-h-44 flex-col justify-end overflow-hidden p-6 md:min-h-0", tile.span)}>
                <Image
                  src={`/images/hero/home/${tile.photo}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="-z-20 object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
                />
                <div aria-hidden="true" className={cn("absolute inset-0 -z-10", tone.veil)} />
                <Image
                  src={`/home_index/socio-estrategico/${pillarIcons[index]}.webp`}
                  alt=""
                  width={48}
                  height={48}
                  className="mb-auto size-11 object-contain"
                />
                <span aria-hidden="true" className={cn("mt-6 font-display text-sm font-bold tabular-nums", tone.number)}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className={cn(t.h3Card, "mt-1 uppercase tracking-tight", tone.text, index === 0 && "md:text-2xl")}>{title}</h3>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
