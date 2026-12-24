import type { Vec2 } from './types';
import { latLonToWorld } from './geo';
import { pointInPolygon, type PlatformCollider } from './collision';

/** Exact world spots for the 2 requested Grébovka stone perimeter wall gates (*branky*). */
export const WALL_GATE_REQUESTS: ReadonlyArray<{ label: string; x: number; z: number; r: number }> = [
  { label: 'branka-vychod', ...latLonToWorld(50.0681982, 14.4485738), r: 2.55 },
  { label: 'branka-sever', ...latLonToWorld(50.0707969, 14.4448053), r: 2.55 },
];

export interface WallGatePoint {
  x: number;
  z: number;
  r: number;
}

/**
 * Combine auto-detected road crossing gates with manual `WALL_GATE_REQUESTS`:
 * - Suppresses any auto gate within `suppressRadius` of a manual gate (eliminates extra holes beside Bitcoin house & Kozácká).
 * - Deduplicates auto gates within `dedupRadius` of each other.
 */
export function mergeWallGates(
  autoGates: ReadonlyArray<WallGatePoint>,
  manualGates: ReadonlyArray<WallGatePoint>,
  suppressRadius = 11.5,
  dedupRadius = 4.5,
): WallGatePoint[] {
  const result: WallGatePoint[] = manualGates.map((g) => ({ x: g.x, z: g.z, r: g.r }));
  for (let i = 0; i < autoGates.length; i++) {
    const g = autoGates[i];
    if (manualGates.some((m) => Math.hypot(g.x - m.x, g.z - m.z) < suppressRadius)) continue;
    if (result.some((existing) => Math.hypot(g.x - existing.x, g.z - existing.z) < dedupRadius)) continue;
    result.push({ x: g.x, z: g.z, r: g.r });
  }
  return result;
}

/**
 * Analytically clip a wall segment `(x0,z0)-(x1,z1)` outside all circular gate openings
 * so the wall meets gate piers flush with zero oversized adjacent gaps.
 */
export function clipWallSegmentToGates(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  gates: ReadonlyArray<WallGatePoint>,
  minSegLen = 0.35,
): Array<{ x0: number; z0: number; x1: number; z1: number }> {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const segLen = Math.hypot(dx, dz);
  if (segLen < minSegLen) return [];
  const l2 = dx * dx + dz * dz;

  const holes: Array<[number, number]> = [];
  for (let i = 0; i < gates.length; i++) {
    const g = gates[i];
    const fx = x0 - g.x;
    const fz = z0 - g.z;
    const b = 2 * (fx * dx + fz * dz);
    const c = fx * fx + fz * fz - g.r * g.r;
    const disc = b * b - 4 * l2 * c;
    if (disc <= 0) continue;
    const sqrtD = Math.sqrt(disc);
    const t0 = Math.max(0, (-b - sqrtD) / (2 * l2));
    const t1 = Math.min(1, (-b + sqrtD) / (2 * l2));
    if (t1 > t0) holes.push([t0, t1]);
  }
  if (holes.length === 0) return [{ x0, z0, x1, z1 }];

  holes.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [holes[0]];
  for (let i = 1; i < holes.length; i++) {
    const prev = merged[merged.length - 1];
    if (holes[i][0] <= prev[1]) {
      prev[1] = Math.max(prev[1], holes[i][1]);
    } else {
      merged.push(holes[i]);
    }
  }

  const out: Array<{ x0: number; z0: number; x1: number; z1: number }> = [];
  let cursor = 0;
  for (const [h0, h1] of merged) {
    if (h0 - cursor > 0 && (h0 - cursor) * segLen >= minSegLen) {
      out.push({
        x0: x0 + dx * cursor,
        z0: z0 + dz * cursor,
        x1: x0 + dx * h0,
        z1: z0 + dz * h0,
      });
    }
    cursor = Math.max(cursor, h1);
  }
  if (1 - cursor > 0 && (1 - cursor) * segLen >= minSegLen) {
    out.push({
      x0: x0 + dx * cursor,
      z0: z0 + dz * cursor,
      x1,
      z1,
    });
  }
  return out;
}

/**
 * Push Grébovka perimeter wall vertices cleanly onto the park bank beside Botič
 * whenever the raw OSM park edge runs inside or too close to the Botič stream centerline.
 */
export function offsetWallPolygonFromWaterways(
  polygon: ReadonlyArray<Vec2>,
  waterways: ReadonlyArray<ReadonlyArray<Vec2>>,
  minClearance = 4.6,
): Vec2[] {
  if (polygon.length < 3 || waterways.length === 0) {
    return polygon.map((p) => ({ x: p.x, z: p.z }));
  }

  // Park centroid gives a reliable inward direction toward Grébovka hillside (north of Botič)
  let cx = 0;
  let cz = 0;
  for (let i = 0; i < polygon.length; i++) {
    cx += polygon[i].x;
    cz += polygon[i].z;
  }
  cx /= polygon.length;
  cz /= polygon.length;

  const nearestWaterInfo = (px: number, pz: number): { dist: number; nx: number; nz: number } => {
    let bestD = Infinity;
    let bestQx = px;
    let bestQz = pz;
    let bestTx = 1;
    let bestTz = 0;
    for (let wi = 0; wi < waterways.length; wi++) {
      const seg = waterways[wi];
      for (let j = 0; j < seg.length - 1; j++) {
        const a = seg[j];
        const b = seg[j + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / l2));
        const qx = a.x + dx * t;
        const qz = a.z + dz * t;
        const d = Math.hypot(px - qx, pz - qz);
        if (d < bestD) {
          bestD = d;
          bestQx = qx;
          bestQz = qz;
          const l = Math.sqrt(l2);
          bestTx = dx / l;
          bestTz = dz / l;
        }
      }
    }
    // Perpendicular normal pointing toward the park interior
    let nx = -bestTz;
    let nz = bestTx;
    if (nx * (cx - bestQx) + nz * (cz - bestQz) < 0) {
      nx = -nx;
      nz = -nz;
    }
    return { dist: bestD, nx, nz };
  };

  // Subdivide edges close to Botič so midpoints also clear curved bends cleanly
  const out: Vec2[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const infoA = nearestWaterInfo(a.x, a.z);
    const infoB = nearestWaterInfo(b.x, b.z);
    const subCount = infoA.dist < minClearance + 2 || infoB.dist < minClearance + 2 ? Math.max(1, Math.ceil(len / 5.5)) : 1;
    for (let s = 0; s < subCount; s++) {
      const t = s / subCount;
      let px = a.x + (b.x - a.x) * t;
      let pz = a.z + (b.z - a.z) * t;
      for (let iter = 0; iter < 3; iter++) {
        const info = nearestWaterInfo(px, pz);
        if (info.dist < minClearance) {
          const push = minClearance - info.dist + 0.05;
          px += info.nx * push;
          pz += info.nz * push;
        } else {
          break;
        }
      }
      out.push({ x: px, z: pz });
    }
  }
  return out;
}

export interface BridgeEndDimensions {
  spanPos: number;
  spanNeg: number;
  rampLenPos: number;
  rampLenNeg: number;
}

/**
 * Per-bridge deck & ramp lengths. Shortens the Vršovická-side (-Z local) end of the Botič
 * footbridge near 50.0672956, 14.4436070 so it stops cleanly clear of `osm-b-49728040`.
 */
export function getBridgeEndDimensions(
  brX: number,
  brZ: number,
  baseSpanHalfD: number,
  baseRampLen: number,
): BridgeEndDimensions {
  const isBoticGrebovkaFootbridge = brX < -155 && brX > -180 && brZ > 78 && brZ < 94;
  if (isBoticGrebovkaFootbridge) {
    return {
      spanPos: baseSpanHalfD,
      spanNeg: 3.15,
      rampLenPos: baseRampLen,
      rampLenNeg: 1.35,
    };
  }
  return {
    spanPos: baseSpanHalfD,
    spanNeg: baseSpanHalfD,
    rampLenPos: baseRampLen,
    rampLenNeg: baseRampLen,
  };
}

/** Exact world spots for the 2 requested deciduous trees on the small square (50.0699867, 14.4499411). */
export const SQUARE_EXTRA_TREES: ReadonlyArray<Vec2> = (() => {
  const c = latLonToWorld(50.0699867, 14.4499411);
  return [
    { x: c.x - 3.6, z: c.z + 1.4 },
    { x: c.x + 3.6, z: c.z - 1.4 },
  ];
})();

/** Rounded-rectangle ice rink specs (Grébovka + Heroldovy sady at 50.0707399, 14.4541947). */
export interface IceRinkSpec {
  id: string;
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  cornerR: number;
  rotY: number;
}

export const ICE_RINK_SPEC: IceRinkSpec = (() => {
  const c = latLonToWorld(50.0694143, 14.4456857);
  return { id: 'grebovka', cx: c.x, cz: c.z, rx: 8.8, rz: 5.8, cornerR: 2.6, rotY: 0.22 };
})();

export const ICE_RINK_2_SPEC: IceRinkSpec = (() => {
  const c = latLonToWorld(50.0707399, 14.4541947);
  return { id: 'heroldovy', cx: c.x, cz: c.z, rx: 8.8, rz: 5.8, cornerR: 2.6, rotY: 0.08 };
})();

export const ICE_RINK_SPECS: ReadonlyArray<IceRinkSpec> = [ICE_RINK_SPEC, ICE_RINK_2_SPEC];

/** Pure hit-test: returns true when world point (x, z) lies inside the rounded-rectangle rink (plus optional pad). */
export function isPointOnIceRink(
  x: number,
  z: number,
  spec: IceRinkSpec = ICE_RINK_SPEC,
  pad = 0,
): boolean {
  const cosY = Math.cos(spec.rotY);
  const sinY = Math.sin(spec.rotY);
  const dx = x - spec.cx;
  const dz = z - spec.cz;
  const lx = dx * cosY - dz * sinY;
  const lz = dx * sinY + dz * cosY;
  const rx = spec.rx + pad;
  const rz = spec.rz + pad;
  const r = Math.min(spec.cornerR + pad * 0.5, rx, rz);
  const hx = Math.max(0, rx - r);
  const hz = Math.max(0, rz - r);
  const qx = Math.max(Math.abs(lx) - hx, 0);
  const qz = Math.max(Math.abs(lz) - hz, 0);
  return qx * qx + qz * qz <= r * r;
}

/** Returns the first ice rink containing (x, z) within optional outward margin `pad`. */
export function findIceRinkAt(x: number, z: number, pad = 0): IceRinkSpec | null {
  for (let i = 0; i < ICE_RINK_SPECS.length; i++) {
    if (isPointOnIceRink(x, z, ICE_RINK_SPECS[i], pad)) return ICE_RINK_SPECS[i];
  }
  return null;
}

export function isPointOnAnyIceRink(x: number, z: number, pad = 0): boolean {
  return findIceRinkAt(x, z, pad) !== null;
}

/** Sample a smooth closed loop along a rounded rectangle perimeter (in local XZ coordinates). */
export function sampleRoundedRectPoints(
  rx: number,
  rz: number,
  cornerR: number,
  segsPerCorner = 7,
): Vec2[] {
  const r = Math.min(cornerR, rx - 0.1, rz - 0.1);
  const cx = rx - r;
  const cz = rz - r;
  const corners: Array<{ x: number; z: number; startA: number }> = [
    { x: cx, z: cz, startA: 0 },
    { x: -cx, z: cz, startA: Math.PI * 0.5 },
    { x: -cx, z: -cz, startA: Math.PI },
    { x: cx, z: -cz, startA: Math.PI * 1.5 },
  ];
  const pts: Vec2[] = [];
  for (let c = 0; c < corners.length; c++) {
    const corner = corners[c];
    for (let s = 0; s <= segsPerCorner; s++) {
      const a = corner.startA + (s / segsPerCorner) * (Math.PI * 0.5);
      pts.push({ x: corner.x + Math.cos(a) * r, z: corner.z + Math.sin(a) * r });
    }
  }
  return pts;
}

/** Closed-loop polyline parameterized by exact arc length so skaters glide at constant speed on straights and corners. */
export interface ArcLengthTrack {
  pts: Vec2[];
  cumLen: number[];
  totalLen: number;
}

export function buildArcLengthTrack(loop: ReadonlyArray<Vec2>): ArcLengthTrack {
  const n = loop.length;
  const pts: Vec2[] = [];
  const cumLen: number[] = [];
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const p = loop[i];
    if (i > 0) {
      const prev = pts[pts.length - 1];
      const seg = Math.hypot(p.x - prev.x, p.z - prev.z);
      if (seg < 1e-4) continue;
      acc += seg;
    }
    pts.push({ x: p.x, z: p.z });
    cumLen.push(acc);
  }
  let totalLen = acc;
  if (pts.length >= 2) {
    const first = pts[0];
    const last = pts[pts.length - 1];
    totalLen += Math.hypot(first.x - last.x, first.z - last.z);
  }
  return { pts, cumLen, totalLen };
}

function sampleTrackPointRaw(track: ArcLengthTrack, dist: number): Vec2 {
  const { pts, cumLen, totalLen } = track;
  const n = pts.length;
  if (n === 0) return { x: 0, z: 0 };
  if (n === 1 || totalLen <= 1e-6) return { x: pts[0].x, z: pts[0].z };
  const d = ((dist % totalLen) + totalLen) % totalLen;

  // Locate segment containing arc-length distance `d`
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cumLen[mid] <= d) lo = mid;
    else hi = mid - 1;
  }
  const idx0 = lo;
  const idx1 = (idx0 + 1) % n;
  const s0 = cumLen[idx0];
  const s1 = idx1 === 0 ? totalLen : cumLen[idx1];
  const segLen = Math.max(1e-6, s1 - s0);
  const t = Math.max(0, Math.min(1, (d - s0) / segLen));
  const p0 = pts[idx0];
  const p1 = pts[idx1];
  return { x: p0.x + (p1.x - p0.x) * t, z: p0.z + (p1.z - p0.z) * t };
}

export function sampleArcLengthTrack(
  track: ArcLengthTrack,
  dist: number,
  lookAhead = 0.45,
): { x: number; z: number; yaw: number } {
  const cur = sampleTrackPointRaw(track, dist);
  const back = sampleTrackPointRaw(track, dist - lookAhead);
  const fwd = sampleTrackPointRaw(track, dist + lookAhead);
  const tx = fwd.x - back.x;
  const tz = fwd.z - back.z;
  const yaw = tx * tx + tz * tz > 1e-8 ? Math.atan2(tx, tz) : 0;
  return { x: cur.x, z: cur.z, yaw };
}

/** Four cozy open-snow spots inside Grébovka park for snowmen (clear of buildings, vineyard & ice rink). */
export const SNOWMAN_SPOTS: ReadonlyArray<Vec2> = [
  { x: -124.5, z: -18.5 }, // Upper lawn north-east of Gröbeho vila
  { x: -96.5, z: -20.0 },  // Open snow meadow near Pavilon Grébovka & ice rink
  { x: -156.0, z: -28.0 }, // Upper-west open lawn along Grébovka promenade
  { x: -72.0, z: 22.0 },   // Lower terrace between Dolní Landhauska & main park entrance
];

/** Exact outdoor stairs endpoints between GPS 50.0690646, 14.4485587 and 50.0694182, 14.4483344. */
export interface OutdoorStairsSpec {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  cx: number;
  cz: number;
  length: number;
  width: number;
  yaw: number;
}

export const OUTDOOR_STAIRS_SPEC: OutdoorStairsSpec = (() => {
  const a = latLonToWorld(50.0690646, 14.4485587);
  const b = latLonToWorld(50.0694182, 14.4483344);
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  return {
    ax: a.x,
    az: a.z,
    bx: b.x,
    bz: b.z,
    cx: (a.x + b.x) * 0.5,
    cz: (a.z + b.z) * 0.5,
    length: Math.hypot(dx, dz),
    width: 2.9,
    yaw: Math.atan2(dx, dz),
  };
})();

/** Pure height interpolation helper for smoothly walking up/down the outdoor stairs. */
export function sampleOutdoorStairsHeight(
  x: number,
  z: number,
  yA: number,
  yB: number,
  spec: OutdoorStairsSpec = OUTDOOR_STAIRS_SPEC,
): number | null {
  const dx = spec.bx - spec.ax;
  const dz = spec.bz - spec.az;
  const lenSq = dx * dx + dz * dz || 1;
  const t = ((x - spec.ax) * dx + (z - spec.az) * dz) / lenSq;
  if (t < -0.05 || t > 1.05) return null;
  const clampedT = Math.max(0, Math.min(1, t));
  const projX = spec.ax + dx * clampedT;
  const projZ = spec.az + dz * clampedT;
  const perpDist = Math.hypot(x - projX, z - projZ);
  if (perpDist > spec.width * 0.5 + 0.15) return null;
  return yA + (yB - yA) * clampedT + 0.16;
}

/**
 * Pure corridor test ensuring zero trees or street lamps sit on or too close to Vršovická
 * eastbound/westbound tram tracks or right-hand outer car lanes.
 */
export function isOnVrsovickaCorridor(
  x: number,
  z: number,
  eastbound: Vec2[],
  westbound: Vec2[],
  clearance = 5.4,
): boolean {
  const check = (poly: Vec2[]): boolean => {
    for (let i = 0; i < poly.length - 1; i++) {
      const a = poly[i];
      const b = poly[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
      if (Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t)) < clearance) return true;
    }
    return false;
  };
  return check(eastbound) || check(westbound);
}

/** Building IDs excluded from solid polygon collisions because they have genuine walk-through tunnels! */
export const TUNNEL_BUILDING_IDS = new Set<string>([
  'osm-b-49728101', // Two 1-story walk-through tunnels (50.0672861,14.4498576 & 50.0672859,14.4505171)
  'osm-b-390778809', // One 2-story walk-through tunnel (50.0685446,14.4498854)
]);

/** Exact solid piers for the long apartment block `osm-b-49728101` leaving both 1F walk-through tunnels open. */
export function buildTunnel49728101Colliders(): PlatformCollider[] {
  const zMin = 85.0;
  const zMax = 92.6;
  const cz = (zMin + zMax) * 0.5;
  const halfD = (zMax - zMin) * 0.5;
  const height = 14.0;
  // Tunnels centered at x=13.40 (width 3.6m) and x=33.21 (width 3.6m)
  const piers: [number, number][] = [
    [4.9, 11.6],
    [15.2, 31.4],
    [35.0, 41.1],
  ];
  return piers.map(([x0, x1]) => ({
    cx: (x0 + x1) * 0.5,
    cz,
    halfW: (x1 - x0) * 0.5,
    halfD,
    yaw: 0,
    topY: height,
    walkableTop: true,
  }));
}

/** Exact solid piers for angled building `osm-b-390778809` leaving a 2F walk-through tunnel open street-to-courtyard. */
export function buildTunnel390778809Colliders(): PlatformCollider[] {
  const cx = 13.42;
  const cz = 29.32;
  const rotY = 0.236;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const halfD = 2.71;
  const pierHalfW = 0.28;
  const offset = 1.48; // Leaves ~2.4m wide clear passage right through the middle!
  return [-1, 1].map((side) => {
    const lx = side * offset;
    return {
      cx: cx + lx * cosY,
      cz: cz - lx * sinY,
      halfW: pierHalfW,
      halfD,
      yaw: rotY,
      topY: 14.0,
      walkableTop: true,
    };
  });
}

/** Pure point-in-any-vineyard check so NPCs never spawn inside or get trapped inside the Grébovka vineyard. */
export function isPointInAnyVineyard(x: number, z: number, vineyardPolys: Vec2[][], margin = 0): boolean {
  for (let i = 0; i < vineyardPolys.length; i++) {
    const poly = vineyardPolys[i];
    if (pointInPolygon(x, z, poly)) return true;
    if (margin > 0) {
      for (let j = 0; j < poly.length; j++) {
        const a = poly[j];
        const b = poly[(j + 1) % poly.length];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
        if (Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t)) < margin) return true;
      }
    }
  }
  return false;
}

/** Ďolíček kickable soccer ball initial position & pure physics step. */
export const SOCCER_BALL_START: Vec2 = latLonToWorld(50.0668645, 14.4541458);
export const SOCCER_BALL_RADIUS = 0.34;

export interface SoccerBallState {
  x: number;
  z: number;
  vx: number;
  vz: number;
  spinAngle: number;
  spinAxisX: number;
  spinAxisZ: number;
  goalCooldown: number;
  goalsScored: number;
}

export function createSoccerBallState(start: Vec2 = SOCCER_BALL_START): SoccerBallState {
  return {
    x: start.x,
    z: start.z,
    vx: 0,
    vz: 0,
    spinAngle: 0,
    spinAxisX: 1,
    spinAxisZ: 0,
    goalCooldown: 0,
    goalsScored: 0,
  };
}

export interface SoccerStepResult {
  kicked: boolean;
  scoredGoal: -1 | 0 | 1;
  goalCenter?: Vec2;
}

/**
 * Pure 2D pitch physics for the kickable football inside Ďolíček stadium (`stadium` center & `rotY`).
 * Detects kicks from the player, bounces off advertising boards, and detects goals at either end (-Z or +Z).
 */
export function stepSoccerBall(
  ball: SoccerBallState,
  dt: number,
  playerX: number,
  playerY: number,
  playerZ: number,
  playerRadius: number,
  playerMoveX: number,
  playerMoveZ: number,
  stadiumCx: number,
  stadiumCz: number,
  stadiumRotY: number,
): SoccerStepResult {
  let kicked = false;
  let scoredGoal: -1 | 0 | 1 = 0;

  if (ball.goalCooldown > 0) ball.goalCooldown = Math.max(0, ball.goalCooldown - dt);

  // Kick check when player touches ball on pitch ground
  if (playerY < 1.15) {
    const dx = ball.x - playerX;
    const dz = ball.z - playerZ;
    const dist = Math.hypot(dx, dz);
    const minDist = playerRadius + SOCCER_BALL_RADIUS + 0.14;
    if (dist < minDist) {
      const nx = dist > 0.01 ? dx / dist : 1;
      const nz = dist > 0.01 ? dz / dist : 0;
      const moveSpeed = Math.hypot(playerMoveX, playerMoveZ);
      const kickPower = moveSpeed > 0.15 ? 9.8 + Math.min(4.2, moveSpeed * 0.4) : 4.2;
      ball.vx = nx * kickPower + playerMoveX * 0.45;
      ball.vz = nz * kickPower + playerMoveZ * 0.45;
      ball.x = playerX + nx * (minDist + 0.04);
      ball.z = playerZ + nz * (minDist + 0.04);
      kicked = true;
    }
  }

  // Integrate & apply smooth grass rolling friction
  ball.x += ball.vx * dt;
  ball.z += ball.vz * dt;
  const speed = Math.hypot(ball.vx, ball.vz);
  if (speed > 0.02) {
    const drag = Math.exp(-1.55 * dt);
    ball.vx *= drag;
    ball.vz *= drag;
    ball.spinAngle += (speed * dt) / SOCCER_BALL_RADIUS;
    ball.spinAxisX = ball.vz / speed;
    ball.spinAxisZ = -ball.vx / speed;
  } else {
    ball.vx = 0;
    ball.vz = 0;
  }

  // Convert ball to stadium local frame (`pitchW = 22.0, pitchL = 36.0`, goals at `|lz| = 16.7..18.2, |lx| <= 2.6`)
  const cosY = Math.cos(stadiumRotY);
  const sinY = Math.sin(stadiumRotY);
  const dxS = ball.x - stadiumCx;
  const dzS = ball.z - stadiumCz;
  let lx = dxS * cosY - dzS * sinY;
  let lz = dxS * sinY + dzS * cosY;
  let lvx = ball.vx * cosY - ball.vz * sinY;
  let lvz = ball.vx * sinY + ball.vz * cosY;

  const halfPitchW = 10.6;
  const halfPitchL = 17.6;

  // Goal detection (matching createDolicekStadium goal positions at endZ * (36*0.5 - 1.3) = ±16.7, goalW = 5.2)
  if (ball.goalCooldown <= 0 && Math.abs(lx) <= 2.55) {
    if (lz <= -16.7 && lz >= -19.2) {
      scoredGoal = -1;
    } else if (lz >= 16.7 && lz <= 19.2) {
      scoredGoal = 1;
    }
  }

  if (scoredGoal !== 0) {
    ball.goalsScored += 1;
    ball.goalCooldown = 2.2;
    const goalLz = scoredGoal * 15.2;
    const goalWorldX = stadiumCx + 0 * cosY + goalLz * sinY;
    const goalWorldZ = stadiumCz - 0 * sinY + goalLz * cosY;
    // Reset ball softly to center spot after celebrating
    ball.x = stadiumCx;
    ball.z = stadiumCz;
    ball.vx = 0;
    ball.vz = 0;
    return { kicked, scoredGoal, goalCenter: { x: goalWorldX, z: goalWorldZ } };
  }

  // Bounce cleanly off perimeter boards
  if (lx < -halfPitchW) {
    lx = -halfPitchW;
    lvx = Math.abs(lvx) * 0.65;
  } else if (lx > halfPitchW) {
    lx = halfPitchW;
    lvx = -Math.abs(lvx) * 0.65;
  }
  if (lz < -halfPitchL) {
    lz = -halfPitchL;
    lvz = Math.abs(lvz) * 0.65;
  } else if (lz > halfPitchL) {
    lz = halfPitchL;
    lvz = -Math.abs(lvz) * 0.65;
  }

  // Convert back to world frame
  ball.x = stadiumCx + lx * cosY + lz * sinY;
  ball.z = stadiumCz - lx * sinY + lz * cosY;
  ball.vx = lvx * cosY + lvz * sinY;
  ball.vz = -lvx * sinY + lvz * cosY;

  return { kicked, scoredGoal: 0 };
}

/** Small buildings requested to be completely removed (mesh + collider + minimap). */
export const REMOVED_BUILDING_IDS = new Set<string>([
  'osm-b-49728054', // 50.0672952, 14.4450085 (small building between LIDL & Hasa)
  'osm-b-49723947', // 50.0695313, 14.4489476 (small building west of courtyard)
]);

export interface ParkedCarSpec {
  x: number;
  z: number;
  yaw: number;
  color: number;
}

/**
 * Twelve parked cars arranged cleanly in 2 rows of 6 along the real OSM parking bays
 * at GPS 50.0669153, 14.4525495 (~(94.25, 104.67)), clear of buildings, trees, and roads.
 */
export const PARKED_CARS_LOT: ReadonlyArray<ParkedCarSpec> = (() => {
  const palette = [
    0x33475b, 0x9c2d31, 0xd8dce0, 0x2c323a, 0x3b604e, 0xc99c3c,
    0x596573, 0x6b2f3c, 0xedeae3, 0x2b456b, 0x7d6552, 0x454a52,
  ];
  const aisleUx = 0.231;
  const aisleUz = 0.973;
  // Face perpendicular to the N-S parking aisles so cars sit neatly in real bays
  const yawRow1 = Math.atan2(-aisleUz, aisleUx); // faces west into aisle 1
  const yawRow2 = Math.atan2(aisleUz, -aisleUx); // faces east into aisle 3
  const cars: ParkedCarSpec[] = [];
  for (let i = 0; i < 6; i++) {
    const s = (i - 2.5) * 3.1;
    cars.push({
      x: 87.9 + aisleUx * s,
      z: 110.6 + aisleUz * s,
      yaw: yawRow1,
      color: palette[i],
    });
    cars.push({
      x: 94.0 + aisleUx * s,
      z: 109.15 + aisleUz * s,
      yaw: yawRow2,
      color: palette[i + 6],
    });
  }
  return cars;
})();

/** Exact shortest distance from point (px, pz) to segment (ax, az)-(bx, bz). */
export function distPointToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  const t = l2 > 1e-6 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l2)) : 0;
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

/** Pure test: returns true if (x, z) lies inside or closer than `clearance` meters to any building polygon. */
export function isPointNearAnyBuilding(
  x: number,
  z: number,
  buildings: ReadonlyArray<{ polygon: Vec2[]; minX: number; maxX: number; minZ: number; maxZ: number }>,
  clearance = 2.3,
): boolean {
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    if (x < b.minX - clearance || x > b.maxX + clearance || z < b.minZ - clearance || z > b.maxZ + clearance) {
      continue;
    }
    if (pointInPolygon(x, z, b.polygon)) return true;
    const poly = b.polygon;
    for (let j = 0; j < poly.length; j++) {
      const a = poly[j];
      const c = poly[(j + 1) % poly.length];
      if (distPointToSegment(x, z, a.x, a.z, c.x, c.z) < clearance) return true;
    }
  }
  return false;
}


