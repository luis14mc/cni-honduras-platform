import { describe, expect, it } from "vitest";
import { HOME_HERO_IMAGES } from "@/src/lib/homeHero";

describe("HOME_HERO_IMAGES", () => {
  it("exposes the four structural home carousel assets", () => {
    expect(HOME_HERO_IMAGES).toEqual([
      "/sectores/agroindustria.webp",
      "/sectores/turismo.webp",
      "/sectores/energia.webp",
      "/sectores/logistica.webp",
    ]);
  });

  it("uses public static paths, not CMS media URLs", () => {
    for (const src of HOME_HERO_IMAGES) {
      expect(src.startsWith("/sectores/")).toBe(true);
      expect(src.includes("/media/")).toBe(false);
    }
  });
});
