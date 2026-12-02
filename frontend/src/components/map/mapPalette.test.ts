import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { expect, it } from "vitest";

const map = fileURLToPath(new URL(".", import.meta.url));
const deprecatedGreen = new RegExp("#(?:" + ["a6d362", "32b372", "8dc046"].join("|") + ")", "i");

it("uses the palette token instead of superseded map greens", () => {
  const paths = readdirSync(map, { recursive: true, encoding: "utf8" });
  for (const path of paths.filter((name) => /\.(css|tsx?|json)$/.test(name))) {
    expect(readFileSync(resolve(map, path), "utf8"), path).not.toMatch(deprecatedGreen);
  }
});

it("keeps CSS variables out of Leaflet color options, including aliased colors", () => {
  const source = readFileSync(resolve(map, "mapLeafletVisuals.ts"), "utf8");
  // Color options in this module also receive constants, so check their definitions too.
  expect(source).not.toMatch(/\bvar\s*\(/i);
});

it("keeps Leaflet's resolved green in sync with the palette token", () => {
  const css = readFileSync(resolve(map, "../../app/globals.css"), "utf8");
  const source = readFileSync(resolve(map, "mapInvestmentIntensity.ts"), "utf8");
  const token = css.match(/--cni-tertiary-gold:\s*(#[\da-f]{6})\s*;/i)?.[1];
  expect(token).toBeDefined();
  expect(source).toMatch(new RegExp(`CNI_GREEN\\s*=\\s*"${token}"`, "i"));
});

it("keeps CSS variables out of SVG presentation attributes throughout the map", () => {
  const paths = readdirSync(map, { recursive: true, encoding: "utf8" });
  for (const path of paths.filter((name) => name.endsWith(".tsx"))) {
    expect(readFileSync(resolve(map, path), "utf8"), path).not.toMatch(
      /\b(?:fill|stroke|color|fillColor)\s*[:=]\s*\{?\s*["'`]\s*var\s*\(/i,
    );
  }
});
