import { latLonToWorld, MAP_BOUNDS, worldToLatLon } from './geo';
import { TERRARIUM_GRID_Z14, TERRARIUM_MAX_M, TERRARIUM_MIN_M } from './terrariumData';

/**
 * Real 3D elevation model for Praha 2 (Havlíčkovy sady / Grébovka) & Vršovice
 * sourced from AWS Terrain Tiles (Terrarium, zoom 14, public CORS endpoint):
 *   https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png
 * Decoded via: height = (R * 256 + G + B / 256) - 32768 (meters above sea level).
 *
 * Baseline (`minElevM`) is subtracted so the lowest point in the map box sits at Y = 0.
 * Vertical scale matches `MAP_SCALE = 0.42` (1:1 true real-world Prague hill proportions):
 * - NW Vinohrady ridge (Ruská / Francouzská): ~267 m (~28.4 world units)
 * - Gröbeho vila terrace: ~234 m (~14.6 world units)
 * - Tree plaza / Pavilon Grébovka: ~230 m (~13.0 world units)
 * - Viniční altán: ~228 m (~11.9 world units)
 * - Vršovické náměstí: ~225 m (~10.6 world units)
 * - SW Botič valley (Vršovická / HASA): ~199.5 m (Y = 0.0 world units)
 */
export const TERRARIUM_ZOOM = 14;
export const TERRARIUM_TILE_X = 8849;
export const TERRARIUM_TILE_Y = 5551;
export const TERRARIUM_TILE_URL =
  `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${TERRARIUM_ZOOM}/${TERRARIUM_TILE_X}/${TERRARIUM_TILE_Y}.png`;

export const TERRAIN_VERTICAL_SCALE = 0.42; // Exact 1:1 ratio with horizontal MAP_SCALE

let activeGrid: number[][] = TERRARIUM_GRID_Z14;
let baselineElevM = TERRARIUM_MIN_M;
let maxElevM = TERRARIUM_MAX_M;
let terrariumSource: 'terrarium-snapshot' | 'terrarium-live' = 'terrarium-snapshot';

/** Decode an RGB pixel from an AWS Terrarium PNG tile into meters above sea level. */
export function decodeTerrariumElevation(r: number, g: number, b: number): number {
  return r * 256 + g + b / 256 - 32768;
}

export function getBaselineElevationM(): number {
  return baselineElevM;
}

export function getTerrainMaxHeight(): number {
  return (maxElevM - baselineElevM) * TERRAIN_VERTICAL_SCALE;
}

export function getTerrariumSource(): 'terrarium-snapshot' | 'terrarium-live' {
  return terrariumSource;
}

/**
 * Real-world elevation in meters above sea level (m n. m.) at GPS lat/lon,
 * bilinearly interpolated from the active AWS Terrarium heightmap grid.
 */
export function getElevationMetersLatLon(lat: number, lon: number): number {
  const rows = activeGrid.length;
  const cols = activeGrid[0].length;
  const ty = Math.max(0, Math.min(1, (lat - MAP_BOUNDS.latMin) / (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin))) * (rows - 1);
  const tx = Math.max(0, Math.min(1, (lon - MAP_BOUNDS.lonMin) / (MAP_BOUNDS.lonMax - MAP_BOUNDS.lonMin))) * (cols - 1);
  const r0 = Math.floor(ty);
  const r1 = Math.min(rows - 1, r0 + 1);
  const c0 = Math.floor(tx);
  const c1 = Math.min(cols - 1, c0 + 1);
  const fy = ty - r0;
  const fx = tx - c0;

  const v00 = activeGrid[r0][c0];
  const v10 = activeGrid[r0][c1];
  const v01 = activeGrid[r1][c0];
  const v11 = activeGrid[r1][c1];
  return (v00 * (1 - fx) + v10 * fx) * (1 - fy) + (v01 * (1 - fx) + v11 * fx) * fy;
}

/** Real-world elevation in meters above sea level (m n. m.) at scene coordinates (x, z). */
export function getElevationMeters(x: number, z: number): number {
  const { lat, lon } = worldToLatLon(x, z);
  return getElevationMetersLatLon(lat, lon);
}

// Smooth flat plateau under the Grébovka park ice rink (50.0694143, 14.4456857)
const GREBOVKA_RINK_CENTER = latLonToWorld(50.0694143, 14.4456857);
const GREBOVKA_RINK_RX = 8.8;
const GREBOVKA_RINK_RZ = 5.8;
const GREBOVKA_RINK_CORNER_R = 2.6;
const GREBOVKA_RINK_ROT_Y = 0.22;
const GREBOVKA_RINK_FLAT_PAD = 4.6;
const GREBOVKA_RINK_BLEND_WIDTH = 13.0;

let cachedGrebovkaRinkY: number | null = null;

function rawTerrainHeight(x: number, z: number): number {
  const elevM = getElevationMeters(x, z);
  return Math.max(0, (elevM - baselineElevM) * TERRAIN_VERTICAL_SCALE);
}

function getGrebovkaRinkTargetY(): number {
  if (cachedGrebovkaRinkY === null) {
    cachedGrebovkaRinkY = rawTerrainHeight(GREBOVKA_RINK_CENTER.x, GREBOVKA_RINK_CENTER.z);
  }
  return cachedGrebovkaRinkY;
}

/**
 * Playable Three.js world Y ground height at scene coordinates (x, z).
 * Minimum height in the Praha 2 / Vršovice bbox is normalized to Y = 0.
 * Smoothly levels a flat plateau under the Grébovka ice rink so it never floats on the hillside.
 */
export function getTerrainHeight(x: number, z: number): number {
  const rawY = rawTerrainHeight(x, z);
  const dx = x - GREBOVKA_RINK_CENTER.x;
  const dz = z - GREBOVKA_RINK_CENTER.z;
  // Fast bounding check avoids trig for distant queries
  if (Math.abs(dx) > 32 || Math.abs(dz) > 32) return rawY;

  const cosY = Math.cos(GREBOVKA_RINK_ROT_Y);
  const sinY = Math.sin(GREBOVKA_RINK_ROT_Y);
  const lx = dx * cosY - dz * sinY;
  const lz = dx * sinY + dz * cosY;
  const rx = GREBOVKA_RINK_RX + GREBOVKA_RINK_FLAT_PAD;
  const rz = GREBOVKA_RINK_RZ + GREBOVKA_RINK_FLAT_PAD;
  const r = Math.min(GREBOVKA_RINK_CORNER_R + GREBOVKA_RINK_FLAT_PAD * 0.5, rx, rz);
  const qx = Math.max(Math.abs(lx) - (rx - r), 0);
  const qz = Math.max(Math.abs(lz) - (rz - r), 0);
  const dist = Math.hypot(qx, qz) - r;

  if (dist <= 0) return getGrebovkaRinkTargetY();
  if (dist >= GREBOVKA_RINK_BLEND_WIDTH) return rawY;

  const t = dist / GREBOVKA_RINK_BLEND_WIDTH;
  const smooth = t * t * (3 - 2 * t);
  const targetY = getGrebovkaRinkTargetY();
  return targetY + (rawY - targetY) * smooth;
}

/** Alias kept for compatibility with existing modules & tests. */
export function getGroundHeight(x: number, z: number): number {
  return getTerrainHeight(x, z);
}

/** Compute approximate unit terrain normal via central finite differences. */
export function getGroundNormal(x: number, z: number): { nx: number; ny: number; nz: number } {
  const eps = 1.5;
  const hL = getTerrainHeight(x - eps, z);
  const hR = getTerrainHeight(x + eps, z);
  const hD = getTerrainHeight(x, z - eps);
  const hU = getTerrainHeight(x, z + eps);
  const nx = hL - hR;
  const ny = 2 * eps;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return { nx: nx / len, ny: ny / len, nz: nz / len };
}

function lonToTilePx(lon: number, tileX: number, z: number): number {
  return ((lon + 180) / 360 * (1 << z) - tileX) * 256;
}

function latToTilePx(lat: number, tileY: number, z: number): number {
  const rad = (lat * Math.PI) / 180;
  const ty = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * (1 << z);
  return (ty - tileY) * 256;
}

/**
 * Fetch and decode the live AWS Terrain Tiles (Terrarium z=14) PNG tile in the browser.
 * Updates the active heightmap & baseline (lowest point = Y 0) on success; gracefully
 * keeps the exact bundled Terrarium z=14 snapshot if offline or blocked.
 */
export async function loadTerrariumHeightmap(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof Image === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timeout = window.setTimeout(() => {
      img.onload = null;
      img.onerror = null;
      resolve(false);
    }, 6500);

    img.onload = () => {
      window.clearTimeout(timeout);
      try {
        const w = img.naturalWidth || 256;
        const h = img.naturalHeight || 256;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(false);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const rgba = ctx.getImageData(0, 0, w, h).data;

        const sampleElev = (px: number, py: number): number => {
          const fx = Math.max(0, Math.min(w - 1.001, px));
          const fy = Math.max(0, Math.min(h - 1.001, py));
          const x0 = Math.floor(fx);
          const y0 = Math.floor(fy);
          const dx = fx - x0;
          const dy = fy - y0;
          const read = (ix: number, iy: number): number => {
            const idx = (iy * w + ix) * 4;
            return decodeTerrariumElevation(rgba[idx], rgba[idx + 1], rgba[idx + 2]);
          };
          const v00 = read(x0, y0);
          const v10 = read(x0 + 1, y0);
          const v01 = read(x0, y0 + 1);
          const v11 = read(x0 + 1, y0 + 1);
          return (v00 * (1 - dx) + v10 * dx) * (1 - dy) + (v01 * (1 - dx) + v11 * dx) * dy;
        };

        const rows = 36;
        const cols = 48;
        const grid: number[][] = [];
        let minE = Infinity;
        let maxE = -Infinity;

        for (let ry = 0; ry < rows; ry++) {
          const lat = MAP_BOUNDS.latMin + (ry / (rows - 1)) * (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin);
          const py = latToTilePx(lat, TERRARIUM_TILE_Y, TERRARIUM_ZOOM);
          const row: number[] = [];
          for (let cx = 0; cx < cols; cx++) {
            const lon = MAP_BOUNDS.lonMin + (cx / (cols - 1)) * (MAP_BOUNDS.lonMax - MAP_BOUNDS.lonMin);
            const px = lonToTilePx(lon, TERRARIUM_TILE_X, TERRARIUM_ZOOM);
            const elev = sampleElev(px, py);
            if (!Number.isFinite(elev) || elev < 100 || elev > 500) {
              resolve(false);
              return;
            }
            if (elev < minE) minE = elev;
            if (elev > maxE) maxE = elev;
            row.push(elev);
          }
          grid.push(row);
        }

        activeGrid = grid;
        baselineElevM = minE;
        maxElevM = maxE;
        cachedGrebovkaRinkY = null;
        terrariumSource = 'terrarium-live';
        resolve(true);
      } catch {
        resolve(false);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timeout);
      resolve(false);
    };

    img.src = TERRARIUM_TILE_URL;
  });
}
