import { expect, test } from "@playwright/test";

const imagePath = "/media/portada_123456789a.png";
const pdfPath = "/media/media/documents/2026/11/guia.pdf";

test("streams a public image and revalidates its ETag", async ({ request, page }) => {
  const image = await request.get(imagePath);
  expect(image.status()).toBe(200);
  expect(image.headers()).toMatchObject({
    "content-type": "image/png",
    "content-disposition": "inline",
    "cache-control": "public, max-age=31536000, immutable",
    "etag": '"test-etag"',
    "last-modified": "Mon, 30 Nov 2026 13:00:00 GMT",
    "x-content-type-options": "nosniff",
  });
  expect((await image.body()).length).toBe(Number(image.headers()["content-length"]));
  const validated = await request.get(imagePath, { headers: { "If-None-Match": 'W/"test-etag"' } });
  expect(validated.status()).toBe(304);
  expect(validated.headers().etag).toBe('"test-etag"');
  expect((await validated.body()).length).toBe(0);
  await page.goto(imagePath);
  await expect(page.locator("img")).toBeVisible();
  expect(await page.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1);
});

test("streams PDF bytes and handles unsatisfiable ranges", async ({ request }) => {
  const pdf = await request.get(pdfPath, { headers: { Range: "bytes=0-99" } });
  expect(pdf.status()).toBe(206);
  expect(pdf.headers()).toMatchObject({
    "content-type": "application/pdf",
    "content-disposition": "inline",
    "accept-ranges": "bytes",
    "content-length": "100",
    "content-range": expect.stringMatching(/^bytes 0-99\/\d+$/),
  });
  const bytes = await pdf.body();
  expect(bytes.length).toBe(100);
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
  const full = await request.get(pdfPath, { headers: { Range: "bytes=0-99", "If-Range": '"old"' } });
  expect(full.status()).toBe(200);
  const head = await request.head(pdfPath);
  expect(head.headers()["content-length"]).toBe(String((await full.body()).length));
  const invalid = await request.get(pdfPath, { headers: { Range: "bytes=9999-" } });
  expect(invalid.status()).toBe(416);
  expect(invalid.headers()["content-range"]).toBe(`bytes */${head.headers()["content-length"]}`);
});

test("rejects private, malformed and missing keys and downloads SVG safely", async ({ request }) => {
  for (const path of ["/media/../x", "/media/cni-private-test/portada_123456789a.png",
    "/media/media%2Fdocuments/2026/11/guia.pdf", "/media/missing_123456789a.png"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  const svg = await request.get("/media/informe_123456789a.svg");
  expect(svg.headers()).toMatchObject({
    "content-type": "application/octet-stream",
    "content-disposition": "attachment",
    "x-content-type-options": "nosniff",
  });
});

test("exposes same-origin media in news, portfolio and resources", async ({ page }) => {
  const pages = [
    { name: "noticia", path: "/prensa/inversion-productiva-prueba", asset: "/media/noticia_123456789a.webp" },
    { name: "portafolio", path: "/portafolio", asset: "/media/media/media_assets/2026/11/portafolio.webp" },
    { name: "recursos", path: "/recursos/guias", asset: pdfPath },
  ];
  for (const { name, path, asset } of pages) {
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    const html = await response!.text();
    expect(html).not.toContain(".r2.dev");
    const element = asset.endsWith(".pdf")
      ? page.locator(`main a[href$="${asset}"]`)
      : page.locator(`main img[src*="${encodeURIComponent(asset)}"], main img[src$="${asset}"]`).first();
    await element.scrollIntoViewIfNeeded();
    if (!asset.endsWith(".pdf")) {
      await expect.poll(() => element.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    }
    const image = test.info().outputPath(`${name}.png`);
    await page.screenshot({ path: image, animations: "disabled" });
    await test.info().attach(name, { path: image, contentType: "image/png" });
  }
});
