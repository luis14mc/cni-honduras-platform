import { notFound } from "next/navigation";
import { isLocale } from "@/src/i18n/config";
import type { Locale } from "@/src/i18n/config";
import { cache } from "react";
import { displaySector, orderedSectors } from "@/src/lib/sectorVisuals";
import { ApiError } from "@/src/lib/api";
import { getSector, getSectors } from "@/src/services/investment";
import { SectorDetailView } from "@/src/components/cni/SectorDetailView";
import { loadAsyncData } from "@/src/lib/asyncData";
import { buildDetailMetadata } from "@/src/lib/seo";
import type { InvestmentOpportunity, SuccessStory } from "@/src/types/investment";

// These pages read live server-side data from Django/Strapi. Vercel was attempting
// to statically render them and failing at runtime with digest DYNAMIC_SERVER_USAGE.
// Force request-time rendering so Next.js does not enter the static-generation path.
export const dynamic = "force-dynamic";

const loadSector = cache(async (locale: Locale, slug: string) => {
  try {
    return displaySector(await getSector(slug, { locale }), locale);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const sector = await loadSector(locale, slug);
  return buildDetailMetadata({
    locale,
    slugPath: `/invertir/sectores/${slug}`,
    enMirrorPath: `/en/invest/sectors/${slug}`,
    title: sector.name,
    description: sector.short,
    image: sector.image,
    type: "website",
  });
}

export default async function SectorPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const [sector, catalog, opportunities, successStories] = await Promise.all([
    loadSector(locale, slug),
    loadAsyncData(() => getSectors({ locale }), []),
    loadAsyncData(async () => {
      // Oportunidades = fuente Django (dominio de inversión, alimenta también el mapa).
      const { getOpportunitiesBySector } = await import("@/src/services/investment");
      return getOpportunitiesBySector(slug, { locale });
    }, [] as InvestmentOpportunity[]),
    loadAsyncData(async () => {
      const { getSuccessStories } = await import("@/src/lib/strapi/editorial");
      return getSuccessStories(locale, { sector: slug });
    }, [] as SuccessStory[]),
  ]);

  return (
    <SectorDetailView
      locale={locale}
      slug={slug}
      sector={sector}
      sectors={orderedSectors(catalog.data).map((other) => displaySector(other, locale))}
      opportunities={opportunities}
      successStories={successStories}
    />
  );
}
