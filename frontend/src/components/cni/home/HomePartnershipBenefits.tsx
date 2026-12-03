import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HomeCopy } from "@/src/i18n/copy/home";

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
    <section aria-labelledby="home-partnership-title" className="bg-white py-16 text-cni-primary md:py-24">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-8 lg:grid-cols-2 lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--cni-navbar-height,110px)+2rem)]">
          <h2 id="home-partnership-title" className="max-w-lg font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {copy.titleStart} <strong className="underline decoration-cni-gold decoration-4 underline-offset-4">{copy.titleAccent}</strong> {copy.titleEnd}
          </h2>
          <Link href={href} className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-cni-primary px-6 font-headline font-bold text-white hover:bg-cni-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cni-primary">
            {copy.cta}<ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ol role="list" className="divide-y divide-cni-primary/10 border-y border-cni-primary/10">
          {copy.pillars.map((title, index) => (
            <li key={pillarIcons[index]} tabIndex={0} className="group flex items-center gap-3 px-1 py-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cni-primary sm:gap-5">
              <Image
                src={`/home_index/socio-estrategico/${pillarIcons[index]}.webp`}
                alt=""
                width={56}
                height={56}
                sizes="(min-width: 1024px) 56px, 48px"
                className="size-12 shrink-0 object-contain motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1 lg:size-14"
              />
              <span aria-hidden="true" className="font-display text-sm font-bold tabular-nums text-[#35A963]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-headline text-base font-semibold group-hover:text-[#16744F] group-focus-visible:text-[#16744F] sm:text-lg">{title}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
