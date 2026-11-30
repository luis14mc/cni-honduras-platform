import { Buffer } from "node:buffer";
import { readFileSync } from "node:fs";

const image = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aF+0AAAAASUVORK5CYII=", "base64");
const pdf = Buffer.from("%PDF-1.4\n" + "test range fixture\n".repeat(10));
const photo = (name) => ({
  body: readFileSync(new URL(`../../public/images/hero/home/${name}.webp`, import.meta.url)),
  type: "image/webp",
});
const objects = new Map([
  ["noticia_123456789a.webp", photo("honduras")],
  ["media/media_assets/2026/11/portafolio.webp", photo("logistica")],
  ["recurso_123456789a.webp", photo("agricultura")],
  ["portada_123456789a.png", { body: image, type: "image/png" }],
  ["media/documents/2026/11/guia.pdf", { body: pdf, type: "application/pdf" }],
  ["informe_123456789a.svg", { body: Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"), type: "image/svg+xml" }],
]);

export function serveFixtureS3(request, response, pathname) {
  const object = objects.get(decodeURIComponent(pathname.slice("/cni-media-test/".length)));
  if (!request.headers.authorization?.startsWith("AWS4-HMAC-SHA256 Credential=fixture-access/")) {
    response.writeHead(403).end();
    return;
  }
  if (!object) {
    response.writeHead(404, { "Content-Type": "application/xml" }).end("<Error><Code>NoSuchKey</Code></Error>");
    return;
  }
  let body = object.body;
  const headers = {
    "Content-Type": object.type,
    "ETag": '"test-etag"',
    "Last-Modified": "Mon, 30 Nov 2026 13:00:00 GMT",
  };
  const range = request.headers.range;
  if (range && request.method === "GET") {
    const [, rawStart, rawEnd] = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = rawStart ? Number(rawStart) : Math.max(body.length - Number(rawEnd), 0);
    const end = rawStart && rawEnd ? Math.min(Number(rawEnd), body.length - 1) : body.length - 1;
    if (start > end) {
      response.writeHead(416, { "Content-Type": "application/xml" }).end("<Error><Code>InvalidRange</Code></Error>");
      return;
    }
    headers["Content-Range"] = `bytes ${start}-${end}/${body.length}`;
    body = body.subarray(start, end + 1);
  }
  response.writeHead(headers["Content-Range"] ? 206 : 200, { ...headers, "Content-Length": body.length });
  response.end(request.method === "HEAD" ? undefined : body);
}
