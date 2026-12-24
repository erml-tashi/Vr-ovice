import type { RoadPath, Vec2 } from './types';

/**
 * Stitch nearby OSM road segments (same street) into continuous drivable polylines.
 * Picks chains ordered cleanly from west-to-east for Vršovická and Ruská.
 */
export function stitchRoadPolylines(segments: Vec2[][], maxGap = 14): Vec2[][] {
  const pool = segments.filter((s) => s.length >= 2).map((s) => s.slice());
  const chains: Vec2[][] = [];

  while (pool.length > 0) {
    const chain = pool.shift()!;
    let merged = true;
    while (merged) {
      merged = false;
      const head = chain[0];
      const tail = chain[chain.length - 1];
      let bestIdx = -1;
      let bestDist = maxGap;
      let mode: 'append' | 'appendRev' | 'prepend' | 'prependRev' = 'append';

      for (let i = 0; i < pool.length; i++) {
        const s = pool[i];
        const sf = s[0];
        const sl = s[s.length - 1];

        const d1 = Math.hypot(tail.x - sf.x, tail.z - sf.z);
        if (d1 < bestDist) {
          bestDist = d1;
          bestIdx = i;
          mode = 'append';
        }
        const d2 = Math.hypot(tail.x - sl.x, tail.z - sl.z);
        if (d2 < bestDist) {
          bestDist = d2;
          bestIdx = i;
          mode = 'appendRev';
        }
        const d3 = Math.hypot(head.x - sl.x, head.z - sl.z);
        if (d3 < bestDist) {
          bestDist = d3;
          bestIdx = i;
          mode = 'prepend';
        }
        const d4 = Math.hypot(head.x - sf.x, head.z - sf.z);
        if (d4 < bestDist) {
          bestDist = d4;
          bestIdx = i;
          mode = 'prependRev';
        }
      }

      if (bestIdx >= 0) {
        const next = pool.splice(bestIdx, 1)[0];
        if (mode === 'append') {
          chain.push(...next.slice(1));
        } else if (mode === 'appendRev') {
          chain.push(...next.slice(0, -1).reverse());
        } else if (mode === 'prepend') {
          chain.unshift(...next.slice(0, -1));
        } else {
          chain.unshift(...next.slice(1).reverse());
        }
        merged = true;
      }
    }
    chains.push(chain);
  }

  return chains.sort((a, b) => polylineLength(b) - polylineLength(a));
}

export function polylineLength(pts: Vec2[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
  }
  return total;
}

/**
 * Extract the two separate one-way carriageways of Vršovická (south main arterial):
 * - `eastbound`: strictly West → East (1 continuous track)
 * - `westbound`: strictly East → West (1 continuous track)
 * Prevents duplicate overlaid tracks and sharp U-turn dead ends from stitching opposite carriageways together.
 */
export function extractVrsovickaTracks(roads: RoadPath[]): {
  eastbound: Vec2[];
  westbound: Vec2[];
} {
  const eastSegs: Vec2[][] = [];
  const westSegs: Vec2[][] = [];

  for (const r of roads) {
    if (r.kind !== 'main' || r.points.length < 2) continue;
    const isVrs = r.name === 'Vršovická';
    const avgZ = r.points.reduce((a, p) => a + p.z, 0) / r.points.length;
    if (!isVrs && !(avgZ > 118 && avgZ < 156)) continue;

    const dx = r.points[r.points.length - 1].x - r.points[0].x;
    if (dx > 0) eastSegs.push(r.points);
    else if (dx < 0) westSegs.push(r.points);
  }

  // Bridge the single OSM median gap on eastbound (maxGap=100) without ever crossing to the westbound carriageway
  const eastChains = stitchRoadPolylines(eastSegs, 100);
  const westChains = stitchRoadPolylines(westSegs, 100);

  const orientWestToEast = (pts: Vec2[]): Vec2[] => {
    if (pts.length < 2) return pts;
    return pts[0].x > pts[pts.length - 1].x ? pts.slice().reverse() : pts;
  };
  const orientEastToWest = (pts: Vec2[]): Vec2[] => {
    if (pts.length < 2) return pts;
    return pts[0].x < pts[pts.length - 1].x ? pts.slice().reverse() : pts;
  };

  return {
    eastbound: smoothTramTrack(orientWestToEast(eastChains[0] ?? [])),
    westbound: smoothTramTrack(orientEastToWest(westChains[0] ?? [])),
  };
}

/** Extract the real continuous Vršovická (south main arterial) and Ruská (north street) polylines. */
export function extractVrsovickaAndRuskaRoutes(roads: RoadPath[]): {
  vrsovicka: Vec2[];
  ruska: Vec2[];
} {
  const { eastbound } = extractVrsovickaTracks(roads);

  // Ruská: horizontal street segments along the north edge of the map (z ∈ [-156, -124])
  const rusSegs = roads
    .filter((r) => {
      if (r.kind !== 'street' || r.points.length < 2) return false;
      const avgZ = r.points.reduce((a, p) => a + p.z, 0) / r.points.length;
      const dx = Math.abs(r.points[r.points.length - 1].x - r.points[0].x);
      const dz = Math.abs(r.points[r.points.length - 1].z - r.points[0].z);
      return avgZ < -124 && avgZ > -156 && dx > dz * 1.15;
    })
    .map((r) => r.points);

  const rusChains = stitchRoadPolylines(rusSegs, 14);

  const orientWestToEast = (pts: Vec2[]): Vec2[] => {
    if (pts.length < 2) return pts;
    return pts[0].x > pts[pts.length - 1].x ? pts.slice().reverse() : pts;
  };

  return {
    vrsovicka: eastbound,
    ruska: orientWestToEast(rusChains[0] ?? []),
  };
}

/**
 * Extract the continuous Prague tramway corridor along Francouzská -> Moskevská ->
 * Vršovické náměstí (main track) -> eastern Moskevská, ordered strictly west-to-east.
 */
export function extractMoskevskaFrancouzskaTramRoute(roads: RoadPath[]): Vec2[] {
  const segs = roads
    .filter((r) => {
      if (r.points.length < 2) return false;
      const n = r.name ?? '';
      if (n === 'Francouzská' || n === 'Moskevská') return true;
      // Include the single wide main track linking western Moskevská (65.6,-25.2) to eastern Moskevská (126.6,-1.2)
      if (n === 'Vršovické náměstí' && r.width >= 5.9) {
        const s = r.points[0];
        const e = r.points[r.points.length - 1];
        const spanX = Math.abs(e.x - s.x);
        if (spanX > 35) return true;
      }
      return false;
    })
    .map((r) => r.points);

  const chains = stitchRoadPolylines(segs, 16);
  const longest = chains[0] ?? [];
  if (longest.length < 2) return longest;
  const oriented = longest[0].x > longest[longest.length - 1].x ? longest.slice().reverse() : longest;
  return smoothTramTrack(oriented);
}

/**
 * Smooth a tram centerline polyline using distance-clamped Chaikin corner-cutting
 * followed by uniform resampling (~1.8 m spacing). Eliminates sharp OSM kinks such as
 * the Ruská × Francouzská turn while keeping straight stretches aligned with roadways.
 */
export function smoothTramTrack(rawPts: Vec2[], maxStep = 1.8): Vec2[] {
  if (rawPts.length < 3) return rawPts.slice();

  // 1. Deduplicate near-identical consecutive vertices
  let pts: Vec2[] = [rawPts[0]];
  for (let i = 1; i < rawPts.length; i++) {
    const prev = pts[pts.length - 1];
    if (Math.hypot(rawPts[i].x - prev.x, rawPts[i].z - prev.z) >= 0.35) {
      pts.push(rawPts[i]);
    }
  }
  if (pts.length < 3) return pts;

  // 2. Clamp-aware Chaikin corner cutting (4 passes) so sharp bends become wide graceful rail curves
  // while long straight stretches stay anchored inside the street corridor.
  for (let pass = 0; pass < 4; pass++) {
    const next: Vec2[] = [pts[0]];
    const maxCutDist = pass === 0 ? 5.0 : 2.6;
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const c = pts[i + 1];
      const l1 = Math.hypot(b.x - a.x, b.z - a.z);
      const l2 = Math.hypot(c.x - b.x, c.z - b.z);
      if (l1 < 0.25 || l2 < 0.25) {
        next.push(b);
        continue;
      }
      const d1x = (b.x - a.x) / l1;
      const d1z = (b.z - a.z) / l1;
      const d2x = (c.x - b.x) / l2;
      const d2z = (c.z - b.z) / l2;
      const dot = Math.max(-1, Math.min(1, d1x * d2x + d1z * d2z));
      // Keep nearly straight vertices untouched
      if (dot > 0.9985) {
        next.push(b);
        continue;
      }
      const cut1 = Math.min(l1 * 0.34, maxCutDist);
      const cut2 = Math.min(l2 * 0.34, maxCutDist);
      next.push(
        { x: b.x - d1x * cut1, z: b.z - d1z * cut1 },
        { x: b.x + d2x * cut2, z: b.z + d2z * cut2 },
      );
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }

  // 3. Light Laplacian smoothing pass on closely spaced curve vertices for silky curvature continuity
  for (let iter = 0; iter < 3; iter++) {
    const smoothed: Vec2[] = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const c = pts[i + 1];
      const l1 = Math.hypot(b.x - a.x, b.z - a.z);
      const l2 = Math.hypot(c.x - b.x, c.z - b.z);
      if (l1 > 10 || l2 > 10) {
        smoothed.push(b);
      } else {
        smoothed.push({
          x: a.x * 0.25 + b.x * 0.5 + c.x * 0.25,
          z: a.z * 0.25 + b.z * 0.5 + c.z * 0.25,
        });
      }
    }
    smoothed.push(pts[pts.length - 1]);
    pts = smoothed;
  }

  // 4. Cumulative arc-length resampling so curves have crisp even ~0.75 m segments (super round rail bends)
  const out: Vec2[] = [pts[0]];
  let acc = 0;
  const targetStep = Math.min(0.75, maxStep);
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const segLen = Math.hypot(b.x - a.x, b.z - a.z);
    if (segLen < 0.01) continue;
    let eaten = 0;
    while (acc + (segLen - eaten) >= targetStep) {
      const need = targetStep - acc;
      eaten += need;
      const t = eaten / segLen;
      out.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
      acc = 0;
    }
    acc += segLen - eaten;
  }
  const last = pts[pts.length - 1];
  const tail = out[out.length - 1];
  if (Math.hypot(last.x - tail.x, last.z - tail.z) >= 0.35) {
    out.push(last);
  } else {
    out[out.length - 1] = last;
  }
  return out;
}

export interface CarCollisionCheck {
  hit: boolean;
  jumpedOver: boolean;
  pushDirX: number;
  pushDirZ: number;
}

/**
 * Pure oriented-box collision check between player and a moving car.
 * When `playerY >= carTopY - 0.14`, the player cleanly jumps over the car!
 */
export function checkCarPlayerCollision(
  playerX: number,
  playerY: number,
  playerZ: number,
  playerRadius: number,
  carX: number,
  carZ: number,
  carYaw: number,
  carHalfW = 1.05,
  carHalfD = 2.25,
  carTopY = 1.48,
): CarCollisionCheck {
  const cosY = Math.cos(carYaw);
  const sinY = Math.sin(carYaw);
  const dx = playerX - carX;
  const dz = playerZ - carZ;
  const lx = dx * cosY - dz * sinY;
  const lz = dx * sinY + dz * cosY;

  const cx = Math.max(-carHalfW, Math.min(carHalfW, lx));
  const cz = Math.max(-carHalfD, Math.min(carHalfD, lz));
  const diffX = lx - cx;
  const diffZ = lz - cz;
  const distSq = diffX * diffX + diffZ * diffZ;

  if (distSq >= playerRadius * playerRadius) {
    return { hit: false, jumpedOver: false, pushDirX: 0, pushDirZ: 0 };
  }

  if (playerY >= carTopY - 0.14) {
    return { hit: false, jumpedOver: true, pushDirX: 0, pushDirZ: 0 };
  }

  // Compute knockback direction biased slightly sideways so player gets cleanly thrown clear of the lane
  let localPushX = diffX;
  let localPushZ = diffZ;
  if (Math.hypot(localPushX, localPushZ) < 0.05) {
    localPushX = lx >= 0 ? 1 : -1;
    localPushZ = 0.25;
  } else if (Math.abs(localPushX) < 0.35) {
    localPushX = (lx >= 0 ? 1 : -1) * 0.65;
  }
  const len = Math.hypot(localPushX, localPushZ) || 1;
  localPushX /= len;
  localPushZ /= len;

  const pushDirX = localPushX * cosY + localPushZ * sinY;
  const pushDirZ = -localPushX * sinY + localPushZ * cosY;

  return { hit: true, jumpedOver: false, pushDirX, pushDirZ };
}

/** Shared physical dimensions & lane offsets ensuring zero collision between trams and cars on Vršovická. */
export const TRAM_HALF_WIDTH = 1.24;
export const CAR_HALF_WIDTH = 0.98;
export const VRSOVICKA_TRAM_LANE_HALF = 1.3;
export const VRSOVICKA_CAR_LANE_HALF = 4.05;
export const VRSOVICKA_ONEWAY_CAR_LANE_OFFSET = 3.05;
export const VRSOVICKA_ROAD_MIN_WIDTH = 8.6;

/** Return true if a road segment matches Vršovická main corridor. */
export function isVrsovickaRoad(road: RoadPath): boolean {
  if (road.points.length < 2) return false;
  if (road.name === 'Vršovická') return true;
  if (road.kind !== 'main') return false;
  const avgZ = road.points.reduce((a, p) => a + p.z, 0) / road.points.length;
  return avgZ > 118 && avgZ < 156;
}

export interface WallGate {
  x: number;
  z: number;
  r: number;
}

/**
 * Find genuine entrance gates where roads or footpaths physically cross through
 * a park perimeter polygon. Parallel adjacent paths never erase the wall.
 */
export function computeWallCrossingGates(polygon: Vec2[], roads: RoadPath[]): WallGate[] {
  const gates: WallGate[] = [];
  const minSinAngle = 0.28; // ignore nearly parallel roads/paths (< ~16°)

  for (let i = 0; i < polygon.length; i++) {
    const p1 = polygon[i];
    const p2 = polygon[(i + 1) % polygon.length];
    const wx = p2.x - p1.x;
    const wz = p2.z - p1.z;
    const wLen = Math.hypot(wx, wz);
    if (wLen < 0.2) continue;

    for (let ri = 0; ri < roads.length; ri++) {
      const road = roads[ri];
      const pts = road.points;
      const gateRadius = Math.max(1.85, Math.min(4.2, road.width * 0.55 + 0.8));
      for (let j = 0; j < pts.length - 1; j++) {
        const q1 = pts[j];
        const q2 = pts[j + 1];
        const rx = q2.x - q1.x;
        const rz = q2.z - q1.z;
        const rLen = Math.hypot(rx, rz);
        if (rLen < 0.2) continue;

        const denom = wx * rz - wz * rx;
        const sinAngle = Math.abs(denom) / (wLen * rLen);
        if (sinAngle < minSinAngle) continue;

        const dpx = q1.x - p1.x;
        const dpz = q1.z - p1.z;
        const u = (dpx * rz - dpz * rx) / denom; // along wall segment
        const t = (dpx * wz - dpz * wx) / denom; // along road segment
        if (u >= -0.04 && u <= 1.04 && t >= -0.04 && t <= 1.04) {
          gates.push({
            x: p1.x + u * wx,
            z: p1.z + u * wz,
            r: gateRadius,
          });
        }
      }
    }
  }
  return gates;
}

