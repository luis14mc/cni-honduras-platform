import type { Metadata, ResolvingMetadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Navbar from "@/src/components/layout/Navbar";
import Footer from "@/src/components/layout/Footer";
import { HtmlLang } from "@/src/components/layout/HtmlLang";
import { SiteBannerBar } from "@/src/components/layout/SiteBannerBar";
import { isLocale } from "@/src/i18n/config";
import type { Locale } from "@/src/i18n/config";
import { layoutCopy } from "@/src/i18n/copy/layout";
import { getSiteBanners, getInstitutionalLinks } from "@/src/services/cms";
import type { InstitutionalLink, SiteBanner } from "@/src/types/cms";
import { getBanners } from "@/src/lib/strapi/editorial";
import { loadAsyncData } from "@/src/lib/asyncData";
import { getSectors } from "@/src/services/investment";
import { orderedSectors } from "@/src/lib/sectorVisuals";

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
  _parent: ResolvingMetadata,
): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};
  const locale = raw as Locale;
  return {
    openGraph: { locale: locale === "es" ? "es_HN" : "en_US" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const skip = layoutCopy[locale].skipToContent;

  let banners: SiteBanner[] = [];
  try {
    banners = process.env.CNI_BANNER_SOURCE === "strapi"
      ? await getBanners(locale, "site_top")
      : await getSiteBanners("site_top", { locale });
  } catch (error) {
    console.error(`Unable to load site banners (${locale})`, error);
  }

  const [footerLinksResult, sectorResult] = await Promise.all([
    loadAsyncData(() => getInstitutionalLinks("footer_external", { locale }), [] as InstitutionalLink[]),
    loadAsyncData(() => getSectors({ locale }), []),
  ]);

  return (
    <>
      <HtmlLang locale={locale} />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-[#252A58] focus:px-4 focus:py-2 focus:text-white"
      >
        {skip}
      </a>
      <SiteBannerBar locale={locale} banners={banners} />
      <Navbar sectors={orderedSectors(sectorResult.data).map(({ slug, name }) => ({ slug, name }))} />
      <main id="main-content" className="flex flex-1 flex-col pt-[var(--cni-header-height)]">
        {children}
      </main>
      <Footer
        externalLinks={footerLinksResult.data}
        externalLinksStatus={footerLinksResult.status}
      />
    </>
  );
}
