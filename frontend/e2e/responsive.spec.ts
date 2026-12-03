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
    values: ["#1 en Centroamérica", "USD 675.7 millones", "#2 en Centroamérica"],
    period: "Acumulado al I semestre 2026 · +67.4% interanual",
  },
  {
    route: "/en", title: "Investment Climate",
    values: ["#1 in Central America", "USD 675.7 million", "#2 in Central America"],
    period: "Cumulative to H1 2026 · +67.4% year-over-year",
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
    await page.locator('button[aria-controls="mobile-nav-panel"]').click();
    await expect(page.locator('#mobile-nav-panel [aria-current="location"]')).toHaveText(active);
  }
});

for (const { route, heading, cta, href, highlights } of [
  {
    route: "/", heading: "Razones para invertir en Honduras", cta: "Conoce más",
    href: "/invertir/por-que-honduras", highlights: ["41 mercados", "1,249 millones"],
  },
  {
    route: "/en", heading: "Reasons to invest in Honduras", cta: "Learn more",
    href: "/en/invest/why-honduras", highlights: ["41 markets", "1.249 billion"],
  },
]) {
  test(`Home investment reasons at three widths (${route})`, async ({ page }) => {
    await page.goto(route);
    const section = page.getByRole("region", { name: heading });
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(heading);
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(6);
    await expect(section.locator("li").first().locator("strong")).toHaveText(highlights);
    await expect(section.getByRole("link", { name: cta })).toHaveAttribute("href", href);

    const grid = section.locator("ol");
    for (const [width, columns] of [[360, 1], [768, 2], [1280, 3]]) {
      await page.setViewportSize({ width, height: 900 });
      const layout = await grid.evaluate((element) => ({
        columns: getComputedStyle(element).gridTemplateColumns.split(" ").length,
        cardHeights: Array.from(element.children, (card) => card.getBoundingClientRect().height),
        overflow: element.scrollWidth - element.clientWidth,
      }));
      expect(layout.columns).toBe(columns);
      expect(Math.max(...layout.cardHeights) - Math.min(...layout.cardHeights)).toBeLessThan(1);
      expect(layout.overflow).toBeLessThanOrEqual(1);
    }
  });
}
