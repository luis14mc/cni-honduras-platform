import { describe, expect, it } from "vitest";
import { navigationWithSectors } from "@/src/config/siteNavigation";
import { orderedSectors, sectorLogo, sectorPalette, sectorPhoto } from "./sectorVisuals";
import type { Sector } from "@/src/types/investment";

function sector(slug: string, name: string, order: number): Sector {
  return { id: order, slug, name, order, is_active: true, is_featured: false,
    description: "", short_description: "", image: null, logo: null, icon: "", color_hex: "" };
}

describe("sector presentation", () => {
  it("prefers Django artwork but keeps the official color of known sectors", () => {
    const energy = { ...sector("energia", "Energy", 4), logo: "https://example.test/media/logo.webp",
      image: "https://example.test/media/photo.webp", color_hex: "#Ab25cD" };
    expect(sectorLogo(energy)).toBe(energy.logo);
    expect(sectorPhoto(energy)).toBe(energy.image);
    expect(sectorPalette(energy)).toEqual({ accent: "#F7BF06", soft: "#F7BF061A", border: "#F7BF0659" });
    expect(sectorPalette({ slug: "new-sector", color_hex: "#Ab25cD" }).accent).toBe("#Ab25cD");
  });

  it("uses artwork by slug and neutral fallbacks for a new sector", () => {
    expect(sectorLogo({ slug: "energia" })).toMatch(/\/icons\/sectors\//);
    expect(sectorPalette({ slug: "energia" }).accent).toBe("#F7BF06");
    expect(sectorPalette({ slug: "infraestructura", color_hex: "#5F6B75" }).accent).toBe("#F98639");
    expect(sectorLogo({ slug: "new-sector" })).toBeNull();
    expect(sectorPalette({ slug: "new-sector", color_hex: "url()" }).accent).toBe("#252A58");
    expect(sectorPhoto({ slug: "new-sector" })).toBe("/images/hero/home/honduras.webp");
  });

  it("builds the menu in Django order and includes active unfamiliar slugs", () => {
    const sorted = orderedSectors([sector("energia", "Energy", 4), sector("new-sector", "New sector", 7),
      { ...sector("hidden", "Hidden", 0), is_active: false }, sector("turismo", "Tourism", 3)]);
    const menu = navigationWithSectors(sorted);
    const sectors = menu.find(({ id }) => id === "invertir")?.children?.find(({ id }) => id === "invertir-sectores");
    expect(sectors?.children?.map(({ label, path }) => [label.en, path.en])).toEqual([
      ["Tourism", "/en/invest/sectors/turismo"], ["Energy", "/en/invest/sectors/energia"],
      ["New sector", "/en/invest/sectors/new-sector"],
    ]);
  });
});
