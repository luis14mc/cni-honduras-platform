"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { cn } from "@/src/lib/utils";
import type { Locale } from "@/src/i18n/config";
import { homeCopy } from "@/src/i18n/copy/home";
import { InterestLinkIcon, type InterestLinkIconId } from "@/src/components/cni/InterestLinkIcons";
import type { InstitutionalLink } from "@/src/types/cms";
import { mapInstitutionalLinkHref } from "@/src/lib/institutionalLinks";

type LoadStatus = "ok" | "error";

type InterestLink = {
  id: InterestLinkIconId;
  title: string;
  href: string;
  external: boolean;
  accent: string;
};

function mapApiLinks(links: InstitutionalLink[], locale: Locale): InterestLink[] {
  return links.map((link) => ({
    id: (link.icon as InterestLinkIconId) || "guia",
    title: link.title,
    href: mapInstitutionalLinkHref(link, locale),
    external: link.is_external,
    accent: link.accent_color || "#29AB85",
  }));
}

type Props = {
  locale: Locale;
  links?: InstitutionalLink[];
  status?: LoadStatus;
};

export function InterestLinksSection({ locale, links = [], status = "ok" }: Props) {
  const copy = homeCopy[locale].enlacesRapidos;
  const resolvedLinks = mapApiLinks(links, locale);

  // Entrada escalonada al aparecer en pantalla (sin animación con prefers-reduced-motion).
  const listRef = useRef<HTMLUListElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = listRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [resolvedLinks.length]);

  return (
    <section
      className="border-t border-cni-primary/10 bg-white py-14 md:py-20"
      aria-labelledby="interest-links-title"
    >
      <div className="mx-auto max-w-screen-2xl px-6 md:px-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
          <header className="shrink-0 lg:max-w-[16rem]">
            <p className="font-headline text-[11px] font-bold uppercase tracking-[0.22em] text-[#16744F]">
              {copy.sectionEyebrow}
            </p>
            <h2
              id="interest-links-title"
              className="mt-3 font-display text-2xl font-extrabold uppercase leading-tight tracking-tight text-cni-primary md:text-3xl"
            >
              {copy.sectionTitle}
            </h2>
          </header>

          {status === "error" ? (
            <p className="font-body text-base text-cni-primary/70 lg:flex-1 lg:text-right" role="status">
              {copy.error}
            </p>
          ) : resolvedLinks.length === 0 ? (
            <p className="font-body text-base text-cni-primary/60 lg:flex-1 lg:text-right" role="status">
              {copy.empty}
            </p>
          ) : (
            <ul ref={listRef} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:flex lg:flex-1 lg:items-start lg:justify-end lg:gap-0 lg:divide-x lg:divide-cni-primary/10">
              {resolvedLinks.map((item, index) => (
                <li
                  key={item.id}
                  className={cn(
                    "lg:min-w-0 lg:flex-1 lg:px-8 lg:first:pl-0 lg:last:pr-0",
                    "motion-safe:transition-all motion-safe:duration-700 motion-safe:ease-out",
                    inView ? "translate-y-0 opacity-100" : "motion-safe:translate-y-6 motion-safe:opacity-0",
                  )}
                  style={{ transitionDelay: inView ? `${index * 120}ms` : "0ms" }}
                >
                  <Link
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className="al-interest-link group flex items-center gap-5 rounded-xl px-1 py-3 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29AB85] sm:gap-6 lg:flex-col lg:items-center lg:gap-5 lg:px-0 lg:py-2 lg:text-center"
                    style={{ "--interest-accent": item.accent } as CSSProperties}
                  >
                    <span className="relative flex h-28 w-28 max-w-full shrink-0 items-center justify-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out group-hover:-translate-y-2 group-hover:rotate-[-4deg] group-hover:scale-105 group-focus-visible:-translate-y-2 group-focus-visible:scale-105 sm:h-32 sm:w-32 lg:h-44 lg:w-44 xl:h-48 xl:w-48">
                      <InterestLinkIcon id={item.id} className="h-full w-full object-contain drop-shadow-sm transition-[filter] duration-500 group-hover:drop-shadow-[0_12px_18px_rgba(37,42,88,0.18)]" />
                    </span>

                    <span className="min-w-0 flex-1 font-headline text-sm font-bold uppercase leading-snug tracking-[0.1em] text-cni-primary transition-colors duration-300 group-hover:text-[color:var(--interest-accent)] sm:text-base lg:flex-none lg:max-w-[14rem] lg:text-sm lg:tracking-[0.12em]">
                      {item.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
