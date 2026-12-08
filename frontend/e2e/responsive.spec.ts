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

for (const [route, tagline] of [["/", "INVERTIR, VIVIR Y CRECER"], ["/en", "INVEST, LIVE AND GROW"]]) {
  test(`home Hero uses the institutional green tagline with AA contrast (${route})`, async ({ page }) => {
    await page.goto(route);
    const hero = page.locator("section").filter({ has: page.locator(".hero-slide") });
    const taglineText = hero.getByText(tagline, { exact: true });
    const slides = hero.locator(".hero-slide");
    await expect(slides).toHaveCount(4);
    await expect(taglineText).toHaveCSS("color", "rgb(53, 169, 99)");
    // The scrim fades to the right on wide screens; behind the text it is always --hero-text-scrim.
    const overlay = hero.locator(".hero-scrim");
    const rgba = await overlay.evaluate(el => getComputedStyle(el).getPropertyValue("--hero-text-scrim").trim());
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(taglineText).toBeVisible();
      // The text must stay inside the dark half of the scrim.
      const box = await taglineText.boundingBox();
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width < 1024 ? width : width * 0.65 + 1);
      const ratio = await taglineText.evaluate((el, overlayColor) => {
        const ctx = document.createElement("canvas").getContext("2d")!;
        const luminance = () => {
          const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3).map(channel => {
            const s = channel / 255;
            return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        ctx.fillStyle = getComputedStyle(el).color;
        ctx.fillRect(0, 0, 1, 1);
        const text = luminance();
        // White before the overlay bounds the brightest possible pixel of any slide.
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, 1, 1);
        ctx.fillStyle = overlayColor;
        ctx.fillRect(0, 0, 1, 1);
        return (text + 0.05) / (luminance() + 0.05);
      }, rgba);
      expect(ratio).toBeGreaterThanOrEqual(3);
    }
  });
}

for (const { route, title, values, period } of [
  {
    route: "/", title: "Clima de Inversión",
    values: ["#1 en Centroamérica", "USD 5,688 millones", "#2 en LATAM"],
    period: "Acumulado en Honduras de 2020 al I semestre de 2026",
  },
  {
    route: "/en", title: "Investment Climate",
    values: ["#1 in Central America", "USD 5,688 million", "#2 in LATAM"],
    period: "Cumulative in Honduras from 2020 to H1 2026",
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
    ["/portafolio/mapa", "Mapa interactivo"],
    ["/en/portfolio/success-stories", "Live in Honduras"],
    ["/en/portfolio", "Grow in Honduras"],
    ["/en/portfolio/map", "Interactive map"],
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

for (const { route, heading, href, lastValue, highlights } of [
  {
    route: "/", heading: "Razones para invertir en Honduras", cta: "Conoce más",
    href: "/invertir/por-que-honduras", lastValue: "Zonas Libres", highlights: ["41 mercados", "1,249 millones"],
  },
  {
    route: "/en", heading: "Reasons to invest in Honduras", cta: "Learn more",
    href: "/en/invest/why-honduras", lastValue: "Free Zones", highlights: ["41 markets", "1.249 billion"],
  },
]) {
  test(`Home investment reasons slider at three widths (${route})`, async ({ page }) => {
    await page.goto(route);
    const section = page.getByRole("region", { name: heading });
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(heading, { ignoreCase: true });
    await expect(section.getByRole("article")).toHaveCount(1);
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(1);
    await expect(section.locator("strong")).toHaveCount(0);

    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    }

    const first = await section.getByRole("heading", { level: 3 }).textContent();
    await section.getByRole("button").nth(1).click();
    await expect(section.getByRole("heading", { level: 3 })).not.toHaveText(first ?? "");
    await section.getByRole("button").first().click();
    await expect(section.getByRole("heading", { level: 3 })).toHaveText(first ?? "");
    for (let step = 0; step < 5; step += 1) await section.getByRole("button").nth(1).click();
    await expect(section.getByText(lastValue, { exact: false }).first()).toBeVisible();

    const titleLink = section.getByRole("heading", { level: 3 }).getByRole("link");
    await expect(titleLink).toHaveAttribute("href", href);
    await titleLink.click();
    const detail = page.getByRole("region", { name: heading });
    await expect(detail.getByRole("heading", { level: 3 })).toHaveCount(6);
    await expect(detail.locator("div > p").first().locator("strong")).toHaveText(highlights);
  });
}

test("strategic partnership shows the seven pillars in the bento grid", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "CNI tu socio estratégico para invertir, vivir y crecer en Honduras" });
  await expect(section.getByRole("heading", { level: 3 })).toHaveText([
    "Punto de contacto único", "Incidencia en el clima de inversión", "Acompañamiento integral",
    "Conexiones estratégicas", "Promoción de oferta exportable", "Respaldo gubernamental", "Posicionamiento país",
  ]);
  await expect(section.getByRole("link", { name: "Conocer la CNI" })).toHaveAttribute("href", "/cni");
  for (const { width, columns, rowSizes } of [
    { width: 360, columns: 1, rowSizes: [1, 1, 1, 1, 1, 1, 1] },
    { width: 768, columns: 2, rowSizes: [2, 2, 2, 1] },
    { width: 1440, columns: 12, rowSizes: [4, 3] },
  ]) {
    await page.setViewportSize({ width, height: 900 });
    const list = section.getByRole("list");
    const layout = await list.evaluate((node) => {
      const rows = new Map<number, number>();
      for (const card of node.children) {
        const top = card.getBoundingClientRect().top;
        rows.set(top, (rows.get(top) ?? 0) + 1);
      }
      return {
        columns: getComputedStyle(node).gridTemplateColumns.split(" ").length,
        overflow: node.scrollWidth - node.clientWidth,
        rowSizes: [...rows.values()],
      };
    });
    expect(layout.columns).toBe(columns);
    expect(layout.rowSizes).toEqual(rowSizes);
    if (width >= 768) {
      await expect(list.getByRole("listitem").last()).toHaveCSS("grid-column-end", width === 768 ? "span 2" : "span 6");
    }
    expect(layout.overflow).toBeLessThanOrEqual(1);
  }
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

test("sector cards preserve the label and height when hover or Tab reveals the photo", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const cards = page.locator(".al-sector-card");
  await expect(cards.getByRole("heading", { level: 3 })).toHaveText([
    "Agroindustria", "Manufactura", "Turismo", "Energía", "Infraestructura", "Logística y transporte",
  ]);
  const heights = await cards.evaluateAll(items => items.map(item => item.getBoundingClientRect().height));
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(340);
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1);

  const card = cards.first();
  const title = card.getByRole("heading", { name: "Agroindustria" });
  const label = title.locator("..");
  const icon = label.locator("img");
  const photo = card.locator('img[sizes]').locator("..");
  const details = card.getByText("Ver detalles", { exact: true });
  const normal = await label.evaluate(el => ({
    border: getComputedStyle(el).borderTopColor,
    titleColor: getComputedStyle(el.querySelector("h3")!).color,
  }));
  await expect(photo).toHaveCSS("opacity", "0");

  await card.hover();
  await expect(photo).toHaveCSS("opacity", "1");
  await expect(label).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(label).toHaveCSS("border-top-color", normal.border);
  await expect(title).toHaveCSS("color", normal.titleColor);
  await expect(icon).toHaveCSS("filter", "none");
  await expect(details).toHaveCSS("color", "rgb(255, 255, 255)");
  const ratio = await photo.evaluate(el => {
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 1, 1);
    ctx.fillStyle = getComputedStyle(el, "::after").backgroundColor;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3).map(channel => {
      const s = channel / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
  });
  expect(ratio).toBeGreaterThanOrEqual(4.5);

  await page.mouse.move(0, 0);
  await expect(photo).toHaveCSS("opacity", "0");
  await page.getByRole("link", { name: "Ver todos los sectores" }).focus();
  await page.keyboard.press("Tab");
  await expect(card).toBeFocused();
  await expect(photo).toHaveCSS("opacity", "1");
  await expect(label).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(title).toHaveCSS("color", normal.titleColor);
  await expect(details).toHaveCSS("color", "rgb(255, 255, 255)");
});

test.describe("touch sector cards", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 850 } });

  test("show the photo strip above the white label", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator(".al-sector-card");
    await expect(cards).toHaveCount(6);
    const card = cards.first();
    const photo = card.locator('img[sizes]').locator("..");
    const label = card.getByRole("heading", { name: "Agroindustria" }).locator("..");
    await expect(photo).toHaveCSS("height", "120px");
    await expect(photo).toHaveCSS("opacity", "1");
    await expect(label).toHaveCSS("background-color", "rgb(255, 255, 255)");
    const [photoBox, labelBox] = await Promise.all([photo.boundingBox(), label.boundingBox()]);
    expect(photoBox!.y + photoBox!.height).toBeLessThan(labelBox!.y);
  });
});
