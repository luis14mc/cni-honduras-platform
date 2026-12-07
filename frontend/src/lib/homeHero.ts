export const HOME_HERO_SECTORS = ["agroindustria", "turismo", "energia", "logistica"] as const;

export const HOME_HERO_IMAGES = HOME_HERO_SECTORS.map((slug) => `/sectores/${slug}.webp` as const);

export type HomeHeroImageSrc = (typeof HOME_HERO_IMAGES)[number];
