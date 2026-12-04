import { getSectorBySlug, isSectorSlug, type SectorCopy } from "@/src/data/investmentSectors";
import type { Locale } from "@/src/i18n/config";
import { SECTOR_ACCENTS } from "@/src/i18n/copy/invertirPage";
import { sectorIconAssets, sectorPhotoHeaders } from "@/src/lib/sectorIcons";
import type { Sector } from "@/src/types/investment";

type SectorVisual = { slug: string; logo?: string | null; color_hex?: string | null; image?: string | null };

export type DisplaySector = Omit<SectorCopy, "slug"> & { slug: string; logo?: string | null; order?: number };

const NEUTRAL = "#252A58";

export function sectorPalette({ slug, color_hex, logo }: SectorVisual) {
  const supplied = color_hex?.trim();
  const builtInArtwork = !logo?.trim() && Boolean(SECTOR_ACCENTS[slug]);
  // El ícono propio de cada sector trae su color: si no se subió un logo en Django, el color sigue al ícono.
  const accent = !builtInArtwork && supplied && /^#[0-9a-f]{6}$/i.test(supplied)
    ? supplied
    : SECTOR_ACCENTS[slug]?.accent ?? NEUTRAL;
  return { accent, soft: `${accent}1A`, border: `${accent}59` };
}

export function sectorLogo({ slug, logo }: SectorVisual) {
  return logo?.trim() || (isSectorSlug(slug) ? sectorIconAssets[slug].src : null);
}

export function sectorPhoto({ slug, image }: SectorVisual) {
  return image?.trim() || (isSectorSlug(slug) ? sectorPhotoHeaders[slug] : "/images/hero/home/honduras.webp");
}

export function orderedSectors(sectors: readonly Sector[]) {
  return sectors.filter((sector) => sector.is_active).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export function displaySector(sector: Sector, locale: Locale): DisplaySector {
  const fallback = getSectorBySlug(locale, sector.slug);
  return {
    slug: sector.slug,
    name: sector.name,
    short: sector.short_description || fallback?.short || "",
    fullText: sector.description || fallback?.fullText || "",
    highlights: fallback?.highlights ?? [],
    image: sectorPhoto(sector),
    logo: sector.logo,
    color_hex: sectorPalette(sector).accent,
    order: sector.order,
  };
}
