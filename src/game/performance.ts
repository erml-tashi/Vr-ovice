export type PerfPhase = 'title' | 'playing' | 'paused' | 'gameover';

export interface PerformanceProfile {
  pixelRatio: number;
  targetFps: number;
  minFrameMs: number;
  shadowMapSize: number;
  shadowCellSizeMeters: number;
  shadowsEnabled: boolean;
  snowCount: number;
  maxAnisotropy: number;
  antialias: boolean;
  cameraFar: number;
  fogDensity: number;
  chunkCullRadius: number;
  useEnvironmentMap: boolean;
  maxDynamicLanternLights: number;
  lowMemoryMode: boolean;
}

/** Strict upper cap on desktop rendering DPR; mobile & Safe Mode cap strictly at 1.0. */
export const MAX_RENDER_PIXEL_RATIO = 1.25;
export const MAX_MOBILE_PIXEL_RATIO = 1.0;

/** Computes hardware-aware rendering limits and hard memory budgets while preserving visual quality. */
export function getPerformanceProfile(opts: {
  isMobile: boolean;
  isSoftwareGl: boolean;
  devicePixelRatio: number;
  phase: PerfPhase;
  lowMemoryMode?: boolean;
}): PerformanceProfile {
  const { isMobile, isSoftwareGl, devicePixelRatio, phase, lowMemoryMode = false } = opts;
  const rawDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const dprCap = isSoftwareGl || isMobile || lowMemoryMode ? MAX_MOBILE_PIXEL_RATIO : MAX_RENDER_PIXEL_RATIO;
  const pixelRatio = Math.min(rawDpr, dprCap);

  const isIdleOverlay = phase === 'title' || phase === 'paused';
  const targetFps = isSoftwareGl
    ? 12
    : isMobile || lowMemoryMode
      ? isIdleOverlay
        ? 15
        : 30
      : isIdleOverlay
        ? 20
        : 60;

  // Small 1.5 ms tolerance avoids vsync misses that would halve 60Hz→30Hz or 30Hz→20Hz
  const minFrameMs = Math.max(8, 1000 / targetFps - 1.5);
  const shadowsEnabled = !isSoftwareGl && !lowMemoryMode;

  return {
    pixelRatio,
    targetFps,
    minFrameMs,
    shadowMapSize: isMobile ? 512 : 1024,
    shadowCellSizeMeters: isMobile ? 40 : 32,
    shadowsEnabled,
    snowCount: lowMemoryMode ? 240 : isSoftwareGl ? 400 : isMobile ? 480 : 900,
    maxAnisotropy: lowMemoryMode || isSoftwareGl ? 1 : isMobile ? 2 : 4,
    antialias: !isSoftwareGl && !isMobile && !lowMemoryMode,
    cameraFar: lowMemoryMode ? 195 : isMobile ? 265 : 435,
    fogDensity: lowMemoryMode ? 0.0115 : isMobile ? 0.0082 : 0.0049,
    chunkCullRadius: lowMemoryMode ? 125 : isMobile ? 185 : 360,
    useEnvironmentMap: !lowMemoryMode && !isSoftwareGl,
    maxDynamicLanternLights: lowMemoryMode ? 0 : isMobile ? 1 : 2,
    lowMemoryMode,
  };
}

/** Returns true when a static landmark chunk lies beyond the active render radius around the player. */
export function shouldCullChunk(
  cx: number,
  cz: number,
  chunkRadius: number,
  playerX: number,
  playerZ: number,
  cullRadius: number,
): boolean {
  const dx = cx - playerX;
  const dz = cz - playerZ;
  const maxDist = Math.max(0, cullRadius) + Math.max(0, chunkRadius);
  return dx * dx + dz * dz > maxDist * maxDist;
}

/** Returns true when enough elapsed ms have passed to render the next capped frame. */
export function shouldStepFrame(lastRenderMs: number, nowMs: number, targetFps: number): boolean {
  if (lastRenderMs <= 0) return true;
  if (nowMs < lastRenderMs) return true;
  const minFrameMs = Math.max(8, 1000 / Math.max(1, targetFps) - 1.5);
  return nowMs - lastRenderMs >= minFrameMs;
}

/** Snaps a world position to a coarse shadow-map grid cell so static shadows avoid per-frame rebakes. */
export function snapShadowCenter(
  x: number,
  z: number,
  cellSize: number,
): { cx: number; cz: number; key: string } {
  const safeCell = Math.max(1, cellSize);
  const gx = Math.round(x / safeCell);
  const gz = Math.round(z / safeCell);
  return {
    cx: gx * safeCell,
    cz: gz * safeCell,
    key: `${gx}:${gz}`,
  };
}

/** Returns true only when the shadow camera must rebake for a new cell. */
export function shouldBakeShadowMap(
  lastKey: string | null,
  x: number,
  z: number,
  cellSize: number,
): boolean {
  if (!lastKey) return true;
  return snapShadowCenter(x, z, cellSize).key !== lastKey;
}
