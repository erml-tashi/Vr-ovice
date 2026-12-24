import type { Vec2 } from './types';

// Exact 4 corner coordinates requested by the user (Praha 2 - Vršovice & Grébovka):
// SE: 50.0659953, 14.4559365
// NE: 50.0723605, 14.4555445
// NW: 50.0719630, 14.4430304
// SW: 50.0659550, 14.4428865
export const PRAGUE_CORNERS = [
  { lat: 50.0659953, lon: 14.4559365 },
  { lat: 50.0723605, lon: 14.4555445 },
  { lat: 50.0719630, lon: 14.4430304 },
  { lat: 50.0659550, lon: 14.4428865 },
] as const;

export const MAP_BOUNDS = {
  latMin: 50.0659550,
  latMax: 50.0723605,
  lonMin: 14.4428865,
  lonMax: 14.4559365,
  latCenter: (50.0659550 + 50.0723605) / 2,
  lonCenter: (14.4428865 + 14.4559365) / 2,
};

// Horizontal compression so the ~930m x 710m Prague district feels lively and quick to explore
// while keeping streets wide and building heights grand.
export const MAP_SCALE = 0.42;

const METERS_PER_DEG_LAT = 111132.95;
const COS_LAT = Math.cos((MAP_BOUNDS.latCenter * Math.PI) / 180);
const METERS_PER_DEG_LON = 111412.84 * COS_LAT;

export const MAP_HALF_WIDTH = ((MAP_BOUNDS.lonMax - MAP_BOUNDS.lonMin) * METERS_PER_DEG_LON * MAP_SCALE) / 2;
export const MAP_HALF_DEPTH = ((MAP_BOUNDS.latMax - MAP_BOUNDS.latMin) * METERS_PER_DEG_LAT * MAP_SCALE) / 2;

/** Convert real GPS latitude/longitude into local Three.js XZ coordinates (+X = East, -Z = North). */
export function latLonToWorld(lat: number, lon: number): Vec2 {
  const eastMeters = (lon - MAP_BOUNDS.lonCenter) * METERS_PER_DEG_LON;
  const northMeters = (lat - MAP_BOUNDS.latCenter) * METERS_PER_DEG_LAT;
  return {
    x: eastMeters * MAP_SCALE,
    z: -northMeters * MAP_SCALE,
  };
}

/** Convert local scene XZ back to approximate GPS latitude/longitude. */
export function worldToLatLon(x: number, z: number): { lat: number; lon: number } {
  const eastMeters = x / MAP_SCALE;
  const northMeters = -z / MAP_SCALE;
  return {
    lat: MAP_BOUNDS.latCenter + northMeters / METERS_PER_DEG_LAT,
    lon: MAP_BOUNDS.lonCenter + eastMeters / METERS_PER_DEG_LON,
  };
}

export function polygonSignedArea(poly: Vec2[]): number {
  let area = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    area += a.x * b.z - b.x * a.z;
  }
  return area * 0.5;
}

export function polygonCentroid(poly: Vec2[]): Vec2 {
  let cx = 0;
  let cz = 0;
  for (let i = 0; i < poly.length; i++) {
    cx += poly[i].x;
    cz += poly[i].z;
  }
  const n = Math.max(1, poly.length);
  return { x: cx / n, z: cz / n };
}

export function polygonBounds(poly: Vec2[]) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  return { minX, maxX, minZ, maxZ };
}

export function ensureClosedRingRemoved(poly: Vec2[]): Vec2[] {
  if (poly.length < 2) return poly.slice();
  const first = poly[0];
  const last = poly[poly.length - 1];
  const dx = first.x - last.x;
  const dz = first.z - last.z;
  if (dx * dx + dz * dz < 0.0001) {
    return poly.slice(0, poly.length - 1);
  }
  return poly.slice();
}

export function distance2D(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(bx - ax, bz - az);
}

/** Real-world display distance in meters from scene units. */
export function sceneUnitsToMeters(units: number): number {
  return units / MAP_SCALE;
}

export function isInsidePlayableBounds(x: number, z: number, margin = 8): boolean {
  return (
    x >= -MAP_HALF_WIDTH + margin &&
    x <= MAP_HALF_WIDTH - margin &&
    z >= -MAP_HALF_DEPTH + margin &&
    z <= MAP_HALF_DEPTH - margin
  );
}
