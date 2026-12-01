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
