import { expect, test } from "@playwright/test";

function point(id: number, type: "airport" | "port", name: string, coordinates: [number, number]) {
  return {
    type: "Feature", geometry: { type: "Point", coordinates },
    properties: { id, name, name_es: name, name_en: name, infrastructure_type: type },
  };
}

test("strategic infrastructure follows its toggles on all three map modes", async ({ page }) => {
  const collection = (features: unknown[]) => ({ type: "FeatureCollection", features });
  const fixtures: Record<string, unknown> = {
    "/api/v1/investment/sectors/": [],
    "/api/v1/investment/map-items/": [],
    "/api/v1/investment/map-summary/": [],
    "/api/v1/geo/departments/geojson/": collection([{
      type: "Feature", properties: { id: 5, name: "Cortés", code: "05", slug: "cortes" },
      geometry: { type: "Polygon", coordinates: [[[-88.4, 15], [-87.6, 15], [-87.6, 16], [-88.4, 16], [-88.4, 15]]] },
    }]),
    "/api/v1/geo/roads/geojson/": collection([{
      type: "Feature", geometry: { type: "MultiLineString", coordinates: [[[-88.3, 15.3], [-87.8, 15.7]]] },
      properties: { code: "CA-5", name: "CA-5", road_class: "primaria", is_strategic: true },
    }]),
  };
  await page.route("**/api/v1/**", async (route) => {
    const url = new URL(route.request().url());
    const data = url.pathname === "/api/v1/geo/infrastructure/geojson/"
      ? collection(url.searchParams.get("type") === "airport"
        ? [point(1, "airport", "Aeropuerto occidental", [-88.25, 15.6]), point(2, "airport", "Aeropuerto oriental", [-87.75, 15.7])]
        : [point(3, "port", "Puerto del norte", [-88.08, 15.86])])
      : fixtures[url.pathname];
    if (data === undefined) return route.fallback();
    await route.fulfill({ json: data, headers: { "access-control-allow-origin": "*" } });
  });

  await page.goto("/portafolio/mapa");
  await page.locator(".leaflet-container").waitFor();
  const mode = (name: string) => page.getByRole("group", { name: "Modo del mapa" }).getByRole("button", { name });
  const projects = mode("Proyectos y oportunidades");
  const statistics = mode("Estadísticas por departamento");
  const infrastructure = mode("Infraestructura estratégica");
  const openFilters = async () => {
    await page.getByText("Filtros", { exact: true }).click();
    await page.locator(".cni-map-controls-content summary").click();
  };
  const airport = page.getByRole("checkbox", { name: /^Aeropuertos/ });
  const port = page.getByRole("checkbox", { name: /^Puertos/ });
  const roads = page.getByRole("checkbox", { name: /^Red vial principal/ });
  const markers = page.locator(".leaflet-cni-infrastructure-pane");
  const airportsOnMap = markers.getByRole("button", { name: /^Aeropuerto/ });
  const portsOnMap = markers.getByRole("button", { name: "Puerto del norte" });
  const roadsOnMap = page.locator(".leaflet-cni-roads-pane path.leaflet-interactive");
  const expectLayers = async () => {
    await expect(airportsOnMap).toHaveCount(2);
    await expect(portsOnMap).toHaveCount(1);
    await expect(roadsOnMap).toHaveCount(1);
  };

  await expect(projects).toHaveAttribute("aria-pressed", "true");
  await openFilters();
  await airport.check();
  await expect(airportsOnMap).toHaveCount(2);
  await expect(page.getByRole("checkbox", { name: "Aeropuertos · 2" })).toBeChecked();
  await airport.uncheck();
  await expect(airportsOnMap).toHaveCount(0);
  await port.check();
  await expect(portsOnMap).toHaveCount(1);
  await expect(page.getByRole("checkbox", { name: "Puertos · 1" })).toBeChecked();
  await port.uncheck();
  await expect(portsOnMap).toHaveCount(0);
  await roads.check();
  await expect(roadsOnMap).toHaveCount(1);
  await roads.uncheck();
  await expect(roadsOnMap).toHaveCount(0);

  await infrastructure.click();
  await expectLayers();
  await statistics.click();
  await expectLayers();
  await projects.click();
  await expectLayers();
  await expect.poll(() => new URL(page.url()).searchParams.get("infra")).toBe("airport,port,roads");
  await page.reload();
  await expect(projects).toHaveAttribute("aria-pressed", "true");
  await expectLayers();
  await openFilters();
  await expect(airport).toBeChecked();
  await expect(port).toBeChecked();
  await expect(roads).toBeChecked();
  await page.getByText("Filtros", { exact: true }).click();
  await markers.getByRole("button", { name: "Aeropuerto oriental" }).click();
  await expect(page.getByRole("heading", { name: "Aeropuerto oriental" })).toBeVisible();
});
