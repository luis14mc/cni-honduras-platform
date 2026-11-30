const MAX_KEY_BYTES = 1024;
const DJANGO_KEY = /^media\/(?:media_assets|documents|sectors|success_stories)\/\d{4}\/(?:0[1-9]|1[0-2])\/[\p{L}\p{M}\p{N}_. ()-]+$/u;
const STRAPI_KEY = /^[a-z0-9_-]+_[a-f0-9]{10}\.[a-z0-9]{1,12}$/i;

export function publicMediaKey(parts: string[]): string | null {
  const key = parts.join("/");
  if (Buffer.byteLength(key, "utf8") > MAX_KEY_BYTES ||
    parts.some((part) => !part || part === "." || /[\/\\%\p{Cc}]/u.test(part) || part.includes(".."))) {
    return null;
  }
  return DJANGO_KEY.test(key) || STRAPI_KEY.test(key) ? key : null;
}

export function matchesMediaETag(condition: string, etag?: string): boolean {
  if (condition.trim() === "*") return true;
  if (!etag) return false;
  return (condition.match(/(?:W\/)?"[^"]*"/g) ?? [])
    .some((tag) => tag.replace(/^W\//, "") === etag);
}

export function allowsMediaRange(ifRange: string | null, etag?: string, modified?: Date): boolean {
  if (!ifRange) return true;
  if (ifRange.startsWith('"')) return ifRange === etag;
  if (ifRange.startsWith("W/") || !modified) return false;
  return Date.parse(ifRange) === Math.floor(modified.getTime() / 1000) * 1000;
}

type ObjectHeaders = {
  ContentType?: string;
  ContentLength?: number;
  ContentRange?: string;
  ETag?: string;
  LastModified?: Date;
};

const INLINE_TYPES = new Set([
  "application/pdf", "image/avif", "image/bmp", "image/gif", "image/jpeg",
  "image/png", "image/webp", "image/x-icon", "image/vnd.microsoft.icon",
]);

export function mediaResponseHeaders(object: ObjectHeaders, notModified = false): Headers {
  const headers = new Headers({
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  });
  if (object.ETag) headers.set("ETag", object.ETag);
  if (object.LastModified) headers.set("Last-Modified", object.LastModified.toUTCString());
  if (!notModified) {
    const type = object.ContentType?.split(";", 1)[0].trim().toLowerCase() ?? "";
    const inline = INLINE_TYPES.has(type);
    headers.set("Content-Type", inline ? type : "application/octet-stream");
    headers.set("Content-Disposition", inline ? "inline" : "attachment");
    if (object.ContentLength !== undefined) headers.set("Content-Length", String(object.ContentLength));
    if (object.ContentRange) headers.set("Content-Range", object.ContentRange);
  }
  return headers;
}
