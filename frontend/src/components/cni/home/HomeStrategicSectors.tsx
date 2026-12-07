import { SectorIcon } from "@/src/components/cni/SectorIcon";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { type as t } from "@/src/lib/typography";
import type { HomePageModel } from "./useHomePage";
import styles from "./HomeStrategicSectors.module.css";

export function HomeStrategicSectors({
  locale, sectorsStatus, L, sectorsData
}: Pick<HomePageModel, "locale" | "sectorsStatus" | "L" | "sectorsData">) {
  return (
    <section className="py-24 md:py-28 bg-cni-surface-low">
        <div className="max-w-screen-2xl mx-auto px-8">
          <div className="mb-12 md:mb-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h2 className={cn(t.h2Upper, "leading-tight")}>
                {locale === "es" ? "Sectores Estratégicos" : "Strategic Sectors"}
              </h2>
              <div className="h-1 w-20 bg-cni-gold mt-4" />
            </div>
            <Link
              href={L("/invertir")}
              className="inline-flex items-center gap-2 font-headline text-[11px] font-extrabold uppercase tracking-[0.15em] text-cni-primary transition-colors hover:text-cni-gold"
            >
              {locale === "es" ? "Ver todos los sectores" : "View all sectors"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sectorsStatus === "error" ? (
              <div
                role="alert"
                className="sm:col-span-2 lg:col-span-3 rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center text-sm text-red-800"
              >
                {locale === "es"
                  ? "No pudimos cargar los sectores. Intente de nuevo más tarde."
                  : "We could not load sectors right now. Please try again later."}
              </div>
            ) : sectorsData.length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3 rounded-xl border border-dashed border-cni-primary/15 bg-white px-6 py-12 text-center text-sm text-cni-primary/60">
                {locale === "es"
                  ? "Próximamente publicaremos los sectores priorizados."
                  : "Priority sectors will be published here soon."}
              </div>
            ) : (
              sectorsData.map((sector) => (
                <Link
                  key={sector.slug}
                  href={sector.href}
                  className={cn(
                    styles.card,
                    "al-sector-card group relative flex flex-col overflow-hidden rounded-2xl p-7 md:p-8",
                    "motion-safe:transition-[translate,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:shadow-xl",
                    sector.desc ? "min-h-[340px]" : "self-start",
                    sector.photoSrc && styles.withPhoto,
                  )}
                  style={{
                    boxShadow: "0 4px 24px rgba(37, 42, 88, 0.06)",
                    ["--sector-accent" as string]: sector.accent,
                  }}
                >
                  {sector.photoSrc && (
                    <div className={styles.photo} aria-hidden="true">
                      <Image
                        src={sector.photoSrc}
                        alt=""
                        fill
                        loading="lazy"
                        sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  )}

                  <div
                    className="absolute left-0 top-8 bottom-8 w-1.5 rounded-r-full bg-[var(--sector-accent)] motion-safe:transition-all motion-safe:duration-300 group-hover:top-6 group-hover:bottom-6 group-hover:w-2"
                    aria-hidden
                  />

                  <div
                    className="absolute inset-x-0 top-0 h-1 bg-[var(--sector-accent)] opacity-80"
                    aria-hidden
                  />

                  <div className="relative flex flex-1 flex-col pl-4">
                    <div
                      className={cn(styles.label, "flex items-center gap-3 rounded-2xl border-2 p-3 sm:gap-4 sm:pr-5")}
                      style={{ borderColor: `${sector.accent}40` }}
                    >
                      <SectorIcon
                        slug={sector.slug}
                        logo={sector.logo}
                        size={76}
                        className={cn(styles.icon, "max-sm:size-14!")}
                      />
                      <h3 className={cn(styles.foreground, "min-w-0 break-words font-display text-base font-extrabold uppercase leading-tight tracking-tight text-[var(--sector-accent)] sm:text-lg")}>
                        {sector.name}
                      </h3>
                    </div>

                    {sector.desc && (
                      <p className={cn(styles.foreground, "mt-3 flex-1 text-sm leading-relaxed text-cni-primary/70 line-clamp-4")}>
                        {sector.desc}
                      </p>
                    )}

                    <span className={cn(styles.foreground, "mt-6 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--sector-accent)] motion-safe:transition-[gap] motion-safe:duration-300 group-hover:gap-3")}>
                      {locale === "es" ? "Ver detalles" : "View details"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>
  );
}
