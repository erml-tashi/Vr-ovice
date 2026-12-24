import type { RoadPath, Vec2 } from './types';

export const SPRINT_ACTIVE_SECONDS = 5.0;
export const SPRINT_COOLDOWN_SECONDS = 30.0;
export const COOKIE_RESPAWN_SECONDS = 30.0;
export const COOKIE_COOLDOWN_REDUCTION_SECONDS = 10.0;
export const COOKIE_AUTO_SPRINT_SECONDS = 2.0;
export const CAMERA_RECENTER_DELAY_SECONDS = 2.0;

/** Extra playable south extension beyond halfDepth so the player can walk along Vršovická street. */
export const VRSOVICKA_SOUTH_EXTEND = 10.0;

export type SprintPhase = 'ready' | 'active' | 'cooldown';

export interface SprintState {
  remainingActive: number;
  cooldownRemaining: number;
  autoBoostRemaining: number;
  isSprinting: boolean;
}

export function createSprintState(): SprintState {
  return {
    remainingActive: 0,
    cooldownRemaining: 0,
    autoBoostRemaining: 0,
    isSprinting: false,
  };
}

/** Attempt to start a manual 5-second sprint burst (Shift key or mobile button). */
export function tryActivateSprint(state: SprintState): boolean {
  if (state.cooldownRemaining > 0 || state.remainingActive > 0) return false;
  state.remainingActive = SPRINT_ACTIVE_SECONDS;
  state.isSprinting = true;
  return true;
}

/**
 * Advance sprint timers by `dt` seconds.
 * When `holdRequested` is true (e.g. desktop Shift held) and sprint is ready, it activates automatically.
 * Manual 5s sprint transitions into a 30s cooldown when depleted.
 */
export function stepSprint(state: SprintState, dt: number, holdRequested: boolean): void {
  if (holdRequested && state.cooldownRemaining <= 0 && state.remainingActive <= 0) {
    state.remainingActive = SPRINT_ACTIVE_SECONDS;
  }

  if (state.remainingActive > 0) {
    state.remainingActive -= dt;
    if (state.remainingActive <= 0) {
      state.remainingActive = 0;
      state.cooldownRemaining = SPRINT_COOLDOWN_SECONDS;
    }
  } else if (state.cooldownRemaining > 0) {
    state.cooldownRemaining = Math.max(0, state.cooldownRemaining - dt);
  }

  if (state.autoBoostRemaining > 0) {
    state.autoBoostRemaining = Math.max(0, state.autoBoostRemaining - dt);
  }

  state.isSprinting = state.remainingActive > 0 || state.autoBoostRemaining > 0;
}

/** Collecting floating Christmas cookie (*cukroví*): -10s sprint cooldown and +2s immediate auto-sprint. */
export function applyCookieBoost(state: SprintState): void {
  state.cooldownRemaining = Math.max(0, state.cooldownRemaining - COOKIE_COOLDOWN_REDUCTION_SECONDS);
  state.autoBoostRemaining = Math.max(state.autoBoostRemaining, COOKIE_AUTO_SPRINT_SECONDS);
  state.isSprinting = true;
}

export function getSprintHudInfo(state: SprintState): {
  phase: SprintPhase;
  chargeRatio: number;
  activeSec: number;
  cooldownSec: number;
} {
  if (state.remainingActive > 0) {
    return {
      phase: 'active',
      chargeRatio: Math.max(0, Math.min(1, state.remainingActive / SPRINT_ACTIVE_SECONDS)),
      activeSec: Math.ceil(state.remainingActive),
      cooldownSec: 0,
    };
  }
  if (state.cooldownRemaining > 0) {
    return {
      phase: 'cooldown',
      chargeRatio: Math.max(0, Math.min(1, 1 - state.cooldownRemaining / SPRINT_COOLDOWN_SECONDS)),
      activeSec: state.autoBoostRemaining > 0 ? Math.ceil(state.autoBoostRemaining) : 0,
      cooldownSec: Math.ceil(state.cooldownRemaining),
    };
  }
  return {
    phase: 'ready',
    chargeRatio: 1,
    activeSec: state.autoBoostRemaining > 0 ? Math.ceil(state.autoBoostRemaining) : 0,
    cooldownSec: 0,
  };
}

/** Wrap angle difference strictly to [-π, π]. */
export function wrapAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Pure over-the-back auto-follow camera controller.
 * - While manually orbiting (`isDragging`), camera stays under user control.
 * - Once released, after `CAMERA_RECENTER_DELAY_SECONDS` (2.0 s), camera smoothly turns back
 *   behind `playerYaw` (`desiredCamYaw = playerYaw + π`).
 * - When walking forwards/sideways without having manually grabbed the camera recently, gently
 *   tracks behind the player's back so movement direction stays natural.
 */
export function stepCameraAutoFollow(
  camYaw: number,
  playerYaw: number,
  dt: number,
  isDragging: boolean,
  timeSinceManualOrbit: number,
  isMovingForwardish: boolean,
): number {
  if (isDragging) return camYaw;
  if (timeSinceManualOrbit < CAMERA_RECENTER_DELAY_SECONDS) return camYaw;

  const desiredCamYaw = playerYaw + Math.PI;
  const diff = wrapAngleDiff(desiredCamYaw, camYaw);
  const rate = isMovingForwardish ? 0.85 : 0.52;
  return camYaw + diff * (1 - Math.exp(-rate * dt));
}

export interface CookiePoint {
  x: number;
  z: number;
  kind: 'linecke' | 'star';
  respawnTimer: number;
}

/** Deterministically scatter collectible floating Christmas cookies (*cukroví*) along real OSM streets & paths. */
export function generateCookieSpots(roads: RoadPath[], minSpacing = 26, maxCount = 26): CookiePoint[] {
  const spots: CookiePoint[] = [];
  for (let ri = 0; ri < roads.length && spots.length < maxCount; ri++) {
    const r = roads[ri];
    if (r.points.length < 2) continue;
    const mid = r.points[Math.floor(r.points.length / 2)];
    if (spots.some((s) => Math.hypot(s.x - mid.x, s.z - mid.z) < minSpacing)) continue;
    spots.push({
      x: mid.x,
      z: mid.z,
      kind: spots.length % 2 === 0 ? 'linecke' : 'star',
      respawnTimer: 0,
    });
  }
  return spots;
}

/** Tick cookie respawn timers and return indices that just reappeared. */
export function stepCookieRespawns(cookies: CookiePoint[], dt: number): number[] {
  const respawned: number[] = [];
  for (let i = 0; i < cookies.length; i++) {
    const c = cookies[i];
    if (c.respawnTimer > 0) {
      c.respawnTimer -= dt;
      if (c.respawnTimer <= 0) {
        c.respawnTimer = 0;
        respawned.push(i);
      }
    }
  }
  return respawned;
}

export function tryCollectCookie(
  cookies: CookiePoint[],
  playerX: number,
  playerY: number,
  playerZ: number,
  pickupRadius = 1.9,
): number {
  if (playerY > 2.4) return -1;
  for (let i = 0; i < cookies.length; i++) {
    const c = cookies[i];
    if (c.respawnTimer > 0) continue;
    if (Math.hypot(playerX - c.x, playerZ - c.z) <= pickupRadius) {
      c.respawnTimer = COOKIE_RESPAWN_SECONDS;
      return i;
    }
  }
  return -1;
}

export function computeSouthPlayableBound(halfDepth: number): number {
  return halfDepth + VRSOVICKA_SOUTH_EXTEND;
}

export const BATCH5_LANDMARK_COORDS: Record<'station' | 'southParkTrees', Vec2> = {
  // Placeholder overwritten via latLonToWorld in landmarks.ts to avoid circular deps
  station: { x: -49.26, z: 198.84 },
  southParkTrees: { x: -50.95, z: 164.53 },
};
