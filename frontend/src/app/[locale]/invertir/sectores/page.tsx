import { notFound } from "next/navigation";
import { SectoresPageView } from "@/src/components/cni/SectoresPageView";
import { displaySector, orderedSectors } from "@/src/lib/sectorVisuals";
import { isLocale, type Locale } from "@/src/i18n/config";
import { sectoresIndexCopy } from "@/src/i18n/copy/invertirPage";
import { makeGenerateMetadata } from "@/src/lib/seo";
import { PAGE_SEO } from "@/src/config/pageSeo";
import { getSectors as getApiSectors } from "@/src/services/investment";
import type { Sector } from "@/src/types/investment";
import { loadAsyncData } from "@/src/lib/asyncData";

export const generateMetadata = makeGenerateMetadata(PAGE_SEO["invertir-sectores"]);

export default async function SectoresIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const copy = sectoresIndexCopy[locale];
  const result = await loadAsyncData(() => getApiSectors({ locale }), [] as Sector[]);
  const sectors = orderedSectors(result.data).map((sector) => displaySector(sector, locale));

  return (
    <SectoresPageView
      locale={locale}
      copy={copy}
      sectors={sectors}
      loadStatus={result.status}
    />
  );
}
