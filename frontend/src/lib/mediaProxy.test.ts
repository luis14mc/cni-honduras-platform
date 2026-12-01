import { describe, expect, it } from "vitest";
import { allowsMediaRange, matchesMediaETag, mediaResponseHeaders, publicMediaKey } from "./mediaProxy";

describe("public media keys", () => {
  it("accepts hashed Strapi files and dated Django files", () => {
    expect(publicMediaKey(["thumbnail_foto_911aaff99a.webp"])).toBe("thumbnail_foto_911aaff99a.webp");
    expect(publicMediaKey(["media", "media_assets", "2026", "11", "Guía final.pdf"])).toBe("media/media_assets/2026/11/Guía final.pdf");
  });

  it.each([
    ["..", "x"], ["cni-private-test", "file_123456789a.pdf"], ["private_123456789a", "file.pdf"],
    ["media", "", "foo"], ["media", "documents", "2026", "11", "x\u0000.pdf"],
    ["media", "documents", "2026", "11", "x\\y.pdf"], ["media", "documents", "2026", "11", "x%2fy.pdf"],
    ["media", "documents", "2026", "11", "x".repeat(1024) + ".pdf"],
  ])("rejects unsafe path segments", (...parts) => {
    expect(publicMediaKey(parts)).toBeNull();
  });
});

describe("HTTP media responses", () => {
  it("handles weak ETags, lists and wildcards and requires a strong If-Range ETag", () => {
    expect(matchesMediaETag('W/"v1", "v2"', '"v1"')).toBe(true);
    expect(matchesMediaETag("*")).toBe(true);
    expect(matchesMediaETag('"v2"', '"v1"')).toBe(false);
    expect(allowsMediaRange('W/"v1"', '"v1"')).toBe(false);
    expect(allowsMediaRange('"v1"', '"v1"')).toBe(true);
  });

  it("limits inline types and omits body headers on 304", () => {
    const object = { ContentType: "text/html", ContentLength: 8, ETag: '"v1"' };
    expect(mediaResponseHeaders(object).get("Content-Disposition")).toBe("attachment");
    expect(mediaResponseHeaders(object).get("Content-Type")).toBe("application/octet-stream");
    const headers = mediaResponseHeaders(object, true);
    expect(headers.get("ETag")).toBe('"v1"');
    expect(headers.has("Content-Length")).toBe(false);
  });
});
