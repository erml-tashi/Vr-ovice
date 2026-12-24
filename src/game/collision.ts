import type { BuildingFootprint, Vec2 } from './types';

export interface SpatialGrid {
  cellSize: number;
  cells: Map<string, BuildingFootprint[]>;
  halfWidth: number;
  halfDepth: number;
}

function cellKey(cx: number, cz: number): string {
  return `${cx},${cz}`;
}

export function buildSpatialGrid(
  buildings: BuildingFootprint[],
  halfWidth: number,
  halfDepth: number,
  cellSize = 24,
): SpatialGrid {
  const cells = new Map<string, BuildingFootprint[]>();
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    const minCx = Math.floor(b.minX / cellSize);
    const maxCx = Math.floor(b.maxX / cellSize);
    const minCz = Math.floor(b.minZ / cellSize);
    const maxCz = Math.floor(b.maxZ / cellSize);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = cellKey(cx, cz);
        let list = cells.get(key);
        if (!list) {
          list = [];
          cells.set(key, list);
        }
        list.push(b);
      }
    }
  }
  return { cellSize, cells, halfWidth, halfDepth };
}

/** Ray-casting point-in-polygon check (works for concave OSM polygons too). */
export function pointInPolygon(px: number, pz: number, poly: Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const zi = poly[i].z;
    const xj = poly[j].x;
    const zj = poly[j].z;
    const intersect =
      zi > pz !== zj > pz &&
      px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/** Closest point on segment AB to point P. */
export function closestPointOnSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): Vec2 {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 1e-9) return { x: ax, z: az };
  let t = ((px - ax) * abx + (pz - az) * abz) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  return { x: ax + abx * t, z: az + abz * t };
}

/** Collect unique candidate buildings overlapping circle (x, z, radius). */
export function queryNearbyBuildings(
  grid: SpatialGrid,
  x: number,
  z: number,
  radius: number,
): BuildingFootprint[] {
  const minCx = Math.floor((x - radius) / grid.cellSize);
  const maxCx = Math.floor((x + radius) / grid.cellSize);
  const minCz = Math.floor((z - radius) / grid.cellSize);
  const maxCz = Math.floor((z + radius) / grid.cellSize);
  const seen = new Set<string>();
  const result: BuildingFootprint[] = [];
  for (let cx = minCx; cx <= maxCx; cx++) {
    for (let cz = minCz; cz <= maxCz; cz++) {
      const list = grid.cells.get(cellKey(cx, cz));
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        if (!seen.has(b.id)) {
          seen.add(b.id);
          result.push(b);
        }
      }
    }
  }
  return result;
}

export interface CircleCollider {
  x: number;
  z: number;
  r: number;
  /** Optional vertical height above local ground; when player jumps >= height - 0.14 they clear it. */
  height?: number;
}

export interface CircleSpatialGrid {
  cellSize: number;
  cells: Map<string, CircleCollider[]>;
}

/** Oriented rectangular solid object (market stalls, stone walls/zídky, bridge parapets). */
export interface PlatformCollider {
  cx: number;
  cz: number;
  halfW: number;
  halfD: number;
  /** Rotation around Y axis matching Three.js Object3D.rotation.y. */
  yaw: number;
  /** Top elevation relative to local ground height at (cx, cz) (or baseYOffset if provided). */
  topY: number;
  /** When true, landing from above lets the player stand and walk on top of the surface. */
  walkableTop: boolean;
  /** Optional extra base height offset relative to local terrain (e.g. parapet resting on a bridge deck). */
  baseYOffset?: number;
}

export interface PlatformSpatialGrid {
  cellSize: number;
  cells: Map<string, PlatformCollider[]>;
}

export function buildCircleGrid(items: CircleCollider[], cellSize = 18): CircleSpatialGrid {
  const cells = new Map<string, CircleCollider[]>();
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const minCx = Math.floor((item.x - item.r) / cellSize);
    const maxCx = Math.floor((item.x + item.r) / cellSize);
    const minCz = Math.floor((item.z - item.r) / cellSize);
    const maxCz = Math.floor((item.z + item.r) / cellSize);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = cellKey(cx, cz);
        let list = cells.get(key);
        if (!list) {
          list = [];
          cells.set(key, list);
        }
        list.push(item);
      }
    }
  }
  return { cellSize, cells };
}

export function buildPlatformGrid(items: PlatformCollider[], cellSize = 18): PlatformSpatialGrid {
  const cells = new Map<string, PlatformCollider[]>();
  for (let i = 0; i < items.length; i++) {
    const p = items[i];
    const boundR = Math.hypot(p.halfW, p.halfD) + 1;
    const minCx = Math.floor((p.cx - boundR) / cellSize);
    const maxCx = Math.floor((p.cx + boundR) / cellSize);
    const minCz = Math.floor((p.cz - boundR) / cellSize);
    const maxCz = Math.floor((p.cz + boundR) / cellSize);
    for (let cx = minCx; cx <= maxCx; cx++) {
      for (let cz = minCz; cz <= maxCz; cz++) {
        const key = cellKey(cx, cz);
        let list = cells.get(key);
        if (!list) {
          list = [];
          cells.set(key, list);
        }
        list.push(p);
      }
    }
  }
  return { cellSize, cells };
}

function queryNearbyCircles(grid: CircleSpatialGrid, x: number, z: number, radius: number): CircleCollider[] {
  const minCx = Math.floor((x - radius) / grid.cellSize);
  const maxCx = Math.floor((x + radius) / grid.cellSize);
  const minCz = Math.floor((z - radius) / grid.cellSize);
  const maxCz = Math.floor((z + radius) / grid.cellSize);
  const seen = new Set<CircleCollider>();
  const out: CircleCollider[] = [];
  for (let cx = minCx; cx <= maxCx; cx++) {
    for (let cz = minCz; cz <= maxCz; cz++) {
      const list = grid.cells.get(cellKey(cx, cz));
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (!seen.has(item)) {
          seen.add(item);
          out.push(item);
        }
      }
    }
  }
  return out;
}

function queryNearbyPlatforms(grid: PlatformSpatialGrid, x: number, z: number, radius: number): PlatformCollider[] {
  const minCx = Math.floor((x - radius) / grid.cellSize);
  const maxCx = Math.floor((x + radius) / grid.cellSize);
  const minCz = Math.floor((z - radius) / grid.cellSize);
  const maxCz = Math.floor((z + radius) / grid.cellSize);
  const seen = new Set<PlatformCollider>();
  const out: PlatformCollider[] = [];
  for (let cx = minCx; cx <= maxCx; cx++) {
    for (let cz = minCz; cz <= maxCz; cz++) {
      const list = grid.cells.get(cellKey(cx, cz));
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (!seen.has(item)) {
          seen.add(item);
          out.push(item);
        }
      }
    }
  }
  return out;
}

export interface CollisionResult3D extends Vec2 {
  /** Minimum walkable height above terrain groundY underneath the player (0 for ground, topY on stall/wall). */
  supportY: number;
}

/**
 * 3D-aware collision resolver supporting:
 * - Building polygons (impassable vertical walls)
 * - Circle props (trees, lamps, benches, vineyard rows) with optional jump-over `height`
 * - Oriented box platforms (market stalls, stone embankment walls/zídky, bridge parapets)
 *   that push horizontally when below topY and provide walkable `supportY` when jumping on top.
 */
export function resolvePlayerCollisions3D(
  grid: SpatialGrid,
  x: number,
  z: number,
  radius: number,
  playerY: number,
  propGrid?: CircleSpatialGrid,
  platformGrid?: PlatformSpatialGrid,
  southBoundExtra = 0,
): CollisionResult3D {
  let px = x;
  let pz = z;
  let supportY = 0;

  const candidates = queryNearbyBuildings(grid, px, pz, radius + 2.5);
  const nearbyProps = propGrid ? queryNearbyCircles(propGrid, px, pz, radius + 4.5) : [];
  const nearbyPlatforms = platformGrid ? queryNearbyPlatforms(platformGrid, px, pz, radius + 5.0) : [];

  // Two relaxation passes keep corners & dense props silky smooth without jitter or tunneling
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < candidates.length; i++) {
      const b = candidates[i];
      // Fast AABB reject
      if (
        px + radius < b.minX ||
        px - radius > b.maxX ||
        pz + radius < b.minZ ||
        pz - radius > b.maxZ
      ) {
        continue;
      }

      const poly = b.polygon;
      if (poly.length < 3) continue;

      const inside = pointInPolygon(px, pz, poly);

      // Find nearest edge point
      let bestDistSq = Infinity;
      let bestX = px;
      let bestZ = pz;
      for (let j = 0; j < poly.length; j++) {
        const a = poly[j];
        const c = poly[(j + 1) % poly.length];
        const cp = closestPointOnSegment(px, pz, a.x, a.z, c.x, c.z);
        const dx = px - cp.x;
        const dz = pz - cp.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestX = cp.x;
          bestZ = cp.z;
        }
      }

      if (inside) {
        // Push out past the nearest edge
        const dx = bestX - px;
        const dz = bestZ - pz;
        const d = Math.hypot(dx, dz);
        if (d > 1e-5) {
          const nx = dx / d;
          const nz = dz / d;
          px = bestX + nx * (radius + 0.04);
          pz = bestZ + nz * (radius + 0.04);
        } else {
          // Exact center fallback
          px = b.maxX + radius + 0.1;
        }
      } else if (bestDistSq < radius * radius) {
        const d = Math.sqrt(bestDistSq);
        if (d > 1e-5) {
          const overlap = radius - d;
          px += ((px - bestX) / d) * overlap;
          pz += ((pz - bestZ) / d) * overlap;
        } else {
          // Right on edge, push away from building centroid
          const dcx = px - b.centerX;
          const dcz = pz - b.centerZ;
          const dc = Math.hypot(dcx, dcz) || 1;
          px += (dcx / dc) * radius;
          pz += (dcz / dc) * radius;
        }
      }
    }

    // Resolve circle colliders for solid props (skipping low props when player has jumped above them)
    for (let i = 0; i < nearbyProps.length; i++) {
      const c = nearbyProps[i];
      if (c.height !== undefined && playerY >= c.height - 0.14) continue;
      const dx = px - c.x;
      const dz = pz - c.z;
      const minDist = radius + c.r;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq);
        if (dist > 1e-5) {
          const push = minDist - dist;
          px += (dx / dist) * push;
          pz += (dz / dist) * push;
        } else {
          px += minDist;
        }
      }
    }

    // Resolve oriented box platforms (market stalls, stone walls/zídky, bridge parapets)
    for (let i = 0; i < nearbyPlatforms.length; i++) {
      const p = nearbyPlatforms[i];
      // Transform player position into platform's local frame (matching Three.js rotation.y = yaw)
      const cosY = Math.cos(p.yaw);
      const sinY = Math.sin(p.yaw);
      const dx = px - p.cx;
      const dz = pz - p.cz;
      const lx = dx * cosY - dz * sinY;
      const lz = dx * sinY + dz * cosY;

      const clampedX = Math.max(-p.halfW, Math.min(p.halfW, lx));
      const clampedZ = Math.max(-p.halfD, Math.min(p.halfD, lz));
      const diffX = lx - clampedX;
      const diffZ = lz - clampedZ;
      const distSq = diffX * diffX + diffZ * diffZ;

      const overlaps = distSq < radius * radius;
      if (!overlaps) continue;

      const topClearance = p.walkableTop ? 0.5 : 0.14;
      if (playerY >= p.topY - topClearance) {
        // Player is above the platform top: allow standing on walkableTop surfaces
        if (p.walkableTop && distSq < (radius * 0.65) * (radius * 0.65)) {
          if (p.topY > supportY) supportY = p.topY;
        }
        continue;
      }

      // Horizontal push-out from oriented box side
      let pushLX = 0;
      let pushLZ = 0;
      if (distSq > 1e-8) {
        const dist = Math.sqrt(distSq);
        const overlap = radius - dist;
        pushLX = (diffX / dist) * overlap;
        pushLZ = (diffZ / dist) * overlap;
      } else {
        // Center is inside box footprint; push out nearest side
        const toX = p.halfW - Math.abs(lx);
        const toZ = p.halfD - Math.abs(lz);
        if (toX < toZ) {
          pushLX = (lx >= 0 ? 1 : -1) * (toX + radius);
        } else {
          pushLZ = (lz >= 0 ? 1 : -1) * (toZ + radius);
        }
      }

      // Rotate push vector back to world space
      px += pushLX * cosY + pushLZ * sinY;
      pz += -pushLX * sinY + pushLZ * cosY;
    }
  }

  // Clamp softly inside map perimeter (optional south extension lets player walk along Vršovická street)
  const boundX = grid.halfWidth - 6;
  const boundNorthZ = grid.halfDepth - 6;
  const boundSouthZ = grid.halfDepth - 6 + southBoundExtra;
  if (px < -boundX) px = -boundX;
  else if (px > boundX) px = boundX;
  if (pz < -boundNorthZ) pz = -boundNorthZ;
  else if (pz > boundSouthZ) pz = boundSouthZ;

  return { x: px, z: pz, supportY };
}

/**
 * Smoothly resolve circle vs building polygons AND solid prop colliders
 * with wall-sliding push-out and keep the player inside playable Prague map bounds.
 */
export function resolvePlayerCollisions(
  grid: SpatialGrid,
  x: number,
  z: number,
  radius: number,
  propGrid?: CircleSpatialGrid,
  playerY = 0,
  platformGrid?: PlatformSpatialGrid,
): Vec2 {
  const res = resolvePlayerCollisions3D(grid, x, z, radius, playerY, propGrid, platformGrid);
  return { x: res.x, z: res.z };
}

/** Find the closest unobstructed spot to target (x, z) using expanding spiral search. */
export function findSafePoint(
  grid: SpatialGrid,
  targetX: number,
  targetZ: number,
  clearance = 1.8,
  maxSearchRadius = 28,
): Vec2 {
  const isClear = (x: number, z: number): boolean => {
    const candidates = queryNearbyBuildings(grid, x, z, clearance + 1);
    for (let i = 0; i < candidates.length; i++) {
      const b = candidates[i];
      if (
        x + clearance < b.minX ||
        x - clearance > b.maxX ||
        z + clearance < b.minZ ||
        z - clearance > b.maxZ
      ) {
        continue;
      }
      if (pointInPolygon(x, z, b.polygon)) return false;
      for (let j = 0; j < b.polygon.length; j++) {
        const a = b.polygon[j];
        const c = b.polygon[(j + 1) % b.polygon.length];
        const cp = closestPointOnSegment(x, z, a.x, a.z, c.x, c.z);
        if (Math.hypot(x - cp.x, z - cp.z) < clearance) return false;
      }
    }
    return true;
  };

  if (isClear(targetX, targetZ)) {
    return { x: targetX, z: targetZ };
  }

  for (let r = 2; r <= maxSearchRadius; r += 2) {
    const steps = Math.max(8, Math.round(r * 2.2));
    for (let s = 0; s < steps; s++) {
      const angle = (s / steps) * Math.PI * 2;
      const cx = targetX + Math.cos(angle) * r;
      const cz = targetZ + Math.sin(angle) * r;
      if (
        Math.abs(cx) < grid.halfWidth - 10 &&
        Math.abs(cz) < grid.halfDepth - 10 &&
        isClear(cx, cz)
      ) {
        return { x: cx, z: cz };
      }
    }
  }

  return { x: targetX, z: targetZ };
}

export interface NpcSteeringInput {
  x: number;
  z: number;
  targetX: number;
  targetZ: number;
  speed: number;
  dt: number;
  radius: number;
  avoidSide: 1 | -1;
  stuckTimer: number;
  dir: 1 | -1;
}

export interface NpcSteeringResult {
  x: number;
  z: number;
  moveDirX: number;
  moveDirZ: number;
  moved: number;
  avoidSide: 1 | -1;
  stuckTimer: number;
  dir: 1 | -1;
  reversed: boolean;
}

/**
 * Pure obstacle-avoiding movement step for pedestrian NPCs.
 * Steers smoothly around buildings, trees, benches, lamp posts, and walls using tangential sidestepping,
 * and reverses walking direction cleanly if truly dead-ended.
 */
export function stepNpcWithAvoidance(
  grid: SpatialGrid,
  input: NpcSteeringInput,
  propGrid?: CircleSpatialGrid,
  platformGrid?: PlatformSpatialGrid,
  southExtend = 0,
): NpcSteeringResult {
  const { x, z, targetX, targetZ, speed, dt, radius } = input;
  let avoidSide: 1 | -1 = input.avoidSide;
  let stuckTimer = input.stuckTimer;
  let dir: 1 | -1 = input.dir;
  let reversed = false;

  const step = Math.max(0, speed * dt);
  if (step < 1e-6) {
    return {
      x,
      z,
      moveDirX: 0,
      moveDirZ: 0,
      moved: 0,
      avoidSide,
      stuckTimer,
      dir,
      reversed: false,
    };
  }

  let toX = targetX - x;
  let toZ = targetZ - z;
  const distToTarget = Math.hypot(toX, toZ);
  if (distToTarget < 1e-4) {
    return {
      x,
      z,
      moveDirX: 0,
      moveDirZ: 0,
      moved: 0,
      avoidSide,
      stuckTimer,
      dir,
      reversed: false,
    };
  }
  toX /= distToTarget;
  toZ /= distToTarget;

  // Attempt direct step toward road target
  const directRes = resolvePlayerCollisions3D(
    grid,
    x + toX * step,
    z + toZ * step,
    radius,
    0,
    propGrid,
    platformGrid,
    southExtend,
  );
  let bestX = directRes.x;
  let bestZ = directRes.z;
  let bestMoved = Math.hypot(bestX - x, bestZ - z);

  // If obstructed, try steering tangentially around the obstacle in avoidSide, then opposite side
  if (bestMoved < step * 0.58) {
    for (const side of [avoidSide, -avoidSide] as Array<1 | -1>) {
      const px = -toZ * side;
      const pz = toX * side;
      // Blend slight forward momentum with strong lateral detour so NPCs slide smoothly around corners
      const sx = toX * 0.32 + px * 0.94;
      const sz = toZ * 0.32 + pz * 0.94;
      const sl = Math.hypot(sx, sz) || 1;
      const res = resolvePlayerCollisions3D(
        grid,
        x + (sx / sl) * step,
        z + (sz / sl) * step,
        radius,
        0,
        propGrid,
        platformGrid,
        southExtend,
      );
      const mv = Math.hypot(res.x - x, res.z - z);
      if (mv > bestMoved + 0.004) {
        bestX = res.x;
        bestZ = res.z;
        bestMoved = mv;
        avoidSide = side;
      }
      if (bestMoved >= step * 0.72) break;
    }
  }

  // If still nearly blocked after trying both sides, accumulate stuckTimer and reverse cleanly
  if (bestMoved < step * 0.25) {
    stuckTimer += dt;
    if (stuckTimer > 0.45) {
      dir = (dir === 1 ? -1 : 1) as 1 | -1;
      avoidSide = (avoidSide === 1 ? -1 : 1) as 1 | -1;
      stuckTimer = 0;
      reversed = true;
    }
  } else {
    stuckTimer = Math.max(0, stuckTimer - dt * 1.6);
  }

  const mvX = bestX - x;
  const mvZ = bestZ - z;
  const mvLen = Math.hypot(mvX, mvZ);
  return {
    x: bestX,
    z: bestZ,
    moveDirX: mvLen > 1e-5 ? mvX / mvLen : toX,
    moveDirZ: mvLen > 1e-5 ? mvZ / mvLen : toZ,
    moved: bestMoved,
    avoidSide,
    stuckTimer,
    dir,
    reversed,
  };
}

