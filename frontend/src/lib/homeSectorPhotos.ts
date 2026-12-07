import type { Locale } from "@/src/i18n/config";

const photoAlt = {
  agroindustria: {
    es: "Cajas de tomates, maíz y otras verduras",
    en: "Crates of tomatoes, corn and other vegetables",
  },
  energia: {
    es: "Paneles solares y aerogeneradores al atardecer",
    en: "Solar panels and wind turbines at sunset",
  },
  infraestructura: {
    es: "Trabajadores sobre una estructura en construcción al atardecer",
    en: "Workers on a structure under construction at sunset",
  },
  logistica: {
    es: "Puerto con grúas y un buque portacontenedores",
    en: "Port with cranes and a container ship",
  },
  manufactura: {
    es: "Carretes de hilo de varios colores en una máquina textil",
    en: "Spools of colorful thread on a textile machine",
  },
  turismo: {
    es: "Vista aérea de una playa con embarcaciones en aguas turquesas",
    en: "Aerial view of a beach with boats in turquoise waters",
  },
} satisfies Record<string, Record<Locale, string>>;

export function homeSectorPhoto(slug: string, locale: Locale) {
  if (!Object.hasOwn(photoAlt, slug)) return null;

  return {
    src: `/sectores/${slug}-960.webp`,
    alt: photoAlt[slug as keyof typeof photoAlt][locale],
  };
}

export function homeSectorPhotoAlt(slug: keyof typeof photoAlt, locale: Locale) {
  return photoAlt[slug][locale];
}
