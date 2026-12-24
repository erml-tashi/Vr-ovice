import { pointInPolygon } from './collision';
import {
  ensureClosedRingRemoved,
  latLonToWorld,
  MAP_BOUNDS,
  MAP_HALF_DEPTH,
  MAP_HALF_WIDTH,
  polygonBounds,
  polygonCentroid,
  polygonSignedArea,
} from './geo';
import { OSM_BUILDING_PARTS } from './osmBuildingParts';
import { OSM_BENCHES, OSM_BUILDING_TAGS, OSM_LAMPS } from './osmEnrichment';
import { OSM_VRSOVICE } from './osmVrsoviceData';
import type { BuildingFootprint, ParkArea, PragueMapData, RoadPath, TreePoint, Vec2 } from './types';

function hashNum(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const OSM_NAMED_COLORS: Record<string, number> = {
  white: 0xe6e8ec,
  ivory: 0xe8e2d2,
  cream: 0xe5dac2,
  beige: 0xd6c7ad,
  bisque: 0xdcd0bc,
  sand: 0xd4c29e,
  ochre: 0xc99c63,
  yellow: 0xd9bf77,
  lightyellow: 0xe6d9a0,
  gold: 0xcfa958,
  orange: 0xc98b5a,
  terracotta: 0xa65a46,
  tomato: 0xa65442,
  red: 0x994a3d,
  darkred: 0x7a3a30,
  brown: 0x7c5840,
  saddlebrown: 0x70492d,
  peru: 0xb68658,
  tan: 0xc8b291,
  pink: 0xd4b0b4,
  lightpink: 0xdcc0c2,
  green: 0x6f8c7a,
  lightgreen: 0xb2cbb6,
  darkgreen: 0x456358,
  sage: 0x8ea198,
  blue: 0x7f95ad,
  lightblue: 0xb3c4d4,
  steelblue: 0x6b829c,
  slate: 0x525e6e,
  slategray: 0x556272,
  slategrey: 0x556272,
  gray: 0x8c929c,
  grey: 0x8c929c,
  lightgray: 0xbec3ca,
  lightgrey: 0xbec3ca,
  darkgray: 0x5c626d,
  darkgrey: 0x5c626d,
  dimgray: 0x4f5560,
  dimgrey: 0x4f5560,
  charcoal: 0x3b424e,
  black: 0x2c323c,
  copper: 0x487a70,
};

/** Parse an OSM `building:colour` or `roof:colour` tag into a soft twilight-friendly RGB hex integer. */
export function parseOsmColor(raw: string | undefined): number | null {
  if (!raw) return null;
  const s = raw.trim().toLowerCase().replace(/\s+/g, '');
  if (!s) return null;
  if (s.startsWith('#')) {
    if (s.length === 4) {
      const r = parseInt(s[1] + s[1], 16);
      const g = parseInt(s[2] + s[2], 16);
      const b = parseInt(s[3] + s[3], 16);
      if ([r, g, b].every((n) => Number.isFinite(n))) return (r << 16) | (g << 8) | b;
    } else if (s.length === 7) {
      const v = parseInt(s.slice(1), 16);
      if (Number.isFinite(v)) return v;
    }
    return null;
  }
  return OSM_NAMED_COLORS[s] ?? null;
}

/** Blend an RGB color gently toward neutral daylight white/stone so extreme OSM hex tags look cohesive in Prague twilight. */
function softenColor(hex: number, factor = 0.28, target = 0xcfd4de): number {
  const r = (hex >> 16) & 0xff;
  const g = (hex >> 8) & 0xff;
  const b = hex & 0xff;
  const tr = (target >> 16) & 0xff;
  const tg = (target >> 8) & 0xff;
  const tb = target & 0xff;
  const nr = Math.round(r * (1 - factor) + tr * factor);
  const ng = Math.round(g * (1 - factor) + tg * factor);
  const nb = Math.round(b * (1 - factor) + tb * factor);
  return (nr << 16) | (ng << 8) | nb;
}

// Cohesive, realistic Prague building palettes (no random loud pastel mosaic!)
const HISTORIC_WALL_TINTS = [
  0xefe4cf, // warm cream
  0xe7d6b5, // light ochre
  0xded1b8, // muted sandstone
];
const MODERN_WALL_TINTS = [
  0xd0d4da, // light concrete gray
  0xc6cbd2, // cool modernist gray
  0xd6d9de, // pale warm gray
];

// Uniform realistic Prague default roofs when OSM `roof:colour` is absent
const DEFAULT_PITCHED_ROOF = 0x8e4838; // muted brick red / terracotta
const DEFAULT_FLAT_ROOF = 0x4b515a;    // dark gray
const PRAGUE_ROOF_COPPER = 0x47776c;

/** Pick a cohesive muted Prague wall shade based on height, building type, and district location. */
function pickCohesiveWallColor(
  isModernOrTall: boolean,
  centerX: number,
  centerZ: number,
  seed: number,
): number {
  if (isModernOrTall) {
    return MODERN_WALL_TINTS[Math.abs(seed) % MODERN_WALL_TINTS.length];
  }
  // Upper Vinohrady / Grébovka ridge (north, z < 0): slightly warmer ochre & cream
  if (centerZ < -20) {
    return hashNum(seed * 1.7 + centerX * 0.01) > 0.45 ? HISTORIC_WALL_TINTS[1] : HISTORIC_WALL_TINTS[0];
  }
  // Vršovice historic blocks: cohesive cream & muted sandstone
  return hashNum(seed * 2.1 + centerZ * 0.01) > 0.5 ? HISTORIC_WALL_TINTS[0] : HISTORIC_WALL_TINTS[2];
}

function toBuilding(
  id: string,
  polygon: Vec2[],
  height: number,
  kind: BuildingFootprint['kind'],
  roofStyle: BuildingFootprint['roofStyle'],
  paletteIndex: number,
  name?: string,
  extras?: Pick<
    BuildingFootprint,
    'buildingType' | 'wallColor' | 'roofColor' | 'isHistoricOrWorship' | 'minHeight' | 'isPart' | 'skipRender'
  >,
): BuildingFootprint {
  const clean = ensureClosedRingRemoved(polygon);
  const b = polygonBounds(clean);
  const c = polygonCentroid(clean);
  return {
    id,
    name,
    buildingType: extras?.buildingType,
    polygon: clean,
    height,
    minHeight: extras?.minHeight,
    roofStyle,
    kind,
    paletteIndex,
    wallColor: extras?.wallColor,
    roofColor: extras?.roofColor,
    isHistoricOrWorship: extras?.isHistoricOrWorship,
    isPart: extras?.isPart,
    skipRender: extras?.skipRender,
    minX: b.minX,
    maxX: b.maxX,
    minZ: b.minZ,
    maxZ: b.maxZ,
    centerX: c.x,
    centerZ: c.z,
  };
}

/** Real verified OpenStreetMap coordinates inside the requested Praha 2 (Grébovka) & Vršovice box. */
function getRealLandmarks() {
  return {
    // Open upper promenade inside Havlíčkovy sady (48.5 m clear of buildings, overlooking vineyard)
    treeCenter: latLonToWorld(50.06970, 14.44690),
    vila: latLonToWorld(50.069238, 14.444938),       // Gröbeho vila (OSM way 28254108)
    altan: latLonToWorld(50.068630, 14.444319),      // Viniční altán (OSM node 310288825)
    pavilon: latLonToWorld(50.069793, 14.445713),    // Pavilon Grébovka (OSM node 1248555565)
    krymska: latLonToWorld(50.071155, 14.450310),    // Krymská (OSM way 4340785)
    vrsovice: latLonToWorld(50.069504, 14.452150),   // Vršovické náměstí (OSM way 128493068)
    heroldovy: latLonToWorld(50.070300, 14.453542),  // Heroldovy sady (OSM way 32608904)
    rangherka: latLonToWorld(50.069863, 14.452420),  // Rangherka / Vršovický zámeček (OSM way 32609520)
    mikulas: latLonToWorld(50.069344, 14.451960),    // Kostel sv. Mikuláše (OSM way 33755862)
    husuv: latLonToWorld(50.068800, 14.454014),      // Husův sbor (OSM way 49730211)
  };
}

function getRealStreetLabels(): { label: string; x: number; z: number }[] {
  const entries: [string, number, number][] = [
    ['Ruská', 50.07200, 14.45180],
    ['Krymská', 50.07130, 14.44915],
    ['Kodaňská', 50.07120, 14.45420],
    ['Moskevská', 50.06895, 14.45435],
    ['Vršovická', 50.06635, 14.45260],
    ['Rybalkova', 50.07160, 14.44435],
    ['Petrohradská', 50.06695, 14.44880],
  ];
  return entries.map(([label, lat, lon]) => {
    const p = latLonToWorld(lat, lon);
    return { label, x: p.x, z: p.z };
  });
}

function pickDefaultRoof(kind: BuildingFootprint['kind'], seed: number): BuildingFootprint['roofStyle'] {
  if (kind === 'villa') return 'hipped';
  if (kind === 'pavilion') return 'gabled';
  if (kind === 'landmark') return 'hipped';
  const r = hashNum(seed * 3.7);
  if (r < 0.44) return 'mansard';
  if (r < 0.78) return 'hipped';
  return 'gabled';
}

function roofFromCode(code: number, kind: BuildingFootprint['kind'], id: number): BuildingFootprint['roofStyle'] {
  if (code === 1) return 'mansard';
  if (code === 2) return 'hipped';
  if (code === 3) return 'gabled';
  if (code === 4) return 'cupola';
  if (code === 5) return 'flat';
  return pickDefaultRoof(kind, id);
}

/** Clip parallel trellis rows strictly inside the real OSM Grébovka vineyard polygon. */
function buildClippedVineyardRows(vineyardPolys: Vec2[][]): Vec2[][] {
  const rows: Vec2[][] = [];
  for (const poly of vineyardPolys) {
    if (poly.length < 3) continue;
    const vb = polygonBounds(poly);
    const numRows = 8;
    const samples = 28;
    for (let r = 0; r < numRows; r++) {
      const z = vb.minZ + ((r + 0.5) / numRows) * (vb.maxZ - vb.minZ);
      let segStart: Vec2 | null = null;
      for (let s = 0; s <= samples; s++) {
        const x = vb.minX + (s / samples) * (vb.maxX - vb.minX);
        const inside = pointInPolygon(x, z, poly);
        if (inside && !segStart) {
          segStart = { x, z };
        } else if ((!inside || s === samples) && segStart) {
          const endX = inside ? x : vb.minX + ((s - 1) / samples) * (vb.maxX - vb.minX);
          if (Math.abs(endX - segStart.x) > 5) {
            rows.push([segStart, { x: endX, z }]);
          }
          segStart = null;
        }
      }
    }
  }
  return rows;
}

/**
 * Populate real mapped trees:
 * 1) All 62 real OSM `natural=tree` nodes
 * 2) All 14 real OSM `natural=tree_row` alleys (interpolated cleanly)
 * 3) Natural winter trees distributed strictly inside the real OSM `natural=wood` / `landuse=forest` polygons
 */
function buildRealAndWoodlandTrees(
  rawTrees: number[][],
  rawTreeRows: number[][][],
  woodPolys: Vec2[][],
  buildings: BuildingFootprint[],
  treeCenter: Vec2,
): TreePoint[] {
  const trees: TreePoint[] = [];
  const blocked = (x: number, z: number): boolean => {
    if (Math.hypot(x - treeCenter.x, z - treeCenter.z) < 9.5) return true;
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (x > b.minX - 1.2 && x < b.maxX + 1.2 && z > b.minZ - 1.2 && z < b.maxZ + 1.2) {
        if (pointInPolygon(x, z, b.polygon)) return true;
      }
    }
    return false;
  };

  // 1. Real OSM tree nodes
  for (let i = 0; i < rawTrees.length; i++) {
    const [lat, lon, isConifer] = rawTrees[i];
    const p = latLonToWorld(lat, lon);
    if (!blocked(p.x, p.z)) {
      trees.push({
        x: p.x,
        z: p.z,
        kind: isConifer === 1 ? 'conifer' : hashNum(i * 5.7) > 0.62 ? 'conifer' : 'deciduous',
        scale: 0.78 + hashNum(i * 2.9 + 1) * 0.45,
      });
    }
  }

  // 2. Real OSM tree rows (`natural=tree_row`)
  for (let r = 0; r < rawTreeRows.length; r++) {
    const row = rawTreeRows[r];
    for (let i = 0; i < row.length - 1; i++) {
      const a = latLonToWorld(row[i][0], row[i][1]);
      const b = latLonToWorld(row[i + 1][0], row[i + 1][1]);
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const steps = Math.max(1, Math.min(8, Math.floor(len / 8)));
      for (let s = 0; s <= steps; s++) {
        if (i > 0 && s === 0) continue;
        const t = s / steps;
        const px = a.x + (b.x - a.x) * t;
        const pz = a.z + (b.z - a.z) * t;
        if (!blocked(px, pz)) {
          trees.push({
            x: px,
            z: pz,
            kind: (r + s) % 3 === 0 ? 'conifer' : 'deciduous',
            scale: 0.76 + hashNum(r * 19 + s * 3.1) * 0.36,
          });
        }
      }
    }
  }

  // 3. Woodland canopy strictly inside real OSM `natural=wood` & `landuse=forest` polygons
  for (let wIdx = 0; wIdx < woodPolys.length; wIdx++) {
    const poly = woodPolys[wIdx];
    const wb = polygonBounds(poly);
    const width = wb.maxX - wb.minX;
    const depth = wb.maxZ - wb.minZ;
    const targetCount = Math.min(26, Math.max(5, Math.floor((width * depth) / 140)));
    for (let j = 0; j < targetCount; j++) {
      const rx = wb.minX + hashNum(wIdx * 71.3 + j * 13.7 + 0.3) * width;
      const rz = wb.minZ + hashNum(wIdx * 53.1 + j * 29.3 + 0.7) * depth;
      if (pointInPolygon(rx, rz, poly) && !blocked(rx, rz)) {
        // Light spacing check so trees don't stack on top of each other
        let tooClose = false;
        for (let k = Math.max(0, trees.length - 40); k < trees.length; k++) {
          if (Math.hypot(trees[k].x - rx, trees[k].z - rz) < 3.6) {
            tooClose = true;
            break;
          }
        }
        if (!tooClose) {
          trees.push({
            x: rx,
            z: rz,
            kind: hashNum(wIdx * 11 + j * 4.3) > 0.45 ? 'deciduous' : 'conifer',
            scale: 0.78 + hashNum(wIdx * 7.7 + j * 5.1) * 0.48,
          });
        }
      }
    }
  }

  return trees;
}

/**
 * Load the real bundled OpenStreetMap snapshot of Praha 2 (Grébovka / Havlíčkovy sady) & Vršovice.
 * Guaranteed 100% real street layout, 615 real building footprints, parks, vineyard, woods, trees, and Botič stream.
 */
export function buildRealPragueMap(): PragueMapData {
  const landmarks = getRealLandmarks();
  const buildings: BuildingFootprint[] = [];
  const roads: RoadPath[] = [];
  const parks: ParkArea[] = [];
  const vineyardPolys: Vec2[][] = [];
  const woodPolys: Vec2[][] = [];

  // 1. Real parks, vineyard, lawns, woodlands (including Havlíčkovy sady, Bezručovy sady, Heroldovy sady)
  OSM_VRSOVICE.p.forEach(([kindCode, coords], idx) => {
    const poly = coords.map(([lat, lon]) => latLonToWorld(lat, lon));
    if (poly.length < 3) return;
    const kind: ParkArea['kind'] =
      kindCode === 1 ? 'vineyard' : kindCode === 0 ? 'park' : kindCode === 3 ? 'wood' : 'grass';
    parks.push({ id: `osm-p-${idx}`, kind, polygon: poly });
    if (kind === 'vineyard') vineyardPolys.push(poly);
    if (kind === 'wood') woodPolys.push(poly);
  });

  // 2. Real 615 OpenStreetMap building footprints (exact footprints untouched; enriched with real OSM tags, colours & roofs)
  for (let i = 0; i < OSM_VRSOVICE.b.length; i++) {
    const row = OSM_VRSOVICE.b[i];
    const [id, coords, levels, roofCd, kindCd] = row;
    let name = row[5];
    const poly = coords.map(([lat, lon]) => latLonToWorld(lat, lon));
    if (poly.length < 3) continue;

    const meta = OSM_BUILDING_TAGS[id];
    const buildingType = meta?.b;
    const isHistoricOrWorship =
      Boolean(meta?.h) ||
      meta?.a === 'place_of_worship' ||
      buildingType === 'church' ||
      buildingType === 'cathedral' ||
      buildingType === 'chapel' ||
      buildingType === 'tower';

    // Identify real OSM footprints for Viniční altán & Pavilon Grébovka (matched by real OSM ID)
    if (id === 28253095) name = 'Viniční altán';
    else if (id === 28254109) name = 'Pavilon Grébovka';

    const kind: BuildingFootprint['kind'] =
      name === 'Viniční altán' || name === 'Pavilon Grébovka'
        ? 'pavilion'
        : name === 'Gröbeho vila' || name === 'vila Jitřenka'
          ? 'villa'
          : isHistoricOrWorship || kindCd === 2
            ? 'landmark'
            : kindCd === 1
              ? 'villa'
              : poly.length >= 8
                ? 'courtyard'
                : 'block';

    // Scale real floor count slightly so street canyons feel grand and cozy in 3D
    let height = Math.max(3.8, Math.min(19.5, levels * 2.15 + 1.1));
    const osmRoofShape = meta?.rs ? mapOsmRoofShape(meta.rs, kind, id) : null;
    let roofStyle: BuildingFootprint['roofStyle'] = osmRoofShape ?? roofFromCode(roofCd, kind, id);
    let paletteIndex = Math.abs(id) % 4;

    // Cohesive muted Prague wall color based on height, type & location (unless OSM specifies building:colour)
    const bc = polygonCentroid(poly);
    const rawWallHex = parseOsmColor(meta?.bc);
    const rawRoofHex = parseOsmColor(meta?.rc);
    const isModernOrTall =
      buildingType === 'commercial' ||
      buildingType === 'retail' ||
      buildingType === 'office' ||
      buildingType === 'grandstand' ||
      buildingType === 'apartments' ||
      buildingType === 'industrial' ||
      buildingType === 'warehouse' ||
      buildingType === 'garage' ||
      (levels >= 6 && roofStyle === 'flat');
    let wallColor =
      rawWallHex !== null
        ? softenColor(rawWallHex, 0.32, 0xddd6c9)
        : pickCohesiveWallColor(isModernOrTall, bc.x, bc.z, id);
    let roofColor: number | undefined =
      rawRoofHex !== null ? softenColor(rawRoofHex, 0.16, 0x4b515a) : undefined;

    // Building typology facade mapping (restrained historic vs modern Prague palette)
    if (isHistoricOrWorship) {
      paletteIndex = 8; // historic stone/church masonry with arched stained glass
      if (!rawRoofHex) roofColor = PRAGUE_ROOF_COPPER;
    } else if (
      buildingType === 'commercial' ||
      buildingType === 'retail' ||
      buildingType === 'office' ||
      buildingType === 'grandstand'
    ) {
      paletteIndex = 6; // modern glazed commercial facade
      if (rawWallHex === null) wallColor = 0xcfd4dc;
    } else if (
      buildingType === 'apartments' ||
      (levels >= 6 && roofStyle === 'flat') ||
      (buildingType === 'industrial' && levels >= 4)
    ) {
      paletteIndex = 7; // panelák / tall modular concrete block
      if (rawWallHex === null) wallColor = pickCohesiveWallColor(true, bc.x, bc.z, id);
    } else if (buildingType === 'industrial' || buildingType === 'warehouse' || buildingType === 'garage') {
      paletteIndex = 4;
      if (rawWallHex === null) wallColor = 0xc8cdd4;
    } else if (buildingType === 'kindergarten' || buildingType === 'school' || buildingType === 'university') {
      paletteIndex = 1;
    } else if (roofStyle === 'flat') {
      paletteIndex = levels >= 5 ? 7 : 4;
      if (rawWallHex === null) wallColor = pickCohesiveWallColor(true, bc.x, bc.z, id);
    } else {
      // Historic residential činžák: stick to cohesive warm cream/ochre/sandstone textures (0 or 1)
      paletteIndex = bc.z < -20 ? (hashNum(id * 1.9) > 0.45 ? 0 : 1) : 1;
    }

    // Verified real architectural colors & roofs for iconic Praha 2 / Vršovice landmarks
    if (name === 'Gröbeho vila') {
      height = 10.8;
      roofStyle = 'hipped';
      paletteIndex = 0; // Italianate neo-Renaissance warm ochre/sandstone
      wallColor = 0xecdab9;
      roofColor = DEFAULT_PITCHED_ROOF;
    } else if (name === 'Viniční altán') {
      height = 5.6;
      roofStyle = 'hipped';
      paletteIndex = 5; // Natural carved dark timber + slate roof
      wallColor = 0xf0e4d2;
      roofColor = 0x434a54;
    } else if (name === 'Pavilon Grébovka') {
      height = 5.2;
      roofStyle = 'hipped';
      paletteIndex = 1; // Cream neo-Renaissance garden pavilion café
      wallColor = 0xf0e6d2;
      roofColor = 0x434a54;
    } else if (name === 'Horní Landhauska' || name === 'Dolní Landhauska') {
      roofStyle = 'hipped';
      paletteIndex = 1;
      wallColor = 0xede2cd;
      roofColor = DEFAULT_PITCHED_ROOF;
    } else if (name === 'svatý Mikuláš') {
      height = 12.6;
      roofStyle = 'gabled';
      paletteIndex = 8; // Baroque cream/sandstone church with stained-glass windows
      wallColor = 0xede1ca;
      roofColor = DEFAULT_PITCHED_ROOF;
    } else if (name === 'Husův sbor') {
      height = 11.4;
      roofStyle = 'flat';
      paletteIndex = 4; // Functionalist smooth white/cream plaster
      wallColor = 0xe4e6ea;
      roofColor = DEFAULT_FLAT_ROOF;
    } else if (name === 'Rangherka') {
      height = 9.8;
      roofStyle = 'hipped';
      paletteIndex = 1; // Neo-Renaissance symmetrical pale cream chateau
      wallColor = 0xede3d0;
      roofColor = DEFAULT_PITCHED_ROOF;
    } else if (name === 'Vzlet') {
      height = 8.4;
      roofStyle = 'flat';
      paletteIndex = 4; // Art Deco / modernist cream-white cinema hall
      wallColor = 0xe2dfd8;
      roofColor = DEFAULT_FLAT_ROOF;
    } else if (name === 'zimní stadion HASA' || name === 'HASA' || name === 'IMI Partner a.s.') {
      roofStyle = 'flat';
      paletteIndex = 4; // Clean modernist light concrete/white facade
      wallColor = 0xd2d6dc;
      roofColor = DEFAULT_FLAT_ROOF;
    }

    // Uniform realistic Prague default roofs when OSM does not define `roof:colour`
    if (roofColor === undefined) {
      if (roofStyle === 'cupola' || isHistoricOrWorship) {
        roofColor = PRAGUE_ROOF_COPPER;
      } else if (roofStyle === 'flat') {
        roofColor = DEFAULT_FLAT_ROOF;
      } else {
        roofColor = DEFAULT_PITCHED_ROOF;
      }
    }

    buildings.push(
      toBuilding(`osm-b-${id}`, poly, height, kind, roofStyle, paletteIndex, name, {
        buildingType,
        wallColor,
        roofColor,
        isHistoricOrWorship,
      }),
    );
  }

  // 2b. Real OSM `building:part` sub-volumes (rendered with exact height/min_height instead of a single box when covering a building)
  const parentCoverage = new Map<BuildingFootprint, { count: number; area: number; parts: BuildingFootprint[] }>();
  for (let pi = 0; pi < OSM_BUILDING_PARTS.length; pi++) {
    const raw = OSM_BUILDING_PARTS[pi];
    const poly = raw.c.map(([lat, lon]) => latLonToWorld(lat, lon));
    if (poly.length < 3) continue;
    const pc = polygonCentroid(poly);
    const parent = buildings.find(
      (b) =>
        !b.isPart &&
        pc.x >= b.minX - 1 &&
        pc.x <= b.maxX + 1 &&
        pc.z >= b.minZ - 1 &&
        pc.z <= b.maxZ + 1 &&
        pointInPolygon(pc.x, pc.z, b.polygon),
    );

    const minHeight = raw.mh !== undefined ? raw.mh * 0.62 : raw.mlv !== undefined ? raw.mlv * 2.15 : 0;
    const partHeight =
      raw.h !== undefined
        ? Math.max(minHeight + 1.8, raw.h * 0.62)
        : raw.lv !== undefined
          ? Math.max(minHeight + 2.0, raw.lv * 2.15 + 1.0)
          : parent
            ? parent.height
            : 6.5;

    const partRoofStyle = raw.rs
      ? mapOsmRoofShape(raw.rs, parent?.kind ?? 'block', raw.id)
      : raw.pt === 'roof'
        ? 'hipped'
        : parent?.roofStyle ?? 'flat';
    const rawWall = parseOsmColor(raw.bc);
    const rawRoof = parseOsmColor(raw.rc);
    const isGlassPart = raw.bm === 'glass';
    const partWallColor =
      rawWall !== null
        ? softenColor(rawWall, 0.32, 0xddd6c9)
        : isGlassPart
          ? 0xd0dce6
          : parent?.wallColor ?? pickCohesiveWallColor(partRoofStyle === 'flat', pc.x, pc.z, raw.id);
    const partRoofColor =
      rawRoof !== null
        ? softenColor(rawRoof, 0.16, 0x4b515a)
        : partRoofStyle === 'flat'
          ? DEFAULT_FLAT_ROOF
          : DEFAULT_PITCHED_ROOF;

    const partObj = toBuilding(
      `osm-bp-${raw.id}`,
      poly,
      partHeight,
      parent?.kind ?? 'block',
      partRoofStyle,
      isGlassPart ? 6 : parent?.paletteIndex ?? (partRoofStyle === 'flat' ? 4 : 1),
      undefined,
      {
        buildingType: parent?.buildingType,
        wallColor: partWallColor,
        roofColor: partRoofColor,
        isHistoricOrWorship: false,
        minHeight,
        isPart: true,
      },
    );
    buildings.push(partObj);

    if (parent) {
      const entry = parentCoverage.get(parent) ?? { count: 0, area: 0, parts: [] };
      entry.count += 1;
      entry.area += Math.abs(polygonSignedArea(poly));
      entry.parts.push(partObj);
      parentCoverage.set(parent, entry);
    }
  }

  for (const [parent, info] of parentCoverage.entries()) {
    const parentArea = Math.abs(polygonSignedArea(parent.polygon)) || 1;
    // Replace simplified single block with detailed building:part volumes when parts form the building
    // (keep parent's collision polygon intact via `skipRender: true`).
    if (info.count >= 2 && info.area >= parentArea * 0.45) {
      parent.skipRender = true;
    } else if (info.count === 1 && info.area >= parentArea * 0.85) {
      parent.skipRender = true;
    }
  }

  // 3. Real 736 OpenStreetMap roads & park paths
  OSM_VRSOVICE.r.forEach(([kindCode, width, coords, name], idx) => {
    const pts = coords.map(([lat, lon]) => latLonToWorld(lat, lon));
    if (pts.length < 2) return;
    const kind: RoadPath['kind'] = kindCode === 0 ? 'main' : kindCode === 1 ? 'street' : 'park';
    roads.push({ id: `osm-r-${idx}`, name: name || undefined, points: pts, width, kind });
  });

  // 4. Real Botič winter stream
  const waterways: Vec2[][] = OSM_VRSOVICE.w.map((seg) => seg.map(([lat, lon]) => latLonToWorld(lat, lon)));

  // 5. Real mapped trees + woodland trees
  const trees = buildRealAndWoodlandTrees(
    OSM_VRSOVICE.t,
    OSM_VRSOVICE.tr,
    woodPolys,
    buildings,
    landmarks.treeCenter,
  );

  // 5a. Helper to check clearance from buildings, roads/paths, Botič river, and existing trees
  const isSpotClearForTree = (x: number, z: number, minTreeGap = 6.0): boolean => {
    if (Math.hypot(x - landmarks.treeCenter.x, z - landmarks.treeCenter.z) < 9.5) return false;
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (x > b.minX - 2.4 && x < b.maxX + 2.4 && z > b.minZ - 2.4 && z < b.maxZ + 2.4) {
        if (pointInPolygon(x, z, b.polygon)) return false;
        // Also check distance to polygon edges so trees don't clip facades
        const poly = b.polygon;
        for (let j = 0; j < poly.length; j++) {
          const a = poly[j];
          const c = poly[(j + 1) % poly.length];
          const dx = c.x - a.x;
          const dz = c.z - a.z;
          const l2 = dx * dx + dz * dz || 1;
          const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
          if (Math.hypot(x - (a.x + t * dx), z - (a.z + t * dz)) < 2.2) return false;
        }
      }
    }
    for (let i = 0; i < roads.length; i++) {
      const rd = roads[i];
      const clearance = rd.width * 0.55 + (rd.kind === 'park' ? 1.5 : 2.1);
      const pts = rd.points;
      for (let j = 0; j < pts.length - 1; j++) {
        const a = pts[j];
        const b = pts[j + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
        if (Math.hypot(x - (a.x + t * dx), z - (a.z + t * dz)) < clearance) return false;
      }
    }
    for (let wi = 0; wi < waterways.length; wi++) {
      const seg = waterways[wi];
      for (let j = 0; j < seg.length - 1; j++) {
        const a = seg[j];
        const b = seg[j + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
        if (Math.hypot(x - (a.x + t * dx), z - (a.z + t * dz)) < 4.9) return false;
      }
    }
    for (let i = 0; i < trees.length; i++) {
      if (Math.hypot(trees[i].x - x, trees[i].z - z) < minTreeGap) return false;
    }
    return true;
  };

  // Populate Heroldovy sady (real OSM park polygon around landmarks.heroldovy)
  const heroldovyPark = parks.find(
    (p) => p.kind === 'park' && pointInPolygon(landmarks.heroldovy.x, landmarks.heroldovy.z, p.polygon),
  );
  if (heroldovyPark) {
    const hb = polygonBounds(heroldovyPark.polygon);
    const hw = hb.maxX - hb.minX;
    const hd = hb.maxZ - hb.minZ;
    let added = 0;
    for (let i = 0; i < 320 && added < 32; i++) {
      const rx = hb.minX + 2.5 + hashNum(i * 41.7 + 11.3) * Math.max(1, hw - 5);
      const rz = hb.minZ + 2.5 + hashNum(i * 67.3 + 5.9) * Math.max(1, hd - 5);
      if (pointInPolygon(rx, rz, heroldovyPark.polygon) && isSpotClearForTree(rx, rz, 5.2)) {
        trees.push({
          x: rx,
          z: rz,
          kind: hashNum(i * 19.1 + 3.7) > 0.6 ? 'conifer' : 'deciduous',
          scale: 0.84 + hashNum(i * 13.3 + 1.9) * 0.44,
        });
        added++;
      }
    }
  }

  // Populate the open courtyard (vnitroblok) between Botič stream and Sámova street
  const samovaCourtyardAdded = { count: 0 };
  for (let i = 0; i < 300 && samovaCourtyardAdded.count < 18; i++) {
    const rx = -14 + hashNum(i * 53.9 + 2.1) * 70; // [-14, 56]
    const rz = 62 + hashNum(i * 29.7 + 8.4) * 24;  // [62, 86] between Botič and Sámova block
    // Ensure point lies SOUTH of the Botič stream centerline (inside the open courtyard, not north bank)
    let closestRiverZ = -999;
    let minRiverDx = Infinity;
    for (let wi = 0; wi < waterways.length; wi++) {
      const seg = waterways[wi];
      for (let j = 0; j < seg.length - 1; j++) {
        const a = seg[j];
        const b = seg[j + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((rx - a.x) * dx + (rz - a.z) * dz) / l2));
        const px = a.x + t * dx;
        const pz = a.z + t * dz;
        const d = Math.hypot(rx - px, rz - pz);
        if (d < minRiverDx) {
          minRiverDx = d;
          closestRiverZ = pz;
        }
      }
    }
    if (rz <= closestRiverZ + 3.2) continue;
    if (isSpotClearForTree(rx, rz, 4.9)) {
      trees.push({
        x: rx,
        z: rz,
        kind: hashNum(i * 23.3 + 6.1) > 0.54 ? 'conifer' : 'deciduous',
        scale: 0.8 + hashNum(i * 17.7 + 4.3) * 0.42,
      });
      samovaCourtyardAdded.count++;
    }
  }

  // Helper to check if a point lies inside any vineyard polygon (keep trellises free of tall trees)
  const insideVineyard = (x: number, z: number): boolean => {
    for (let i = 0; i < vineyardPolys.length; i++) {
      if (pointInPolygon(x, z, vineyardPolys[i])) return true;
    }
    return false;
  };
  const treeMarketSpot = latLonToWorld(50.07135694916928, 14.450861987848041);
  const gazeboSpot = latLonToWorld(50.0686606, 14.4443373);
  const grottaSpot = latLonToWorld(50.07008789520756, 14.443311183655393);

  // Populate Grébovka / Havlíčkovy sady to realistic dense park canopy (~115 extra trees)
  const grebovkaPark = parks.find(
    (p) =>
      p.kind === 'park' &&
      pointInPolygon(landmarks.vila.x, landmarks.vila.z, p.polygon) &&
      p.polygon.length >= 20,
  );
  if (grebovkaPark) {
    const gb = polygonBounds(grebovkaPark.polygon);
    const gw = gb.maxX - gb.minX;
    const gd = gb.maxZ - gb.minZ;
    let grebAdded = 0;
    for (let i = 0; i < 1600 && grebAdded < 115; i++) {
      const rx = gb.minX + 3.0 + hashNum(i * 73.1 + 17.4) * Math.max(1, gw - 6.0);
      const rz = gb.minZ + 3.0 + hashNum(i * 97.7 + 31.2) * Math.max(1, gd - 6.0);
      if (!pointInPolygon(rx, rz, grebovkaPark.polygon)) continue;
      if (insideVineyard(rx, rz)) continue;
      if (Math.hypot(rx - gazeboSpot.x, rz - gazeboSpot.z) < 7.2) continue;
      if (Math.hypot(rx - grottaSpot.x, rz - grottaSpot.z) < 10.5) continue;
      if (Math.hypot(rx - landmarks.vila.x, rz - landmarks.vila.z) < 14.5) continue;
      if (Math.hypot(rx - landmarks.pavilon.x, rz - landmarks.pavilon.z) < 11.5) continue;
      if (Math.hypot(rx - treeMarketSpot.x, rz - treeMarketSpot.z) < 8.5) continue;
      if (isSpotClearForTree(rx, rz, 4.7)) {
        trees.push({
          x: rx,
          z: rz,
          kind: hashNum(i * 31.7 + 9.3) > 0.56 ? 'conifer' : 'deciduous',
          scale: 0.82 + hashNum(i * 15.9 + 2.4) * 0.54,
        });
        grebAdded++;
      }
    }
  }

  // Populate tree-covered hillside north of Francouzská (park embankment around 50.072159, 14.447423)
  const hillsideCenter = latLonToWorld(50.07215892781103, 14.447423079361167);
  const northSlopePark = parks.find(
    (p) => p.kind === 'park' && pointInPolygon(hillsideCenter.x, hillsideCenter.z, p.polygon),
  );
  let slopeAdded = 0;
  for (let i = 0; i < 650 && slopeAdded < 48; i++) {
    const rx = northSlopePark
      ? polygonBounds(northSlopePark.polygon).minX + 2 + hashNum(i * 59.3 + 4.7) * Math.max(1, polygonBounds(northSlopePark.polygon).maxX - polygonBounds(northSlopePark.polygon).minX - 4)
      : hillsideCenter.x + (hashNum(i * 59.3 + 4.7) - 0.5) * 140;
    const rz = northSlopePark
      ? polygonBounds(northSlopePark.polygon).minZ + 1.5 + hashNum(i * 83.1 + 12.6) * Math.max(1, polygonBounds(northSlopePark.polygon).maxZ - polygonBounds(northSlopePark.polygon).minZ - 3)
      : hillsideCenter.z + (hashNum(i * 83.1 + 12.6) - 0.5) * 26;
    if (northSlopePark && !pointInPolygon(rx, rz, northSlopePark.polygon)) continue;
    if (isSpotClearForTree(rx, rz, 4.4)) {
      trees.push({
        x: rx,
        z: rz,
        kind: hashNum(i * 27.1 + 5.1) > 0.42 ? 'conifer' : 'deciduous',
        scale: 0.85 + hashNum(i * 11.7 + 3.2) * 0.48,
      });
      slopeAdded++;
    }
  }
  // Extra cluster right around requested GPS north hillside point (in case OSM edge sits slightly tight)
  for (let i = 0; i < 90 && slopeAdded < 60; i++) {
    const ang = hashNum(i * 43.3 + 2.2) * Math.PI * 2;
    const rad = 3.0 + hashNum(i * 19.7 + 8.8) * 18.0;
    const rx = hillsideCenter.x + Math.cos(ang) * rad;
    const rz = hillsideCenter.z + Math.sin(ang) * rad * 0.65;
    if (isSpotClearForTree(rx, rz, 4.4)) {
      trees.push({
        x: rx,
        z: rz,
        kind: hashNum(i * 21.1 + 1.9) > 0.4 ? 'conifer' : 'deciduous',
        scale: 0.88 + hashNum(i * 14.3 + 2.7) * 0.44,
      });
      slopeAdded++;
    }
  }

  // Add requested trees on the two open squares (50.067742, 14.454799 & 50.069502, 14.453232)
  const addSquareTrees = (lat: number, lon: number, targetCount: number, radiusMax: number, seed: number) => {
    const center = latLonToWorld(lat, lon);
    const isClearPlazaSpot = (x: number, z: number): boolean => {
      for (let i = 0; i < buildings.length; i++) {
        const b = buildings[i];
        if (x > b.minX - 2.2 && x < b.maxX + 2.2 && z > b.minZ - 2.2 && z < b.maxZ + 2.2) {
          if (pointInPolygon(x, z, b.polygon)) return false;
        }
      }
      for (let i = 0; i < roads.length; i++) {
        const rd = roads[i];
        const minGap = rd.kind === 'park' ? 0.9 : rd.width * 0.55 + 1.8;
        const pts = rd.points;
        for (let j = 0; j < pts.length - 1; j++) {
          const a = pts[j];
          const b = pts[j + 1];
          const dx = b.x - a.x;
          const dz = b.z - a.z;
          const l2 = dx * dx + dz * dz || 1;
          const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
          if (Math.hypot(x - (a.x + t * dx), z - (a.z + t * dz)) < minGap) return false;
        }
      }
      for (let i = 0; i < trees.length; i++) {
        if (Math.hypot(trees[i].x - x, trees[i].z - z) < 3.6) return false;
      }
      return true;
    };
    let added = 0;
    for (let i = 0; i < 200 && added < targetCount; i++) {
      const ang = (i / Math.max(1, targetCount)) * Math.PI * 2 + hashNum(i * 17.3 + seed) * 0.8;
      const rad = 2.0 + hashNum(i * 31.1 + seed) * radiusMax;
      const rx = center.x + Math.cos(ang) * rad;
      const rz = center.z + Math.sin(ang) * rad;
      if (isClearPlazaSpot(rx, rz)) {
        trees.push({
          x: rx,
          z: rz,
          kind: hashNum(i * 13.7 + seed) > 0.55 ? 'conifer' : 'deciduous',
          scale: 0.82 + hashNum(i * 23.9 + seed) * 0.36,
        });
        added++;
      }
    }
  };
  addSquareTrees(50.06774206906429, 14.454799384940019, 8, 12.0, 101.3);
  addSquareTrees(50.06950211868566, 14.45323230951674, 8, 12.0, 211.7);

  // 5b. Real OSM benches (`amenity=bench`) & street lamps (`highway=street_lamp`) filtered clear of buildings
  const insideAnyBuilding = (x: number, z: number, pad = 0.6): boolean => {
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad) {
        if (pointInPolygon(x, z, b.polygon)) return true;
      }
    }
    return false;
  };
  const benches: Vec2[] = OSM_BENCHES
    .map(([lat, lon]) => latLonToWorld(lat, lon))
    .filter((p) => !insideAnyBuilding(p.x, p.z, 0.8) && Math.hypot(p.x - landmarks.treeCenter.x, p.z - landmarks.treeCenter.z) > 6.5);
  const lamps: Vec2[] = OSM_LAMPS
    .map(([lat, lon]) => latLonToWorld(lat, lon))
    .filter((p) => !insideAnyBuilding(p.x, p.z, 0.5));

  // 6. Vineyard trellis rows clipped strictly inside the real OSM Grébovka vineyard polygon
  const vineyardRows = buildClippedVineyardRows(vineyardPolys);

  // Scenic open promenade spawn clearly outside the vineyard overlooking the Christmas tree & Gröbeho vila
  const spawnPoint = latLonToWorld(50.06978, 14.44750);
  const spawnYaw = Math.atan2(
    landmarks.treeCenter.x - spawnPoint.x,
    landmarks.treeCenter.z - spawnPoint.z,
  );

  return {
    source: 'osm',
    halfWidth: MAP_HALF_WIDTH,
    halfDepth: MAP_HALF_DEPTH,
    buildings,
    roads,
    parks,
    waterways,
    trees,
    benches,
    lamps,
    vineyardRows,
    treeCenter: landmarks.treeCenter,
    spawnPoint,
    spawnYaw,
    landmarkSpots: landmarks,
    streetLabels: getRealStreetLabels(),
  };
}

/** Backwards-compatible alias — now immediately returns the real bundled OSM Vršovice & Grébovka dataset. */
export function buildProceduralPragueMap(): PragueMapData {
  return buildRealPragueMap();
}

export function buildOverpassQuery(): string {
  const { latMin, lonMin, latMax, lonMax } = MAP_BOUNDS;
  const bbox = `${latMin},${lonMin},${latMax},${lonMax}`;
  return `
[out:json][timeout:12];
(
  way["building"](${bbox});
  way["building:part"](${bbox});
  relation["building:part"](${bbox});
  way["highway"~"^(primary|secondary|tertiary|residential|living_street|pedestrian|footway|path|service)$"](${bbox});
  way["leisure"="park"](${bbox});
  way["landuse"~"^(vineyard|grass|forest|meadow)$"](${bbox});
  node["natural"="tree"](${bbox});
  way["natural"="tree_row"](${bbox});
  node["amenity"="bench"](${bbox});
  node["highway"="street_lamp"](${bbox});
);
out body geom;
`.trim();
}

interface OsmElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  tags?: Record<string, string>;
  geometry?: { lat: number; lon: number }[];
}

interface OsmResponse {
  elements?: OsmElement[];
}

function mapOsmRoofShape(tag: string | undefined, kind: BuildingFootprint['kind'], id: number): BuildingFootprint['roofStyle'] {
  if (!tag) return pickDefaultRoof(kind, id);
  const t = tag.toLowerCase();
  if (t.includes('mansard')) return 'mansard';
  if (t.includes('hipped') || t.includes('half-hipped')) return 'hipped';
  if (t.includes('gabled') || t.includes('saltbox')) return 'gabled';
  if (t.includes('dome') || t.includes('pyramidal') || t.includes('onion') || t.includes('round')) return 'cupola';
  if (t.includes('flat')) return 'flat';
  return pickDefaultRoof(kind, id);
}

export function parseOverpassResponse(data: OsmResponse, source: 'osm' | 'osm-cache' = 'osm'): PragueMapData | null {
  const elements = data?.elements;
  if (!Array.isArray(elements) || elements.length === 0) return null;

  const landmarks = getRealLandmarks();
  const buildings: BuildingFootprint[] = [];
  const roads: RoadPath[] = [];
  const parks: ParkArea[] = [];
  const trees: TreePoint[] = [];
  const benches: Vec2[] = [];
  const lamps: Vec2[] = [];
  const vineyardRows: Vec2[][] = [];

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const tags = el.tags ?? {};

    if (el.type === 'node' && typeof el.lat === 'number' && typeof el.lon === 'number') {
      if (tags.natural === 'tree') {
        const pt = latLonToWorld(el.lat, el.lon);
        const leafType = tags.leaf_type;
        const kind: TreePoint['kind'] = leafType === 'needleleaved' ? 'conifer' : leafType === 'broadleaved' ? 'deciduous' : hashNum(el.id) > 0.55 ? 'conifer' : 'deciduous';
        trees.push({
          x: pt.x,
          z: pt.z,
          kind,
          scale: 0.78 + hashNum(el.id * 1.7) * 0.52,
        });
      } else if (tags.amenity === 'bench') {
        benches.push(latLonToWorld(el.lat, el.lon));
      } else if (tags.highway === 'street_lamp') {
        lamps.push(latLonToWorld(el.lat, el.lon));
      }
      continue;
    }

    if (!el.geometry || el.geometry.length < 2) continue;
    const pts: Vec2[] = el.geometry.map((g) => latLonToWorld(g.lat, g.lon));

    if ((tags.building || tags['building:part']) && pts.length >= 4) {
      const isPart = Boolean(tags['building:part'] && !tags.building);
      const clean = ensureClosedRingRemoved(pts);
      if (clean.length < 3) continue;
      const simplified = simplifyRing(clean, 0.45, 36);
      if (simplified.length < 3) continue;
      const b = polygonBounds(simplified);
      const w = b.maxX - b.minX;
      const d = b.maxZ - b.minZ;
      if (w * d < 5) continue;

      const levels = Number(tags['building:levels']);
      const minLevels = Number(tags['building:min_level']);
      const heightTag = Number(tags['height']);
      const minHeightTag = Number(tags['min_height']);
      const minHeight =
        Number.isFinite(minHeightTag) && minHeightTag > 0
          ? minHeightTag * 0.62
          : Number.isFinite(minLevels) && minLevels > 0
            ? minLevels * 2.15
            : 0;
      let height = 9.5 + hashNum(el.id) * 4.5;
      if (Number.isFinite(heightTag) && heightTag > 2 && heightTag < 60) {
        height = Math.max(minHeight + 1.8, heightTag * 0.62);
      } else if (Number.isFinite(levels) && levels >= 1 && levels <= 12) {
        height = Math.max(minHeight + 2.0, levels * 2.15 + 1.0);
      } else if (tags.building === 'house' || tags.building === 'pavilion' || tags.building === 'villa') {
        height = 5.5 + hashNum(el.id) * 2.5;
      }

      const bType = tags.building;
      const isHistoricOrWorship =
        !isPart &&
        (Boolean(tags.historic) ||
          tags.amenity === 'place_of_worship' ||
          bType === 'church' ||
          bType === 'cathedral' ||
          bType === 'chapel' ||
          bType === 'tower');

      const kind: BuildingFootprint['kind'] = isHistoricOrWorship
        ? 'landmark'
        : bType === 'villa'
          ? 'villa'
          : bType === 'pavilion'
            ? 'pavilion'
            : 'block';
      const roofStyle = mapOsmRoofShape(tags['roof:shape'], kind, el.id);
      const rawWall = parseOsmColor(tags['building:colour']);
      const rawRoof = parseOsmColor(tags['roof:colour']);
      const c = polygonCentroid(simplified);
      const isModernOrTall =
        bType === 'commercial' ||
        bType === 'retail' ||
        bType === 'office' ||
        bType === 'apartments' ||
        (Number.isFinite(levels) && levels >= 6 && roofStyle === 'flat');
      const wallColor =
        rawWall !== null
          ? softenColor(rawWall, 0.32, 0xddd6c9)
          : pickCohesiveWallColor(isModernOrTall, c.x, c.z, el.id);
      const roofColor =
        rawRoof !== null
          ? softenColor(rawRoof, 0.16, 0x4b515a)
          : isHistoricOrWorship || roofStyle === 'cupola'
            ? PRAGUE_ROOF_COPPER
            : roofStyle === 'flat'
              ? DEFAULT_FLAT_ROOF
              : DEFAULT_PITCHED_ROOF;

      let paletteIndex = c.z < -20 ? 0 : 1;
      if (isHistoricOrWorship) paletteIndex = 8;
      else if (bType === 'commercial' || bType === 'retail' || bType === 'office' || tags['building:material'] === 'glass') paletteIndex = 6;
      else if (bType === 'apartments' || (Number.isFinite(levels) && levels >= 6 && roofStyle === 'flat')) paletteIndex = 7;

      buildings.push(
        toBuilding(`osm-${isPart ? 'bp' : 'b'}-${el.id}`, simplified, height, kind, roofStyle, paletteIndex, tags.name, {
          buildingType: bType,
          wallColor,
          roofColor,
          isHistoricOrWorship,
          minHeight: minHeight > 0 ? minHeight : undefined,
          isPart,
        }),
      );
    } else if (tags.highway && pts.length >= 2) {
      const hw = tags.highway;
      let width = 4.2;
      let kind: RoadPath['kind'] = 'street';
      if (hw === 'primary' || hw === 'secondary') {
        width = 7.4;
        kind = 'main';
      } else if (hw === 'tertiary' || hw === 'residential' || hw === 'living_street') {
        width = 5.6;
        kind = 'street';
      } else if (hw === 'footway' || hw === 'path' || hw === 'pedestrian') {
        width = 3.2;
        kind = 'park';
      }
      roads.push({ id: `osm-r-${el.id}`, name: tags.name || undefined, points: pts, width, kind });
    } else if (tags.natural === 'tree_row' && pts.length >= 2) {
      for (let j = 0; j < pts.length; j++) {
        trees.push({
          x: pts[j].x,
          z: pts[j].z,
          kind: j % 3 === 0 ? 'conifer' : 'deciduous',
          scale: 0.85 + hashNum(el.id + j) * 0.35,
        });
      }
    } else if (tags.leisure === 'park' && pts.length >= 4) {
      parks.push({ id: `osm-p-${el.id}`, kind: 'park', polygon: ensureClosedRingRemoved(pts) });
    } else if (tags.landuse === 'vineyard' && pts.length >= 4) {
      const poly = ensureClosedRingRemoved(pts);
      parks.push({ id: `osm-v-${el.id}`, kind: 'vineyard', polygon: poly });
      vineyardRows.push(...buildClippedVineyardRows([poly]));
    } else if ((tags.landuse === 'grass' || tags.landuse === 'forest' || tags.landuse === 'meadow') && pts.length >= 4) {
      parks.push({ id: `osm-g-${el.id}`, kind: 'grass', polygon: ensureClosedRingRemoved(pts) });
    }
  }

  if (buildings.length < 15) return null;

  const spawnPoint = latLonToWorld(50.06958, 14.44755);
  const spawnYaw = Math.atan2(
    landmarks.treeCenter.x - spawnPoint.x,
    landmarks.treeCenter.z - spawnPoint.z,
  );

  return {
    source,
    halfWidth: MAP_HALF_WIDTH,
    halfDepth: MAP_HALF_DEPTH,
    buildings,
    roads,
    parks,
    waterways: [],
    trees,
    benches,
    lamps,
    vineyardRows,
    treeCenter: landmarks.treeCenter,
    spawnPoint,
    spawnYaw,
    landmarkSpots: landmarks,
    streetLabels: getRealStreetLabels(),
  };
}

function simplifyRing(pts: Vec2[], minSegLen: number, maxVerts: number): Vec2[] {
  const out: Vec2[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const prev = out[out.length - 1];
    const curr = pts[i];
    if (Math.hypot(curr.x - prev.x, curr.z - prev.z) >= minSegLen) {
      out.push(curr);
    }
  }
  if (out.length <= maxVerts) return out;
  const stride = Math.ceil(out.length / maxVerts);
  return out.filter((_, idx) => idx % stride === 0);
}

/** Immediately resolves with the verified real OpenStreetMap snapshot of Praha 2 & Vršovice (zero flaky network timeouts). */
export async function fetchOsmPragueMap(_signal?: AbortSignal): Promise<PragueMapData | null> {
  return buildRealPragueMap();
}
