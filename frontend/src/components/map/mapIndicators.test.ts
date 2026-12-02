import { describe, expect, it } from "vitest";
import type { RoadCorridorFeature, RoadCorridorFeatureCollection } from "@/src/lib/types/investment-map";
import { departmentArea, departmentCorridors } from "./mapDepartmentIndicators";
import { investmentBand } from "./mapInvestmentIntensity";

const square = { type: "Polygon", coordinates: [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]] };

function corridor(coordinates: [number, number][][]): RoadCorridorFeature {
  return {
    type: "Feature",
    geometry: { type: "MultiLineString", coordinates },
    properties: {
      id: 1, code: "test", ref: "", name: "Test", road_class: "primaria",
      length_km: 0, is_strategic: true, description: "", source_name: "", source_url: "",
    },
  };
}

describe("map indicators", () => {
  it("counts crossing corridors once even when their vertices are outside the department", () => {
    const roads: RoadCorridorFeatureCollection = {
      type: "FeatureCollection",
      features: [corridor([[[-1, .5], [2, .5]], [[.5, -.5], [.5, 1.5]]]), corridor([[[-1, 2], [2, 2]]])],
    };
    expect(departmentCorridors(roads, square)).toBe(1);
    expect(departmentCorridors(null, square)).toBeNull();
  });

  it("calculates approximate area from the department geometry", () => {
    expect(departmentArea(square)).toBeCloseTo(12_364, -1);
    expect(departmentArea()).toBeNull();
  });

  it("uses the white baseline for missing investment and includes exact band boundaries", () => {
    expect(investmentBand(null).color).toBe("#FFFFFF");
    expect(investmentBand("10000000").minimum).toBe(10_000_000);
    expect(investmentBand("100000000").minimum).toBe(100_000_000);
    expect(investmentBand("1000000000").minimum).toBe(1_000_000_000);
  });
});
