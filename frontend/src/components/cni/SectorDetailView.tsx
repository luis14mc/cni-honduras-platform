import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";
import { SectorIcon } from "@/src/components/cni/SectorIcon";
import { SectorHero } from "@/src/components/cni/sector/SectorHero";
import { SectorIntro } from "@/src/components/cni/sector/SectorIntro";
import { SectorBenefits } from "@/src/components/cni/sector/SectorBenefits";
import { SectorOpportunities } from "@/src/components/cni/sector/SectorOpportunities";
import { SectorSuccessStories } from "@/src/components/cni/sector/SectorSuccessStories";
import { SectorGuide } from "@/src/components/cni/sector/SectorGuide";
import { SECTOR_ICON_SIZE } from "@/src/lib/sectorIcons";
import type { Locale } from "@/src/i18n/config";
import { isSectorSlug } from "@/src/data/investmentSectors";
import { sectorPalette, type DisplaySector } from "@/src/lib/sectorVisuals";
import { getSectorPageContent, sectorTemplateChrome } from "@/src/data/sectorPageContent";
import { withLocale, getSectorHref } from "@/src/i18n/path";
import { layout, type as t } from "@/src/lib/typography";
import { cn } from "@/src/lib/utils";
import type { AsyncData } from "@/src/lib/asyncData";
import type { InvestmentOpportunity, SuccessStory } from "@/src/types/investment";

type Props = {
  locale: Locale;
  slug: string;
  sector: DisplaySector;
  sectors: DisplaySector[];
  opportunities: AsyncData<InvestmentOpportunity[]>;
  successStories: AsyncData<SuccessStory[]>;
};

export function SectorDetailView({
  locale,
  slug,
  sector,
  sectors,
  opportunities,
  successStories,
}: Props) {
  const page = isSectorSlug(slug) ? getSectorPageContent(slug, locale) : null;
  const chrome = sectorTemplateChrome[locale];
  const L = (path: string) => withLocale(locale, path);
  const palette = sectorPalette(sector);
  const sectorStyle: CSSProperties & Record<string, string> = {
    "--sector-accent": palette.accent,
    "--sector-soft": palette.soft,
    "--sector-border": palette.border,
  };
  const otherSectors = sectors.filter((item) => item.slug !== slug);

  return (
    <div className={cn("flex flex-1 flex-col bg-[#f8f9ff]", "al-sector-detail")} style={sectorStyle}>
      <SectorHero
        slug={slug}
        logo={sector.logo}
        name={sector.name}
        headline={page?.hero.headline ?? sector.name}
        metrics={page?.hero.metrics ?? []}
        photoSrc={sector.image}
        backHref={L("/invertir/sectores")}
        backLabel={chrome.backToSectors}
      />
      <SectorIntro
        slug={slug}
        logo={sector.logo}
        title={page?.intro.title ?? sector.name}
        description={sector.fullText || page?.intro.description || ""}
        videoUrl={page?.intro.videoUrl ?? null}
        videoTitle={`${chrome.videoTitle}: ${sector.name}`}
      />
      {page && <SectorBenefits title={page.benefits.title} items={page.benefits.items} />}
      <SectorOpportunities locale={locale} result={opportunities} />
      <SectorSuccessStories locale={locale} result={successStories} />

      <section className={cn("bg-[#f8f9ff] py-16 md:py-20", "border-t border-cni-primary/8")}>
        <div className={layout.container}>
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className={t.eyebrow}>{chrome.otherSectorsEyebrow}</p>
              <h2 className={cn("mt-3", t.h2)}>{chrome.otherSectorsTitle}</h2>
              <div className={cn("mt-4", t.sectionRule)} />
            </div>
            <Link
              href={L("/invertir/sectores")}
              className="inline-flex items-center gap-2 font-headline text-[11px] font-bold uppercase tracking-[0.16em] text-cni-primary transition hover:text-[color:var(--sector-accent)]"
            >
              {chrome.catalogCta}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {otherSectors.map((other) => {
              const otherPalette = sectorPalette(other);
              return (
                <Link
                  key={other.slug}
                  href={getSectorHref(locale, other.slug)}
                  className="al-sector-pill-card group flex items-center gap-3 rounded-xl border border-cni-primary/8 bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                  style={
                    {
                      "--sector-accent": otherPalette.accent,
                      "--sector-soft": otherPalette.soft,
                      "--sector-border": otherPalette.border,
                    } as CSSProperties
                  }
                >
                  <span
                    className="al-sector-mini-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                    aria-hidden
                  >
                    <SectorIcon slug={other.slug} logo={other.logo} size={SECTOR_ICON_SIZE.sidebar} />
                  </span>
                  <span className="min-w-0 font-headline text-xs font-bold leading-tight text-cni-primary">
                    {other.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {page && <SectorGuide locale={locale} guide={page.guide} />}
    </div>
  );
}
