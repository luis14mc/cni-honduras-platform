import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { BadgeCheck, Check, Download, ExternalLink, FileText, Info, ScrollText } from "lucide-react";
import { BrandPageHero, brandHeroCta } from "@/src/components/cni/BrandPageHero";
import { InstagramEmbeds, MoreLink } from "@/src/components/cni/InstagramEmbeds";
import { InvestorEntryMap } from "@/src/components/cni/InvestorEntryMap";
import type { Locale } from "@/src/i18n/config";
import {
  MIGRATORY_DOCUMENTS,
  MIGRATORY_SOCIAL_POSTS,
  facilidadesMigratoriasPageCopy,
  migratoryDocumentHref,
} from "@/src/i18n/copy/facilidadesMigratoriasPage";
import { resolveHref } from "@/src/i18n/path";
import { layout, type as t } from "@/src/lib/typography";
import { cn } from "@/src/lib/utils";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1521791136064-7986c2920216?q=80&w=1974&auto=format&fit=crop";

const INSTAGRAM_URL = "https://www.instagram.com/promocionhn/";

const DOC_ICONS = {
  solicitud: FileText,
  acta: ScrollText,
  comunicado: BadgeCheck,
} as const;

/** Tipo de archivo según la extensión del documento oficial. */
function fileType(href: string) {
  return href.split("?")[0].split(".").pop()?.toUpperCase() ?? "";
}

/** Separa el título del hero para resaltar en verde la segunda parte («en Materia de Inversión»). */
function splitTitle(title: string) {
  const match = title.match(/^(.*?)\s+((?:en|in)\s.+)$/i);
  return match ? [match[1], match[2]] : [title, ""];
}

type Props = {
  locale: Locale;
};

export function FacilidadesMigratoriasPageView({ locale }: Props) {
  const c = facilidadesMigratoriasPageCopy[locale];
  const L = (path: string) => resolveHref(locale, path);
  const [titleA, titleB] = splitTitle(c.heroTitle);

  const socialPosts = MIGRATORY_SOCIAL_POSTS.map((post) => ({
    href: post.href,
    officialLabel: locale === "es" ? "Publicación oficial" : "Official post",
    title: post.label[locale],
  }));

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: locale === "es" ? "Inicio" : "Home", item: L("/") },
      { "@type": "ListItem", position: 2, name: c.heroTitle, item: L("/facilidades-migratorias") },
    ],
  };

  return (
    <div className="-mt-28 flex flex-1 flex-col bg-[#f8f9fa]">
      <Script id="breadcrumb-facilidades-migratorias" type="application/ld+json">
        {JSON.stringify(breadcrumb)}
      </Script>

      {/* 1 · Hero */}
      <BrandPageHero
        kicker={<span className={t.heroEyebrow}>{c.heroEyebrow}</span>}
        title={
          <>
            {titleA} {titleB ? <span className="text-[#35A963]">{titleB}</span> : null}
          </>
        }
        description={c.heroDescription}
        imageSrc={HERO_IMAGE}
        imageAlt=""
      >
        <a href="#recursos-migratorios" className={brandHeroCta(true)}>
          {c.heroCta}
        </a>
        <Link href={L("/asesoria")} className={brandHeroCta(false)}>
          {c.advisoryCta}
        </Link>
      </BrandPageHero>

      {/* 2 · Información general: encabezado fijo + acordeón (details/summary, sin JS) */}
      <section aria-labelledby="fm-info-title" className={cn("bg-white", layout.section)}>
        <div className={cn(layout.container, "grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-20")}>
          <header className="lg:sticky lg:top-32 lg:self-start">
            <h2 id="fm-info-title" className={t.h2}>
              {c.infoTitle}
            </h2>
            <div className={cn("mt-5", t.sectionRule)} aria-hidden />
            <p className={cn("mt-6", t.lead)}>{c.infoDescription}</p>
          </header>

          <div className="border-t border-cni-primary/15">
            {c.infoItems.map((item, index) => (
              <details
                key={item.title}
                open={index === 0}
                className="group border-b border-cni-primary/15 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex cursor-pointer list-none items-center gap-5 py-6 outline-none transition-colors focus-visible:bg-cni-primary/[0.03] md:gap-8 md:py-7">
                  <span className="w-12 shrink-0 font-display text-3xl font-extrabold leading-none tabular-nums text-cni-primary/25 transition-colors group-hover:text-cni-primary/50 group-open:text-[#35A963] md:w-14 md:text-4xl">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="flex-1 font-display text-lg font-bold text-cni-primary md:text-xl">{item.title}</h3>
                  <span
                    aria-hidden
                    className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cni-primary/15 transition-colors group-hover:border-cni-primary/40 group-open:border-[#35A963] group-open:bg-[#35A963]"
                  >
                    <span className="absolute h-px w-3 bg-cni-primary transition-colors group-open:bg-white" />
                    <span className="absolute h-3 w-px bg-cni-primary transition-transform duration-300 group-open:scale-y-0" />
                  </span>
                </summary>
                <div className="pb-8 pl-[4.25rem] pr-2 md:pl-[5.5rem] md:pr-14">
                  <div className="space-y-3">
                    {item.paragraphs.map((paragraph) => (
                      <p key={paragraph} className={t.body}>
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  {item.bullets ? (
                    <ul className="mt-5 grid grid-cols-1 gap-x-8 border-t border-cni-primary/10 sm:grid-cols-2">
                      {item.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-baseline gap-3 border-b border-cni-primary/10 py-3 font-body text-[15px] text-cni-primary"
                        >
                          <span className="h-px w-3 shrink-0 translate-y-[-0.25em] bg-[#35A963]" aria-hidden />
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 3 · Documentos: panel oscuro con la nota + lista de descargas */}
      <section id="recursos-migratorios" aria-labelledby="fm-docs-title" className={cn("scroll-mt-28 bg-[#f8f9fa]", layout.section)}>
        <div className={layout.container}>
          <header className="mb-10 md:mb-12">
            <h2 id="fm-docs-title" className={t.h2}>
              {c.documentsEyebrow}
            </h2>
            <div className={cn("mt-5", t.sectionRule)} aria-hidden />
          </header>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-10">
          <div className="relative overflow-hidden rounded-3xl bg-cni-primary p-8 text-white md:p-10 lg:sticky lg:top-32">
            <div className="site-footer-mesh pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden />
            <div className="relative">
              <h3 className="font-display text-2xl font-bold leading-tight text-white md:text-[1.75rem]">
                {c.documentsTitle}
              </h3>
              <p className={cn("mt-5 text-white/75", t.heroLead)}>{c.documentsDescription}</p>

              <aside className="mt-8 rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-sm">
                <div className="flex gap-3">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#35A963]" aria-hidden />
                  <div>
                    <h3 className="font-headline text-[11px] font-bold uppercase tracking-[0.18em] text-white">
                      {c.importantNoteTitle}
                    </h3>
                    <p className="mt-2 font-body text-sm leading-relaxed text-white/75">{c.importantNote}</p>
                  </div>
                </div>
              </aside>
            </div>
          </div>

          <ul className="space-y-5">
            {c.documents.map((doc) => {
              const Icon = DOC_ICONS[doc.id];
              const href = migratoryDocumentHref(doc.id);
              const type = fileType(href);
              const featured = doc.id === "comunicado";
              return (
                <li
                  key={doc.id}
                  className={cn(
                    "group rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cni-primary/5 md:p-7",
                    featured ? "border-cni-primary/10 border-l-4 border-l-[#35A963] bg-white" : "border-cni-primary/10 bg-white",
                  )}
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cni-primary/10 bg-[#f8f9fa] text-cni-primary transition-colors group-hover:border-[#35A963]/40 group-hover:text-[#16744F]">
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
                        <div className="min-w-0">
                          <h3 className={t.h3}>{doc.title}</h3>
                          <p className={cn("mt-2", t.body, "text-cni-primary/75")}>{doc.description}</p>
                        </div>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            "inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg px-5 py-3 text-white transition-colors md:mt-1",
                            featured ? "bg-[#16744F] hover:bg-cni-primary" : "bg-cni-primary hover:bg-[#16744F]",
                            t.button,
                          )}
                        >
                          <Download className="h-4 w-4" aria-hidden />
                          {doc.cta}
                          <span className="ml-1 border-l border-white/25 pl-3 font-mono text-[10px] tracking-[0.12em] text-white/70">
                            {type}
                          </span>
                        </a>
                      </div>
                      <div className="mt-6 border-t border-cni-primary/10 pt-5">
                        <p className="font-headline text-[10px] font-bold uppercase tracking-[0.18em] text-cni-primary/50">
                          {locale === "es" ? "Incluye" : "Includes"}
                        </p>
                        <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
                          {doc.bullets.map((bullet) => (
                            <li key={bullet} className="flex items-start gap-2.5 font-body text-sm text-cni-primary/80">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16744F]" strokeWidth={2.5} aria-hidden />
                              {bullet}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          </div>
        </div>
      </section>

      {/* 4 · Comunicado oficial: banda oscura con el visor del PDF */}
      <section
        id="comunicado-oficial"
        aria-labelledby="fm-update-title"
        className={cn("relative overflow-hidden bg-[#000a1e] text-white", layout.section)}
      >
        <div className="site-footer-mesh pointer-events-none absolute inset-0 opacity-[0.12]" aria-hidden />
        <div className={cn(layout.container, "relative grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-start lg:gap-16")}>
          <div>
            <p className={t.eyebrowOnDark}>{c.updateEyebrow}</p>
            <h2 id="fm-update-title" className={cn("mt-3", t.h2OnDark)}>
              {c.updateTitle}
            </h2>
            <div className={cn("mt-5", t.sectionRule)} aria-hidden />
            <p className={cn("mt-6 text-white/75", t.heroLead)}>{c.updateDescription}</p>

            <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Image
                    src="/home_index/imagenes/despacho_logo.png"
                    alt=""
                    width={28}
                    height={36}
                    className="h-8 w-auto object-contain"
                  />
                </div>
                <div>
                  <p className="font-headline text-sm font-extrabold uppercase tracking-wide text-white">{c.updateDocTitle}</p>
                  <p className="mt-1 text-xs text-white/55">{c.updateDocMeta}</p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={MIGRATORY_DOCUMENTS.comunicado}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn("inline-flex items-center gap-2 rounded bg-[#35A963] px-5 py-3 text-white transition hover:bg-white hover:text-[#000a1e]", t.button)}
                >
                  {c.openPdf}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                </a>
                <a
                  href={MIGRATORY_DOCUMENTS.comunicado}
                  download
                  className={cn("inline-flex items-center gap-2 rounded border border-white/40 px-5 py-3 text-white transition hover:bg-white hover:text-[#000a1e]", t.button)}
                >
                  {c.downloadPdf}
                  <Download className="h-3.5 w-3.5" aria-hidden />
                </a>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl">
            <iframe
              title={c.updateDocTitle}
              src={`${MIGRATORY_DOCUMENTS.comunicado}#toolbar=1&navpanes=0`}
              className="h-[min(70vh,720px)] w-full bg-white"
            />
            <p className="border-t border-cni-primary/8 px-4 py-3 text-xs text-cni-primary/60">
              {c.pdfFallback}{" "}
              <a
                href={MIGRATORY_DOCUMENTS.comunicado}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#16744F] underline-offset-2 hover:underline"
              >
                {c.openPdf}
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* 5 · Mapa de acceso migratorio (componente existente) */}
      <section className={cn("bg-white", layout.section)}>
        <div className={layout.container}>
          <InvestorEntryMap locale={locale} />
        </div>
      </section>

      {/* 6 · Publicaciones oficiales */}
      <section aria-labelledby="fm-social-title" className={cn("bg-[#f8f9fa]", layout.section)}>
        <div className={layout.container}>
          <header className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <h2 id="fm-social-title" className={t.h2}>
                {c.socialTitle}
              </h2>
              <div className={cn("mt-5", t.sectionRule)} aria-hidden />
              <p className={cn("mt-6", t.lead)}>{c.socialDescription}</p>
            </div>
            <div className="hidden shrink-0 md:block">
              <MoreLink href={INSTAGRAM_URL} label={c.socialMore} />
            </div>
          </header>
          <InstagramEmbeds posts={socialPosts} moreHref={INSTAGRAM_URL} moreLabel={c.socialMore} />
        </div>
      </section>

    </div>
  );
}
