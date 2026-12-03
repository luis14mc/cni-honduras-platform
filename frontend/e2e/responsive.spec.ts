import { expect, test } from "@playwright/test";

const routes = ["/", "/en", "/quienes-somos", "/en/about-us", "/invertir/por-que-honduras"];
const viewports = [
  { width: 360, height: 800 },
  { width: 768, height: 1024 },
];

test.describe("responsive critical", () => {
  for (const viewport of viewports) {
    for (const route of routes) {
      test(`${route} has no horizontal overflow at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const extra = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(extra, `${route} @ ${viewport.width}`).toBeLessThanOrEqual(1);
        if (viewport.width === 360) {
          const footerLinks = await page.locator("footer a:visible").evaluateAll((links) =>
            links.map((link) => {
              const { width, height } = link.getBoundingClientRect();
              return { width, height, name: link.getAttribute("aria-label") || link.textContent };
            }),
          );
          expect(footerLinks.length).toBeGreaterThan(0);
          expect(footerLinks.filter(({ width, height }) => width < 44 || height < 44)).toEqual([]);
        }
      });
    }
  }

  test("hides the top bar on small screens and puts its links in the mobile menu", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/", { waitUntil: "load" });
    const openMenu = page.getByRole("button", { name: "Abrir menú" });
    await expect(openMenu).toBeVisible();

    await expect(page.getByRole("navigation", { name: "Enlaces rápidos" })).toBeHidden();

    await openMenu.click();
    await expect(page.getByRole("button", { name: "Cerrar menú" })).toBeVisible();
    const panel = page.locator("#mobile-nav-panel");
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("link", { name: "ES", exact: true })).toBeVisible();
    await expect(panel.getByRole("link", { name: "EN", exact: true })).toBeVisible();
    await expect(panel.getByRole("link", { name: "Sala de Prensa" })).toBeVisible();
    await expect(panel.getByRole("link", { name: "Asesoría Gratuita" })).toBeVisible();
    await expect(panel.getByRole("link", { name: "Trámites en Línea" })).toBeVisible();

    const bodyOverflow = await page.evaluate(() => document.body.style.overflow);
    expect(bodyOverflow).toMatch(/hidden/);

    const box = await panel.boundingBox();
    expect(box).not.toBeNull();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeGreaterThanOrEqual(790);
  });
});

for (const { route, title, values, period } of [
  {
    route: "/", title: "Clima de Inversión",
    values: ["#1 en Centroamérica", "USD 5,688 millones", "#2 en Centroamérica"],
    period: "Acumulado en Honduras · actualizado al I semestre 2026",
  },
  {
    route: "/en", title: "Investment Climate",
    values: ["#1 in Central America", "USD 5,688 million", "#2 in Central America"],
    period: "Cumulative in Honduras · updated to H1 2026",
  },
]) {
  test(`Home investment climate at three widths (${route})`, async ({ page }) => {
    await page.goto(route);
    const section = page.getByRole("region", { name: title });
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(title);
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(3);
    const cards = section.getByRole("article");
    for (const [index, value] of values.entries()) {
      await expect(cards.nth(index).getByText(value, { exact: true })).toBeVisible();
    }
    await expect(cards.nth(1).getByText(period)).toBeVisible();
    await expect(section.getByRole("button")).toHaveCount(0);
    await expect(section.getByRole("link")).toHaveCount(0);
    for (const [width, columns] of [[360, 1], [768, 1], [1280, 3]]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await cards.first().evaluate((card) => {
        const grid = card.parentElement!;
        return {
          columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
          overflow: grid.scrollWidth - grid.clientWidth,
        };
      });
      expect(layout.columns).toBe(columns);
      expect(layout.overflow).toBeLessThanOrEqual(1);
    }
  });
}

test("does not display Material Symbol names when the font is blocked", async ({ page }) => {
  await page.route(/fonts\.gstatic\.com\/s\/materialsymbolsoutlined\//, (route) => route.abort());
  await page.route(/fonts\.googleapis\.com\/css2.*Material\+Symbols/, (route) => route.abort());
  await page.goto("/");
  const symbols = page.locator(".material-symbols-outlined").filter({ hasText: /add_circle|trending_up|download|send/ });
  expect(await symbols.count()).toBeGreaterThan(0);
  for (const symbol of await symbols.all()) await expect(symbol).toBeHidden();
});
test("highlights the most specific navigation group on desktop and mobile", async ({ page }) => {
  const cases = [
    ["/portafolio/casos", "Vivir en Honduras"],
    ["/portafolio", "Crecer en Honduras"],
    ["/portafolio/mapa", "Mapa de Inversión"],
    ["/en/portfolio/success-stories", "Live in Honduras"],
    ["/en/portfolio", "Grow in Honduras"],
    ["/en/portfolio/map", "Investment Map"],
  ] as const;

  for (const [route, active] of cases) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    await expect(page.getByRole("menubar").locator('[aria-current="location"]')).toHaveText(active);

    await page.setViewportSize({ width: 390, height: 844 });
    const menuToggle = page.locator('button[aria-controls="mobile-nav-panel"]');
    await expect(async () => {
      if ((await menuToggle.getAttribute("aria-expanded")) === "false") {
        await menuToggle.click();
      }
      await expect(page.locator('#mobile-nav-panel [aria-current="location"]')).toHaveText(active, { timeout: 1000 });
    }).toPass({ timeout: 10000 });
  }
});

for (const { route, heading, cta, href, lastValue, highlights } of [
  {
    route: "/", heading: "Razones para invertir en Honduras", cta: "Conoce más",
    href: "/invertir/por-que-honduras", lastValue: "Zonas Libres", highlights: ["41 mercados", "1,249 millones"],
  },
  {
    route: "/en", heading: "Reasons to invest in Honduras", cta: "Learn more",
    href: "/en/invest/why-honduras", lastValue: "Free Zones", highlights: ["41 markets", "1.249 billion"],
  },
]) {
  test(`Home investment reasons at three widths (${route})`, async ({ page }) => {
    await page.goto(route);
    const section = page.getByRole("region", { name: heading });
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(heading);
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(6);
    await expect(section.locator("li p:first-of-type")).toHaveText(["41", "6", "14 m", "3.8%", "+10 M", lastValue]);
    await expect(section.locator("li strong")).toHaveCount(0);
    await expect(section.getByRole("link", { name: cta })).toHaveAttribute("href", href);

    const grid = section.locator("ol");
    for (const [width, columns] of [[360, 1], [768, 2], [1440, 3]]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await grid.evaluate((element) => ({
        columns: getComputedStyle(element).gridTemplateColumns.split(" ").length,
        cardHeights: Array.from(element.children, (card) => card.getBoundingClientRect().height),
        titleLines: Array.from(element.querySelectorAll("h3"), title => title.getBoundingClientRect().height / parseFloat(getComputedStyle(title).lineHeight)),
        labelLines: Array.from(element.querySelectorAll("li p:nth-of-type(2)"), label => label.getBoundingClientRect().height / parseFloat(getComputedStyle(label).lineHeight)),
        overflow: element.scrollWidth - element.clientWidth,
      }));
      expect(layout.columns).toBe(columns);
      expect(Math.max(...layout.cardHeights) - Math.min(...layout.cardHeights)).toBeLessThan(1);
      expect(Math.max(...layout.titleLines)).toBeLessThanOrEqual(2.01);
      expect(Math.max(...layout.labelLines)).toBeLessThanOrEqual(1.01);
      expect(layout.overflow).toBeLessThanOrEqual(1);
    }

    await section.getByRole("link", { name: cta }).click();
    const detail = page.getByRole("region", { name: heading });
    await expect(detail.getByRole("heading", { level: 3 })).toHaveCount(6);
    await expect(detail.locator("div > p").first().locator("strong")).toHaveText(highlights);
  });
}

test("strategic partnership shows the seven official icons in order", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "CNI tu socio estratégico para invertir y crecer en Honduras" });
  const items = section.getByRole("listitem");
  await expect(items.locator("span:last-child")).toHaveText([
    "Punto de contacto único", "Incidencia en el clima de inversión", "Acompañamiento integral",
    "Conexiones estratégicas", "Promoción de oferta exportable", "Respaldo gubernamental", "Posicionamiento país",
  ]);
  await expect(section.getByRole("link", { name: "Conocer la CNI" })).toHaveAttribute("href", "/cni");

  for (const [width, size] of [[360, 48], [768, 48], [1440, 56]]) {
    await page.setViewportSize({ width, height: 900 });
    const first = items.first();
    await expect(first.locator("img")).toHaveCSS("width", `${size}px`);
    await expect(first.locator("img")).toHaveAttribute("alt", "");
    await expect(items.locator("img")).toHaveCount(7);
    const list = section.getByRole("list");
    expect(await list.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
  }
  await items.first().focus();
  await expect(items.first().locator("span:last-child")).toHaveCSS("color", "rgb(22, 116, 79)");

  await page.goto("/en");
  const english = page.getByRole("region", { name: "CNI your strategic partner to invest and grow in Honduras" });
  await expect(english.getByRole("listitem").last()).toContainText("Country positioning");
  await expect(english.getByRole("link", { name: "About CNI" })).toHaveAttribute("href", "/en/cni");
});

test("strategic allies use two tracks and an accessible reduced-motion grid", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const section = page.getByRole("region", { name: "Nuestros Aliados Estratégicos" });
  await expect(section).toHaveCSS("background-color", "rgb(37, 42, 88)");
  await expect(section).toHaveCSS("background-image", "none");
  await expect(section.locator(".al-allies-heading-rule")).toHaveCSS("background-color", "rgb(53, 169, 99)");
  const rows = section.locator(".al-allies-track");
  await expect(rows).toHaveCount(2);
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [level, row] of (await rows.all()).entries()) {
      const original = row.locator("ul").first();
      await expect(original).toHaveCSS("display", "grid");
      await expect(original.getByRole("img")).toHaveCount(15);
      await expect(row.locator('ul[aria-hidden="true"]')).toBeHidden();
      const maxHeight = await original.locator(".al-allies-logo").evaluateAll((nodes) =>
        Math.max(...nodes.map((node) => node.getBoundingClientRect().height)),
      );
      const heightLimit = (width >= 1024 ? [64, 48] : [48, 36])[level];
      expect(maxHeight).toBeLessThanOrEqual(heightLimit);
      await expect(original.locator(".al-allies-logo").first()).toHaveCSS("opacity", level === 0 ? "0.9" : "0.75");
    }
  }

  const gaps = await rows.locator("ul:not([aria-hidden])").evaluateAll((nodes) =>
    nodes.map((node) => parseFloat(getComputedStyle(node).columnGap)),
  );
  expect(gaps[0]).toBeGreaterThan(gaps[1]);
  await rows.last().locator(".al-allies-item").first().hover();
  await expect(rows.last().locator(".al-allies-logo").first()).toHaveCSS("opacity", "1");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(rows.first().locator("ul").first()).toHaveCSS("animation-name", "marquee");
  await expect(rows.last().locator("ul").first()).toHaveCSS("animation-name", "marquee-reverse");
  await rows.first().focus();
  await expect(rows.first().locator("ul").first()).toHaveCSS("animation-play-state", "paused");
  await expect(rows.first().locator('ul[aria-hidden="true"] img').first()).toHaveAttribute("alt", "");
});

test("shows the six official figures at every breakpoint in both languages", async ({ page }) => {
  const locales = [
    { path: "/", heading: "Honduras en cifras", values: ["112,777", "Más de 10.19 M", "Más de 23,911 egresados", "Más del 56.48%", "USD 3,207 MM", "11 tratados de libre comercio"] },
    { path: "/en", heading: "Honduras in figures", values: ["112,777", "Over 10.19 M", "Over 23,911 graduates", "Over 56.48%", "USD 3,207 M", "11 free trade agreements"] },
  ];

  for (const { path, heading, values } of locales) {
    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const section = page.locator("section").filter({ has: page.getByRole("heading", { name: heading }) });
      await expect(section.locator(".flip-card-front")).toHaveCount(values.length);
      for (const value of values) {
        await expect(section.getByText(value, { exact: true })).toBeVisible();
      }
      const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(horizontalOverflow).toBeLessThanOrEqual(1);
    }
  }
});
