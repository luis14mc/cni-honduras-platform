import { homeSectionCopy } from "@/src/i18n/copy/homeSections";
import { useMemo } from "react";
import type { Locale } from "@/src/i18n/config";
import { homeCopy } from "@/src/i18n/copy/home";
import { SECTOR_SLUGS } from "@/src/data/investmentSectors";
import { getSectorHref, withLocale } from "@/src/i18n/path";
import type { NewsArticle, InstitutionalLink } from "@/src/types/cms";
import type { Sector, SuccessStory } from "@/src/types/investment";
import { ledgerHomeShell } from "@/src/lib/themes/ledger-home";
import { mapSuccessStoryToCard, successStoryDetailHref } from "@/src/lib/cmsSuccessStories";
import { homeSectorPhotoSrc } from "@/src/lib/homeSectorPhotos";
import { orderedSectors, sectorPalette } from "@/src/lib/sectorVisuals";
type LoadStatus = "ok" | "error";

const strategicSectorRanks = new Map<string, number>(SECTOR_SLUGS.map((slug, index) => [slug, index]));

export type HomePageProps = {
  locale: Locale;
  latestNews?: NewsArticle[];
  latestNewsStatus?: LoadStatus;
  featuredStories?: SuccessStory[];
  featuredStoriesStatus?: LoadStatus;
  apiSectors?: Sector[];
  sectorsStatus?: LoadStatus;
  interestLinks?: InstitutionalLink[];
  interestLinksStatus?: LoadStatus;
};

export function useHomePage({
  locale,
  latestNews = [],
  latestNewsStatus = "ok",
  featuredStories = [],
  featuredStoriesStatus = "ok",
  apiSectors = [],
  sectorsStatus = "ok",
  interestLinks = [],
  interestLinksStatus = "ok",
}: HomePageProps) {
  const hc = homeCopy[locale];
  const L = (path: string) => withLocale(locale, path);
  // El home muestra solo la noticia más reciente; el resto vive en /prensa.
  const visibleNews = latestNews.slice(0, 1);
  const shell = ledgerHomeShell();

  const sectorsData = useMemo(() => {
    if (sectorsStatus !== "ok" || apiSectors.length === 0) return [];

    return orderedSectors(apiSectors)
      .sort((a, b) => (strategicSectorRanks.get(a.slug) ?? strategicSectorRanks.size)
        - (strategicSectorRanks.get(b.slug) ?? strategicSectorRanks.size))
      .map((sector) => ({
        slug: sector.slug,
        logo: sector.logo,
        accent: sectorPalette(sector).accent,
        photoSrc: homeSectorPhotoSrc(sector.slug),
        name: sector.name,
        desc: sector.short_description?.trim() ?? "",
        href: getSectorHref(locale, sector.slug),
      }));
  }, [apiSectors, locale, sectorsStatus]);

  const { testimonialsCopy, actionCards, postExtra } = homeSectionCopy(locale);

  const countryLabel = (country: string) =>
    locale === "es" ? `Origen: ${country}` : `Origin: ${country}`;

  const testimonialCards =
    featuredStoriesStatus === "ok"
      ? featuredStories.slice(0, 2).map((story) => mapSuccessStoryToCard(story, locale))
      : [];

  const caseHref = (slug: string) => successStoryDetailHref(locale, slug);

  // Obtener copias específicas para mayor legibilidad
  const prensaCopy = hc.prensa;

  return {
    L,
    actionCards,
    hc,
    locale,
    postExtra,
    shell,
    sectorsStatus,
    sectorsData,
    featuredStoriesStatus,
    testimonialsCopy,
    countryLabel,
    testimonialCards,
    caseHref,
    latestNewsStatus,
    visibleNews,
    prensaCopy,
    interestLinks,
    interestLinksStatus,
  };
}

export type HomePageModel = ReturnType<typeof useHomePage>;
