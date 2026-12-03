import { geometryContainsPoint, type GeoJSONGeometry, type RoadCorridorFeatureCollection } from "@/src/lib/types/investment-map";

type Point = [number, number];
type Ring = Point[];
type Polygon = Ring[];

function polygons(geometry?: GeoJSONGeometry | null): Polygon[] {
  if (geometry?.type === "Polygon") return [geometry.coordinates as Polygon];
  if (geometry?.type === "MultiPolygon") return geometry.coordinates as Polygon[];
  return [];
}

const radians = Math.PI / 180;
const earthRadiusKm = 6371.0088;

function ringArea(ring: Ring) {
  let sum = 0;
  for (let i = 0; i < ring.length; i++) {
    const [longitude, latitude] = ring[i];
    const [nextLongitude, nextLatitude] = ring[(i + 1) % ring.length];
    sum += (nextLongitude - longitude) * radians * (Math.sin(latitude * radians) + Math.sin(nextLatitude * radians));
  }
  return Math.abs(sum) * earthRadiusKm ** 2 / 2;
}

export function departmentArea(geometry?: GeoJSONGeometry | null) {
  const boundaries = polygons(geometry);
  if (!boundaries.length) return null;
  return boundaries.reduce((area, [outer, ...holes]) =>
    area + ringArea(outer) - holes.reduce((sum, hole) => sum + ringArea(hole), 0), 0);
}

function orientation(a: Point, b: Point, c: Point) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function intersects(a: Point, b: Point, c: Point, d: Point) {
  for (const axis of [0, 1]) {
    if (Math.max(a[axis], b[axis]) < Math.min(c[axis], d[axis])
      || Math.max(c[axis], d[axis]) < Math.min(a[axis], b[axis])) return false;
  }
  return orientation(a, b, c) * orientation(a, b, d) <= 0
    && orientation(c, d, a) * orientation(c, d, b) <= 0;
}

export function departmentCorridors(roads: RoadCorridorFeatureCollection | null, geometry?: GeoJSONGeometry | null) {
  const rings = polygons(geometry).flat();
  if (!roads || !geometry || !rings.length) return null;

  return roads.features.filter((road) => road.geometry?.coordinates.some((line) =>
    line.some((point, index) =>
      geometryContainsPoint(geometry, point[0], point[1]) ||
      (index > 0 && rings.some((ring) =>
        ring.some((vertex, i) => intersects(line[index - 1], point, vertex, ring[(i + 1) % ring.length])),
      )),
    ),
  )).length;
}
