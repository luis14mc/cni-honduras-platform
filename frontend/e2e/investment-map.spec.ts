import { expect, test } from "@playwright/test";
import { sectorPalette } from "@/src/lib/sectorVisuals";

const cortes = { id: 5, name: "Cortés", slug: "cortes", code: "05" };
const atlantida = { id: 1, name: "Atlántida", slug: "atlantida", code: "01" };
const turismo = { id: 1, name: "Turismo", slug: "turismo", color_hex: "#0E7A7C", is_active: true, order: 3, logo: "/icons/sectors/turismo.webp" };
const energia = { id: 2, name: "Energía", slug: "energia", color_hex: "#35A963", is_active: true, order: 4 };

const projects = [
  { id: 3, title: "Proyecto turístico de Cortés", slug: "turismo-cortes", department: cortes, sector: turismo, latitude: 15.48, longitude: -88.02 },
  { id: 6, title: "Proyecto turístico de Atlántida", slug: "turismo-atlantida", department: atlantida, sector: turismo, latitude: 15.75, longitude: -87.44 },
  { id: 9, title: "Proyecto energético de Cortés", slug: "energia-cortes", department: cortes, sector: energia, latitude: 15.55, longitude: -88.1 },
].map((project) => ({
  ...project, kind: "project", stage: "implementing", investment_amount: "1200000",
  featured: false, municipality: null, estimated_jobs: null,
  location: { type: "Point", coordinates: [project.longitude, project.latitude] },
}));

function departmentFeature(department: typeof cortes, west: number, east: number) {
  return {
    type: "Feature", id: department.id, properties: department,
    geometry: { type: "Polygon", coordinates: [[[west, 15], [east, 15], [east, 16], [west, 16], [west, 15]]] },
  };
}

test("shares combined map filters and opens the remaining project by keyboard", async ({ page }) => {
  await page.route("**/api/v1/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    const fixtures: Record<string, unknown> = {
      "/api/v1/investment/sectors/": [energia, turismo],
      "/api/v1/investment/map-items/": projects,
      "/api/v1/investment/map-summary/": [{
        department: { ...cortes, center_lat: 15.5, center_lng: -88 },
        projects_count: 2, opportunities_count: 0, total_investment: "200000000",
        estimated_jobs: null, sectors: [turismo, energia],
      }],
      "/api/v1/geo/departments/geojson/": {
        type: "FeatureCollection",
        features: [departmentFeature(cortes, -88.4, -87.6), departmentFeature(atlantida, -87.6, -86.5)],
      },
      "/api/v1/geo/municipalities/geojson/": { type: "FeatureCollection", features: [] },
    };
    if (!(path in fixtures)) return route.fallback();
    await route.fulfill({ json: fixtures[path], headers: { "access-control-allow-origin": "*" } });
  });

  await page.goto("/portafolio/mapa");
  const intensity = page.getByRole("button", { name: "Intensidad de inversión" });
  const departments = page.locator(".leaflet-overlay-pane path.leaflet-interactive");
  await expect(departments.first()).toHaveAttribute("fill", "#FFFFFF");
  await intensity.click();
  await expect(departments.first()).toHaveAttribute("fill", "#73C393");
  await expect(page.getByRole("list", { name: "Intensidad de inversión" })).toBeVisible();
  await intensity.click();
  await expect(departments.first()).toHaveAttribute("fill", "#FFFFFF");
  await page.getByText("Filtros", { exact: true }).click();
  const sectorSelect = page.getByLabel("Filtrar por sector");
  await expect(sectorSelect.locator("option").nth(1)).toHaveText("Turismo");
  await sectorSelect.selectOption("turismo");
  const selected = sectorSelect.locator("..").locator("div").filter({ has: page.locator('img[src="/icons/sectors/turismo.webp"]') })
    .filter({ hasText: "Turismo" });
  const institutionalAccent = sectorPalette(turismo).accent;
  const channels = [1, 3, 5].map((start) => Number.parseInt(institutionalAccent.slice(start, start + 2), 16));
  await expect(selected).toHaveCSS("border-top-color", `rgb(${channels.join(", ")})`);
  await page.getByRole("combobox", { name: "Departamento", exact: true }).selectOption("cortes");
  await page.getByRole("combobox", { name: "Etapa", exact: true }).selectOption("implementing");
  await page.getByRole("spinbutton", { name: "Inversión mínima (USD)", exact: true }).fill("1000000");
  await page.getByText("Filtros", { exact: true }).click();
  await page.locator(".cni-map-results summary").click();
  await page.getByRole("tab", { name: "Proyectos", exact: true }).click();
  await expect.poll(() => Object.fromEntries(new URL(page.url()).searchParams)).toMatchObject({
    sector: "turismo", department: "cortes", kind: "project", stage: "implementing", minInvestment: "1000000",
  });

  await page.reload();
  await page.locator(".leaflet-container").waitFor();
  await page.getByText("Filtros", { exact: true }).click();
  await expect(page.getByRole("combobox", { name: "Departamento", exact: true })).toHaveValue("cortes");
  await expect(page.getByRole("spinbutton", { name: "Inversión mínima (USD)", exact: true })).toHaveValue("1000000");
  await page.getByText("Filtros", { exact: true }).click();
  await page.locator(".cni-map-results summary").click();
  const results = page.locator(".cni-map-results aside");
  await expect(results.getByRole("button", { name: /Proyecto turístico de Cortés/ })).toBeVisible();
  await expect(results.getByRole("button", { name: /Proyecto turístico de Atlántida|Proyecto energético de Cortés/ })).toHaveCount(0);
  await results.getByRole("button", { name: /Proyecto turístico de Cortés/ }).click();
  await expect(page.getByRole("link", { name: "Ver ficha completa" })).toBeVisible();
  await page.locator(".cni-map-selection").getByRole("button", { name: /Volver/ }).click();
  await page.locator(".cni-map-results summary").click();
  await page.locator("#investment-map-canvas").scrollIntoViewIfNeeded();
  const marker = page.locator(".leaflet-marker-icon[title='Proyecto turístico de Cortés']");
  await expect(marker).toBeVisible();
  await expect(marker.locator(".cni-map-pin-logo")).toHaveAttribute("src", "/icons/sectors/turismo.webp");
  await marker.focus();
  await expect(marker).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Ver ficha completa" })).toHaveAttribute("href", "/portafolio/fichas-proyectos/turismo-cortes");
  await expect(page.locator(".leaflet-cni-neighbor-context-pane path").first()).toBeAttached();
  await expect(page.locator(".leaflet-cni-neighbor-context-pane .leaflet-interactive")).toHaveCount(0);
  await page.getByRole("button", { name: /^Oportunidades ·/ }).click();
  await expect.poll(() => new URL(page.url()).searchParams.get("kinds")).toBe("project,opportunity");

  await page.setViewportSize({ width: 390, height: 844 });
  const sheet = page.locator(".cni-map-results");
  const handle = sheet.locator("summary");
  await handle.focus();
  await page.keyboard.press("ArrowUp");
  await expect(sheet).toHaveAttribute("open", "");
  await page.keyboard.press("ArrowUp");
  await expect(sheet).toHaveAttribute("data-expanded", "true");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(sheet).not.toHaveAttribute("open", "");
});
