import { UmamiAnalytics } from "@/src/components/analytics/UmamiAnalytics";
import { MaterialSymbolsReady } from "@/src/components/layout/MaterialSymbolsReady";
import { getAnalyticsScript } from "@/src/lib/analytics";
import { isIndexableDeployment } from "@/src/lib/indexing";
import type { Metadata, Viewport } from "next";
import { JsonLd } from "@/src/components/seo/JsonLd";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "@/src/app/globals.css";
import { cn } from "@/src/lib/utils";

const montserrat = localFont({
  src: [
    { path: "../fonts/Montserrat/montserrat-latin-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../fonts/Montserrat/montserrat-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Montserrat/montserrat-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/Montserrat/montserrat-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/Montserrat/montserrat-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../fonts/Montserrat/montserrat-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-montserrat",
  display: "swap",
});

const aptos = localFont({
  src: [
    {
      path: '../fonts/Microsoft-Aptos-Fonts-Family/Aptos-Display.ttf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../fonts/Microsoft-Aptos-Fonts-Family/Aptos-Display-Bold.ttf',
      weight: '700',
      style: 'normal',
    },
    {
      path: '../fonts/Microsoft-Aptos-Fonts-Family/Aptos-ExtraBold.ttf',
      weight: '800',
      style: 'normal',
    }
  ],
  variable: '--font-aptos',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cni.hn";

export const metadata: Metadata = {
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CNI Honduras · Consejo Nacional de Inversiones",
    template: "%s · CNI Honduras",
  },
  description:
    "Portal oficial del Consejo Nacional de Inversiones de Honduras. Promovemos la Inversión Extranjera Directa (IED), nearshoring y comercio exterior con asesoría legal, técnica e inteligencia de datos sin costo.",
  keywords: [
    "Honduras Investment",
    "FDI Honduras",
    "Inversión Extranjera Directa Honduras",
    "Consejo Nacional de Inversiones",
    "CNI Honduras",
    "Nearshoring Centroamérica",
    "Tratados de Libre Comercio Honduras",
    "ZOLI",
    "LPPI",
    "Invertir en Honduras",
    "Tegucigalpa investment",
    "Caribbean Basin Initiative",
  ],
  applicationName: "CNI Honduras",
  authors: [{ name: "Consejo Nacional de Inversiones de Honduras" }],
  creator: "Consejo Nacional de Inversiones",
  publisher: "Gobierno de la República de Honduras",
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: {
    type: "website",
    locale: "es_HN",
    alternateLocale: ["en_US"],
    siteName: "CNI Honduras",
    title: "CNI Honduras · Consejo Nacional de Inversiones",
    description:
      "Promovemos y protegemos la Inversión Extranjera Directa en Honduras. Sectores estratégicos: agroindustria, manufactura, turismo, energía renovable, infraestructura y logística y transporte.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    site: "@cni_honduras",
    creator: "@cni_honduras",
    title: "CNI Honduras · Consejo Nacional de Inversiones",
    description:
      "Promovemos y protegemos la Inversión Extranjera Directa en Honduras. Tu socio institucional para invertir, crecer y vivir.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "government",
};

export const viewport: Viewport = {
  themeColor: "#252A58",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const governmentOrganizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "GovernmentOrganization",
  name: "Consejo Nacional de Inversiones de Honduras",
  alternateName: ["CNI Honduras", "CNI", "National Investment Council of Honduras"],
  url: SITE_URL,
  logo: new URL("/brand/cni-logo-navy.svg", SITE_URL).href,
  description:
    "Órgano rector del Estado de Honduras que identifica oportunidades de inversión en sectores priorizados, brindando seguridad jurídica y acompañamiento técnico al capital nacional y extranjero.",
  foundingLocation: {
    "@type": "Place",
    name: "Tegucigalpa, Honduras",
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "Centro Cívico Gubernamental (CCG), Torre 1, Piso 12",
    addressLocality: "Tegucigalpa",
    addressRegion: "Francisco Morazán",
    addressCountry: "HN",
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "investor relations",
      email: "info@cni.hn",
      availableLanguage: ["Spanish", "English"],
      areaServed: "HN",
    },
  ],
  areaServed: { "@type": "Country", name: "Honduras" },
  sameAs: [
    "https://www.facebook.com/CNIHonduras",
    "https://twitter.com/cni_honduras",
    "https://www.linkedin.com/company/cni-honduras",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "CNI Honduras",
  url: SITE_URL,
  inLanguage: ["es-HN", "en"],
  publisher: { "@type": "GovernmentOrganization", name: "Consejo Nacional de Inversiones de Honduras" },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/recursos?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const analytics = isIndexableDeployment()
    ? getAnalyticsScript(process.env.NODE_ENV)
    : undefined;
  const locale = (await headers()).get("x-cni-locale") === "en" ? "en" : "es";
  return (
    <html lang={locale} className={cn("scroll-smooth", montserrat.variable, aptos.variable)}>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </head>
      <body className="theme-architectural-ledger flex min-h-screen flex-col bg-[var(--al-background,#f8f9ff)] font-sans text-[#252a58] antialiased">
        <JsonLd id="ld-government-organization" value={governmentOrganizationJsonLd} />
        <JsonLd id="ld-website" value={websiteJsonLd} />
        {children}
        <MaterialSymbolsReady />
        {analytics && <UmamiAnalytics {...analytics} />}
      </body>
    </html>
  );
}
