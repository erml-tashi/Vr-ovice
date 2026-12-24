import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { WinterAudio } from './audio';
import { DEFAULT_CHARACTER_ID, type CharacterId } from './characters';
import {
  getPerformanceProfile,
  shouldBakeShadowMap,
  shouldCullChunk,
  shouldStepFrame,
  snapShadowCenter,
} from './performance';
import {
  buildCircleGrid,
  buildPlatformGrid,
  buildSpatialGrid,
  findSafePoint,
  pointInPolygon,
  resolvePlayerCollisions,
  resolvePlayerCollisions3D,
  stepNpcWithAvoidance,
  type CircleCollider,
  type CircleSpatialGrid,
  type PlatformCollider,
  type PlatformSpatialGrid,
  type SpatialGrid,
} from './collision';
import { distance2D, latLonToWorld } from './geo';
import {
  checkCarPlayerCollision,
  computeWallCrossingGates,
  extractMoskevskaFrancouzskaTramRoute,
  extractVrsovickaAndRuskaRoutes,
  extractVrsovickaTracks,
  isVrsovickaRoad,
  polylineLength,
  VRSOVICKA_ONEWAY_CAR_LANE_OFFSET,
  VRSOVICKA_ROAD_MIN_WIDTH,
} from './carTraffic';
import {
  createAlzaboxMesh,
  createCar,
  createChristmasTree,
  createDinnerBeaconMesh,
  createDog,
  createGiftMesh,
  createMarketStall,
  createMiaDogMesh,
  createNpcCharacter,
  createPlayerCharacter,
  createSquirrel,
  createVrsovickaSchool,
  type CarRig,
  type ChristmasTreeRig,
  type DinnerBeaconRig,
  type DogRig,
  type GiftRig,
  type MiaRig,
  type NpcRig,
  type PlayerRig,
  type SquirrelRig,
} from './models';
import {
  buildGazeboColliders,
  buildTreeMarketColliders,
  CUSTOM_LANDMARK_IDS,
  createBitcoinConcreteCube,
  createCarWash,
  createChristmasCookieRig,
  createChristmasTreeMarket,
  createConcreteCubeFromPolygon,
  createCornerCafeBuilding,
  createDolicekStadium,
  createDolniLandhauska,
  createGasStation,
  createGrebovkaOrangeGrayHouse,
  createGrobeVilla,
  createGrottaCave,
  createHasaIceStadium,
  createHospitalFlatGrayBuilding,
  createAntoninovaAreaPhotoBuilding,
  createAntoninovaCafeBuilding,
  createKouzelneSkolyBuilding,
  createKroAreaPhotoBuilding,
  createKroCafeBuilding,
  createLidlModernBuilding,
  createLuxuryFlatRoofVilla,
  createOneStoryGrayRoofHouse,
  createOutdoorStairs,
  createOvalIceRink,
  createRostovskaPhotoBuilding,
  createRybalkovaKosickaPhotoBuilding,
  createSamovaPhotoBuilding,
  createSimpleConcreteCube,
  createSmolenska10House,
  createSmolenskaPhotoBuilding,
  createSnowman,
  createStNicholasChurch,
  createTatraT3Tram,
  createTunnelBuilding390778809,
  createTunnelBuilding49728101,
  createVrsovickeNadraziStation,
  createVrsoviceHospital,
  createVrsovickyZamek,
  createWalkInWoodenGazebo,
  createWallGateArch,
  createWoodenSummerPavilion,
  createSoccerBall,
  createMoskevskaPhotoBuilding,
  createPetrohradskaPhotoBuilding,
  createSokolAreaPhotoBuilding,
  createKodanskaPhotoBuilding,
  createCharkovskaPhotoBuilding,
  createGreenConstructionFence,
  createSmallSquareTreeWithShrubs,
  createWeepingWillow,
  createWhiteRoundedCornerBuilding,
  createKrymskaPhotoBuilding,
  createCharkovskaWestPhotoBuilding,
  createUvnPhotoBuilding,
  ANTONINOVA_AREA_FACADE_SPECS,
  CHARKOVSKA_FACADE_SPECS,
  CHARKOVSKA_WEST_FACADE_SPECS,
  CONSTRUCTION_FENCE_SPEC,
  KODANSKA_FACADE_SPECS,
  KRO_AREA_FACADE_SPECS,
  KRYMSKA_FACADE_SPECS,
  UVN_FACADE_SPECS,
  LANDMARK_PLACEMENTS,
  MOSKEVSKA_FACADE_SPECS,
  HOLANDSKA_CORNER_FACADE_SPECS,
  PETROHRADSKA_FACADE_SPECS,
  REPLACED_PART_IDS,
  ROSTOVSKA_FACADE_SPECS,
  RYBALKOVA_KOSICKA_FACADE_SPECS,
  SAMOVA_FACADE_SPECS,
  SMOLENSKA_FACADE_SPECS,
  SOKOL_AREA_FACADE_SPECS,
  SQUARE_SMALL_TREE_SPOT,
  WILLOW_TREE_SPOT,
  type CookieRig,
  type IceRinkRig,
  type TramRig,
} from './landmarks';
import {
  buildArcLengthTrack,
  buildTunnel390778809Colliders,
  buildTunnel49728101Colliders,
  clipWallSegmentToGates,
  createSoccerBallState,
  findIceRinkAt,
  getBridgeEndDimensions,
  ICE_RINK_SPECS,
  isOnVrsovickaCorridor,
  isPointInAnyVineyard,
  isPointNearAnyBuilding,
  isPointOnAnyIceRink,
  mergeWallGates,
  offsetWallPolygonFromWaterways,
  OUTDOOR_STAIRS_SPEC,
  PARKED_CARS_LOT,
  REMOVED_BUILDING_IDS,
  sampleArcLengthTrack,
  sampleOutdoorStairsHeight,
  sampleRoundedRectPoints,
  SNOWMAN_SPOTS,
  SOCCER_BALL_RADIUS,
  SOCCER_BALL_START,
  SQUARE_EXTRA_TREES,
  stepSoccerBall,
  TUNNEL_BUILDING_IDS,
  WALL_GATE_REQUESTS,
  type ArcLengthTrack,
  type IceRinkSpec,
  type SoccerBallState,
} from './batch7';
import {
  applyCookieBoost,
  createSprintState,
  generateCookieSpots,
  getSprintHudInfo,
  stepCameraAutoFollow,
  stepCookieRespawns,
  stepSprint,
  tryActivateSprint,
  tryCollectCookie,
  VRSOVICKA_SOUTH_EXTEND,
  type CookiePoint,
} from './sprintAndCookies';
import { buildProceduralPragueMap } from './pragueData';
import {
  createInitialQuestState,
  DINNER_UNLOCK_MESSAGE,
  getActiveTarget,
  isDinnerUnlocked,
  stepQuestInteractions,
} from './quests';
import { getElevationMeters, getTerrainHeight, getTerrainMaxHeight, loadTerrariumHeightmap } from './terrain';
const getGroundHeight = getTerrainHeight;
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import type {
  BuildingFootprint,
  GamePhase,
  HudSnapshot,
  MinimapData,
  PragueMapData,
  QuestState,
  RoadPath,
  Vec2,
} from './types';

interface ParticleSlot {
  active: boolean;
  life: number;
  maxLife: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
  color: THREE.Color;
}

interface NpcAgent {
  rig: NpcRig;
  points: Vec2[];
  segIdx: number;
  segT: number;
  dir: 1 | -1;
  speed: number;
  walkDist: number;
  hasGift: boolean;
  sideOffset: number;
  x: number;
  z: number;
  yaw: number;
  bumpTimer: number;
  avoidSide: 1 | -1;
  stuckTimer: number;
  hasDog?: boolean;
  dogRig?: DogRig;
  dogX?: number;
  dogZ?: number;
  dogYaw?: number;
  leashLine?: THREE.Line;
}

interface CarAgent {
  rig: CarRig;
  points: Vec2[];
  segLengths: number[];
  totalLength: number;
  dist: number;
  dir: 1 | -1;
  cruiseSpeed: number;
  currentSpeed: number;
  slowTimer: number;
  laneOffset: number;
  oneWay?: boolean;
  x: number;
  z: number;
  yaw: number;
  wheelAngle: number;
}

interface TramAgent {
  rig: TramRig;
  points: Vec2[];
  segLengths: number[];
  totalLength: number;
  dist: number;
  dir: 1 | -1;
  cruiseSpeed: number;
  currentSpeed: number;
  slowTimer: number;
  laneOffset: number;
  oneWay?: boolean;
  x: number;
  z: number;
  yaw: number;
}

interface DolicekPitchSpec {
  cx: number;
  cz: number;
  yaw: number;
  halfW: number;
  halfD: number;
  worldY: number;
  rampLen: number;
}

interface SquirrelAgent {
  rig: SquirrelRig;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  startX: number;
  startZ: number;
  targetX: number;
  targetZ: number;
  yaw: number;
  hopping: boolean;
  timer: number;
  hopDuration: number;
  hopHeight: number;
  phase: number;
}

const PARTICLE_POOL_SIZE = 84;
const PLAYER_RADIUS = 0.72;
const WALK_SPEED = 11.5;
const SPRINT_SPEED = 18.0;
const JUMP_VELOCITY = 13.0;
const GRAVITY = 24.5;

interface BridgeRamp {
  cx: number;
  cz: number;
  yaw: number;
  halfW: number;
  deckNeg: number;
  deckPos: number;
  rampLenNeg: number;
  rampLenPos: number;
  deckY: number; // world Y offset relative to getGroundHeight(x, z)
  deckWorldY: number; // absolute deck surface world Y (prevents uneven bank dipping)
}

// Module-scope reusable scratch objects (zero GC in render loop)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();
const _color = new THREE.Color();

function isSoftwareGlContext(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return true;
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

/**
 * Create a single reusable WebGL context once (never call WEBGL_lose_context on a probe canvas,
 * because Chromium counts forced context loss toward its per-origin WebGL blocker).
 */
function createReusableWebGLContext(
  canvas: HTMLCanvasElement,
  preferAntialias: boolean,
): { context: WebGL2RenderingContext | WebGLRenderingContext; isSoftwareGl: boolean } | null {
  const attempts: Array<{ kind: 'webgl2' | 'webgl'; antialias: boolean }> = [
    { kind: 'webgl2', antialias: preferAntialias },
    ...(preferAntialias ? [{ kind: 'webgl2' as const, antialias: false }] : []),
    { kind: 'webgl', antialias: false },
  ];
  for (const a of attempts) {
    try {
      const ctx = canvas.getContext(a.kind, {
        antialias: a.antialias,
        preserveDrawingBuffer: false,
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: false,
      }) as WebGL2RenderingContext | WebGLRenderingContext | null;
      if (ctx && !ctx.isContextLost()) {
        return { context: ctx, isSoftwareGl: isSoftwareGlContext(ctx) };
      }
    } catch {
      // Try next context tier
    }
  }
  return null;
}

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Branchless O(1) angle wrap into [-PI, PI] (safe even against huge or non-finite inputs). */
function wrapAngle(a: number): number {
  if (!Number.isFinite(a)) return 0;
  return Math.atan2(Math.sin(a), Math.cos(a));
}

const LOW_MEMORY_STORAGE_KEY = 'samovka_low_memory_mode';

function readLowMemoryFlag(): boolean {
  try {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem(LOW_MEMORY_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistLowMemoryFlag(enabled: boolean): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      if (enabled) sessionStorage.setItem(LOW_MEMORY_STORAGE_KEY, '1');
      else sessionStorage.removeItem(LOW_MEMORY_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in private mode / restricted iframes
  }
}

const _cullBox = new THREE.Box3();
const _cullCenter = new THREE.Vector3();
const _cullSize = new THREE.Vector3();

/** Attach a uniform linear vertex color attribute so merged building meshes keep individual OSM tints in one draw call. */
function paintVertexColor(geo: THREE.BufferGeometry, hexColor: number): void {
  const count = geo.attributes.position.count;
  const col = new THREE.Color(hexColor);
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    arr[i * 3] = col.r;
    arr[i * 3 + 1] = col.g;
    arr[i * 3 + 2] = col.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
}

/** Ensure consistent CCW ring winding in 2D (x, z) so outward normals face out. */
function orderPolygonCCW(poly: Vec2[]): Vec2[] {
  let signed = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    signed += a.x * b.z - b.x * a.z;
  }
  return signed > 0 ? poly.slice().reverse() : poly.slice();
}

/**
 * Build realistic Prague building wall + deep slope foundation skirt + sculpted 3D roof
 * matching the exact building footprint polygon and terrain elevation.
 */
function buildBuildingGeometries(b: BuildingFootprint): {
  wallGeo: THREE.BufferGeometry;
  roofGeo: THREE.BufferGeometry;
  roofSnowGeo: THREE.BufferGeometry | null;
  isCupola: boolean;
} {
  const ordered = orderPolygonCCW(b.polygon);

  // Sample terrain elevation at polygon corners so buildings anchor solidly into slopes
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < ordered.length; i++) {
    const y = getGroundHeight(ordered[i].x, ordered[i].z);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const avgGround = (minY + maxY) * 0.5;
  const minH = b.minHeight ?? 0;
  // Upper building:part volumes start cleanly at min_height; ground-level buildings sink a deep 5m skirt into slopes
  const baseY = minH > 0.05 ? avgGround + minH - 0.12 : minY - 5.0;
  const eaveY = avgGround + b.height;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const vRepeats = 1.0;

  for (let i = 0; i < ordered.length; i++) {
    const a = ordered[i];
    const c = ordered[(i + 1) % ordered.length];
    const dx = c.x - a.x;
    const dz = c.z - a.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;

    const nx = -dz / len;
    const nz = dx / len;
    const uMax = Math.max(0.5, len / 10.5);
    // Micro-offset building:part walls outward so coplanar part/parent edges never Z-fight
    const partOffset = b.isPart ? 0.07 : 0;
    const ox = nx * partOffset;
    const oz = nz * partOffset;

    const base = positions.length / 3;
    positions.push(
      a.x + ox, baseY, a.z + oz,
      c.x + ox, baseY, c.z + oz,
      c.x + ox, eaveY, c.z + oz,
      a.x + ox, eaveY, a.z + oz,
    );
    normals.push(
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz,
      nx, 0, nz,
    );
    // Crisp 0..1 vertical facade mapping (ground-floor band to roofline cornice, zero ClampToEdge smear)
    uvs.push(0, 0, uMax, 0, uMax, vRepeats, 0, vRepeats);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  const wallGeo = new THREE.BufferGeometry();
  wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  wallGeo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  wallGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  wallGeo.setIndex(indices);

  // Sculpted 3D roof geometry over exact footprint
  const rPos: number[] = [];
  const rIdx: number[] = [];
  const roofOverhang = 0.35;
  const cx = b.centerX;
  const cz = b.centerZ;
  const span = Math.max(b.maxX - b.minX, b.maxZ - b.minZ);
  const overhangRing = ordered.map((p) => {
    const dx = p.x - cx;
    const dz = p.z - cz;
    const d = Math.hypot(dx, dz) || 1;
    return { x: p.x + (dx / d) * roofOverhang, z: p.z + (dz / d) * roofOverhang };
  });

  let roofSnowGeo: THREE.BufferGeometry | null = null;
  let isCupola = false;

  if (b.roofStyle === 'cupola') {
    isCupola = true;
    const peakY = eaveY + Math.min(4.8, Math.max(2.6, span * 0.48));
    // Two-stage curved cupola dome profile
    const midY = eaveY + (peakY - eaveY) * 0.52;
    const midRing = overhangRing.map((p) => ({
      x: cx + (p.x - cx) * 0.58,
      z: cz + (p.z - cz) * 0.58,
    }));
    for (let i = 0; i < overhangRing.length; i++) {
      const j = (i + 1) % overhangRing.length;
      const base = rPos.length / 3;
      rPos.push(
        overhangRing[i].x, eaveY, overhangRing[i].z,
        overhangRing[j].x, eaveY, overhangRing[j].z,
        midRing[j].x, midY, midRing[j].z,
        midRing[i].x, midY, midRing[i].z,
      );
      rIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      const tri = rPos.length / 3;
      rPos.push(
        midRing[i].x, midY, midRing[i].z,
        midRing[j].x, midY, midRing[j].z,
        cx, peakY, cz,
      );
      rIdx.push(tri, tri + 1, tri + 2);
    }
  } else if (b.roofStyle === 'mansard') {
    // Classic Prague Vinohrady/Vršovice mansard roof (steep skirt + flat snow cap)
    const mansardH = Math.min(2.6, Math.max(1.5, b.height * 0.22));
    const topY = eaveY + mansardH;
    const insetRing = overhangRing.map((p) => ({
      x: cx + (p.x - cx) * 0.72,
      z: cz + (p.z - cz) * 0.72,
    }));
    for (let i = 0; i < overhangRing.length; i++) {
      const j = (i + 1) % overhangRing.length;
      const base = rPos.length / 3;
      rPos.push(
        overhangRing[i].x, eaveY, overhangRing[i].z,
        overhangRing[j].x, eaveY, overhangRing[j].z,
        insetRing[j].x, topY, insetRing[j].z,
        insetRing[i].x, topY, insetRing[i].z,
      );
      rIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const shape = new THREE.Shape();
    insetRing.forEach((p, idx) => {
      if (idx === 0) shape.moveTo(p.x, -p.z);
      else shape.lineTo(p.x, -p.z);
    });
    shape.closePath();
    roofSnowGeo = new THREE.ShapeGeometry(shape);
    roofSnowGeo.rotateX(-Math.PI / 2);
    roofSnowGeo.translate(0, topY + 0.1, 0);
  } else if (b.roofStyle === 'hipped' || b.roofStyle === 'gabled') {
    const ridgeH = Math.min(3.4, Math.max(1.8, Math.min(b.maxX - b.minX, b.maxZ - b.minZ) * 0.24));
    const topY = eaveY + ridgeH;
    const w = b.maxX - b.minX;
    const d = b.maxZ - b.minZ;
    // Slight ridge inset along the longer axis for believable Prague rooflines
    const ridgeScaleX = w > d * 1.15 ? 0.42 : 0.12;
    const ridgeScaleZ = d > w * 1.15 ? 0.42 : 0.12;
    const innerRing = overhangRing.map((p) => ({
      x: cx + (p.x - cx) * ridgeScaleX,
      z: cz + (p.z - cz) * ridgeScaleZ,
    }));

    for (let i = 0; i < overhangRing.length; i++) {
      const j = (i + 1) % overhangRing.length;
      const base = rPos.length / 3;
      rPos.push(
        overhangRing[i].x, eaveY, overhangRing[i].z,
        overhangRing[j].x, eaveY, overhangRing[j].z,
        innerRing[j].x, topY, innerRing[j].z,
        innerRing[i].x, topY, innerRing[i].z,
      );
      rIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }

    // Add gentle snow patch on the upper crest for winter mood
    const shape = new THREE.Shape();
    const snowRing = overhangRing.map((p) => ({
      x: cx + (p.x - cx) * 0.52,
      z: cz + (p.z - cz) * 0.52,
    }));
    snowRing.forEach((p, idx) => {
      if (idx === 0) shape.moveTo(p.x, -p.z);
      else shape.lineTo(p.x, -p.z);
    });
    shape.closePath();
    roofSnowGeo = new THREE.ShapeGeometry(shape);
    roofSnowGeo.rotateX(-Math.PI / 2);
    roofSnowGeo.translate(0, eaveY + ridgeH * 0.58, 0);
  } else {
    // Flat roof with subtle snowy cap
    const shape = new THREE.Shape();
    ordered.forEach((p, idx) => {
      if (idx === 0) shape.moveTo(p.x, -p.z);
      else shape.lineTo(p.x, -p.z);
    });
    shape.closePath();
    roofSnowGeo = new THREE.ShapeGeometry(shape);
    roofSnowGeo.rotateX(-Math.PI / 2);
    roofSnowGeo.translate(0, eaveY + 0.16, 0);
    // Tiny parapet rim
    for (let i = 0; i < overhangRing.length; i++) {
      const j = (i + 1) % overhangRing.length;
      const base = rPos.length / 3;
      rPos.push(
        overhangRing[i].x, eaveY, overhangRing[i].z,
        overhangRing[j].x, eaveY, overhangRing[j].z,
        overhangRing[j].x, eaveY + 0.25, overhangRing[j].z,
        overhangRing[i].x, eaveY + 0.25, overhangRing[i].z,
      );
      rIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
  }

  let roofGeo = new THREE.BufferGeometry();
  roofGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
  roofGeo.setIndex(rIdx);
  // Convert to non-indexed for crisp faceted roof shading & matching mergeGeometries attributes
  const nonIndexed = roofGeo.toNonIndexed();
  roofGeo.dispose();
  nonIndexed.computeVertexNormals();
  roofGeo = nonIndexed;

  return {
    wallGeo,
    roofGeo,
    roofSnowGeo,
    isCupola,
  };
}

/** Build a terrain-draped ribbon geometry subdivided along road segments so paths hug hillsides cleanly. */
function buildDrapedRoadGeometry(road: RoadPath, yOffset: number): THREE.BufferGeometry | null {
  const pts = road.points;
  if (pts.length < 2) return null;
  const hw = road.width * 0.5;

  // Subdivide long segments slightly so ribbons hug terrain slopes cleanly
  const dense: Vec2[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const segLen = Math.hypot(b.x - a.x, b.z - a.z);
    if (segLen < 0.08) continue;
    const steps = Math.max(1, Math.ceil(segLen / 6.0));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      dense.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
    }
  }
  if (dense.length < 2) return null;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  let dist = 0;
  for (let i = 0; i < dense.length; i++) {
    const curr = dense[i];
    if (i > 0) dist += Math.hypot(curr.x - dense[i - 1].x, curr.z - dense[i - 1].z);

    // Average incoming & outgoing normals for smooth continuous ribbon corners
    let nx = 0;
    let nz = 0;
    if (i > 0) {
      const dx = curr.x - dense[i - 1].x;
      const dz = curr.z - dense[i - 1].z;
      const l = Math.hypot(dx, dz) || 1;
      nx += -dz / l;
      nz += dx / l;
    }
    if (i < dense.length - 1) {
      const dx = dense[i + 1].x - curr.x;
      const dz = dense[i + 1].z - curr.z;
      const l = Math.hypot(dx, dz) || 1;
      nx += -dz / l;
      nz += dx / l;
    }
    const nl = Math.hypot(nx, nz) || 1;
    nx = (nx / nl) * hw;
    nz = (nz / nl) * hw;

    const yL = getGroundHeight(curr.x + nx, curr.z + nz) + yOffset;
    const yR = getGroundHeight(curr.x - nx, curr.z - nz) + yOffset;
    const v = dist / 8;

    positions.push(curr.x + nx, yL, curr.z + nz, curr.x - nx, yR, curr.z - nz);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, v, 1, v);

    if (i < dense.length - 1) {
      const b = i * 2;
      indices.push(b, b + 3, b + 1, b, b + 2, b + 3);
    }
  }

  if (indices.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface EngineContextLossInfo {
  contextLostCount: number;
  lowMemoryMode: boolean;
}

export interface EngineDiagnostics {
  fps: number;
  targetFps: number;
  drawCalls: number;
  triangles: number;
  meshes: number;
  geometries: number;
  textures: number;
  contextLostCount: number;
  lowMemoryMode: boolean;
  culledGroups: number;
  totalGroups: number;
}

export interface EngineRecoverySnapshot {
  lowMemoryMode: boolean;
  contextLostCount: number;
  phase: GamePhase;
  playerX: number;
  playerZ: number;
  playerY: number;
  playerYaw: number;
  camYaw: number;
  camPitch: number;
  selectedCharacterId: CharacterId;
  cookiesCollected: number;
  questState: QuestState | null;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onMinimapData: (data: MinimapData) => void;
  onContextLost?: (lost: boolean, info?: EngineContextLossInfo) => void;
  onContextRestored?: () => void;
}

export class PragueChristmasEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextureSet;
  private audio = new WinterAudio();
  private isSoftwareGl: boolean;
  private isMobile: boolean;

  private terrainMesh: THREE.Mesh | null = null;
  private skyMesh: THREE.Mesh | null = null;
  private mapGroup = new THREE.Group();
  private questGroup = new THREE.Group();
  private mapData!: PragueMapData;
  private grid!: SpatialGrid;
  private propColliders: CircleCollider[] = [];
  private propGrid: CircleSpatialGrid = buildCircleGrid([]);
  private platformColliders: PlatformCollider[] = [];
  private platformGrid: PlatformSpatialGrid = buildPlatformGrid([]);
  private bridgeRamps: BridgeRamp[] = [];
  private dolicekPitch: DolicekPitchSpec | null = null;
  private questState!: QuestState;

  private playerRig!: PlayerRig;
  private selectedCharacterId: CharacterId = DEFAULT_CHARACTER_ID;
  private treeRig!: ChristmasTreeRig;
  private treeSpot: Vec2 = { x: 0, z: 0 };
  private giftRigs = new Map<string, GiftRig>();
  private miaRig: MiaRig | null = null;
  private dinnerRig: DinnerBeaconRig | null = null;
  private alzaboxMeshes: THREE.Group[] = [];
  private npcAgents: NpcAgent[] = [];
  private squirrels: SquirrelAgent[] = [];
  private cars: CarAgent[] = [];
  private trams: TramAgent[] = [];
  private cookies: CookiePoint[] = [];
  private cookieRigs: CookieRig[] = [];
  private bonusCookies: Array<{
    x: number;
    z: number;
    worldY: number;
    rig: CookieRig;
    phase: number;
    collected: boolean;
  }> = [];
  private cookiesCollected = 0;
  private sprintState = createSprintState();
  private iceRinks: Array<{ spec: IceRinkSpec; rig: IceRinkRig; worldY: number; tracks: ArcLengthTrack[] }> = [];
  private soccerBallState: SoccerBallState = createSoccerBallState();
  private soccerBallMesh: THREE.Mesh | null = null;
  private playerVelX = 0;
  private playerVelZ = 0;
  private vineyardPolys: Vec2[][] = [];
  private stairsAy = 0;
  private stairsBy = 0;
  private knockbackVx = 0;
  private knockbackVz = 0;
  private carHitCooldown = 0;
  private npcBumpSoundCooldown = 0;

  // Shared GPU sightline occlusion uniforms (Bayer 4x4 see-through cutout when buildings block player)
  private occUniforms = {
    uOccCamPos: { value: new THREE.Vector3() },
    uOccPlayerPos: { value: new THREE.Vector3() },
    uOccActive: { value: 0.0 },
  };

  // Capped dynamic point lights for smooth mobile FPS (max 5 total)
  private keyLight!: THREE.DirectionalLight;
  private playerLight!: THREE.PointLight;
  private treeLight!: THREE.PointLight;
  private dynamicLanternLights: THREE.PointLight[] = [];

  // Snowfall points
  private snowPoints!: THREE.Points;
  private snowGeo!: THREE.BufferGeometry;
  private snowCount: number;
  private snowSpeeds!: Float32Array;

  // Pooled zero-GC sparkle particles
  private particleMesh!: THREE.InstancedMesh;
  private particles: ParticleSlot[] = [];
  private particleCursor = 0;

  // Game & player state
  private phase: GamePhase = 'title';
  private cutsceneActive = false;
  private mapOpen = false;
  private osmLoading = false;
  private playerX = 0;
  private playerY = 0; // height above local terrain groundHeight(playerX, playerZ)
  private playerZ = 0;
  private playerVy = 0;
  private onGround = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private playerYaw = 0;
  private walkDist = 0;
  private nextFootstepDist = 2.0;
  private squashY = 1;
  private squashVel = 0;

  // Camera state
  private camYaw = Math.PI;
  private camPitch = 0.42;
  private camPos = new THREE.Vector3();
  private camTarget = new THREE.Vector3();
  private titleAngle = 0.65;
  private shakeTrauma = 0;

  // Controls
  private keys = new Set<string>();
  private joyX = 0;
  private joyY = 0;
  private draggingCam = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private timeSinceManualOrbit = 10.0;

  // Toast feedback
  private toastText: string | null = null;
  private toastTimer = 0;

  // Loop & lifecycle
  private frameId = 0;
  private lastTime = 0;
  private lastRenderTime = 0;
  private accumDt = 0;
  private loopPausedForHidden = false;
  private loopPausedForContextLoss = false;
  private contextLostTimer: number | null = null;
  private lowMemoryMode = false;
  private contextLostCount = 0;
  private sceneDisposed = false;
  private envTexture: THREE.Texture | null = null;
  private sharedTextureSet = new Set<THREE.Texture>();
  private cullableGroups: { group: THREE.Group; cx: number; cz: number; radius: number }[] = [];
  private chunkCullTimer = 0;
  private chunkCullRadius = 360;
  private culledGroupCount = 0;
  private sceneMeshCount = 0;
  private currentFps = 0;
  private fpsSampleFrames = 0;
  private fpsSampleStartMs = 0;
  private lastShadowCellKey: string | null = null;
  private lastShadowBakeMs = 0;
  private shadowCellSizeMeters = 32;
  private lastValidPlayerX = 0;
  private lastValidPlayerZ = 0;
  private lastValidPlayerY = 0;
  private lastCanvasW = 0;
  private lastCanvasH = 0;
  private hudEmitTimer = 0;
  private disposed = false;
  private abortController = new AbortController();
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    container: HTMLElement,
    callbacks: EngineCallbacks,
    autostart = false,
    recovery?: EngineRecoverySnapshot,
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.isMobile = window.innerWidth <= 900 || 'ontouchstart' in window;
    this.lowMemoryMode = recovery?.lowMemoryMode ?? readLowMemoryFlag();
    this.contextLostCount = recovery?.contextLostCount ?? 0;
    if (recovery?.selectedCharacterId) {
      this.selectedCharacterId = recovery.selectedCharacterId;
    }

    // 1. Create ONE canvas & WebGL context directly (no throwaway probe canvas / loseContext call!)
    const canvas = document.createElement('canvas');
    const probed = createReusableWebGLContext(canvas, !this.isMobile && !this.lowMemoryMode);
    if (!probed) {
      throw new Error('Nepodařilo se vytvořit grafický kontext WebGL. Zkuste stránku znovu načíst.');
    }
    this.isSoftwareGl = probed.isSoftwareGl;
    const initPerf = getPerformanceProfile({
      isMobile: this.isMobile,
      isSoftwareGl: this.isSoftwareGl,
      devicePixelRatio: window.devicePixelRatio || 1,
      phase: recovery?.phase ?? (autostart ? 'playing' : 'title'),
      lowMemoryMode: this.lowMemoryMode,
    });
    this.snowCount = initPerf.snowCount;
    this.shadowCellSizeMeters = initPerf.shadowCellSizeMeters;
    this.chunkCullRadius = initPerf.chunkCullRadius;

    // Renderer configured for low power, preserveDrawingBuffer:false, strict DPR cap (<=1 mobile/Safe Mode, <=1.25 PC)
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      context: probed.context,
      antialias: initPerf.antialias,
      preserveDrawingBuffer: false,
      powerPreference: 'low-power',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    this.renderer.setPixelRatio(initPerf.pixelRatio);
    this.renderer.shadowMap.enabled = initPerf.shadowsEnabled;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.type = this.isMobile ? THREE.BasicShadowMap : THREE.PCFShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.tabIndex = 0;
    container.appendChild(canvas);

    // 2. Scene, sky & atmospheric Bohemian blue-hour twilight fog (tightened on mobile / Safe Mode)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x18253e);
    this.scene.fog = new THREE.FogExp2(0x18253e, initPerf.fogDensity);

    // 3. Camera
    const aspect = (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight);
    // Raise near plane from 0.4 → 1.15 for ~3× sharper depth buffer precision and zero building shimmer
    this.camera = new THREE.PerspectiveCamera(56, aspect, 1.15, initPerf.cameraFar);

    // 4. Studio environment reflections via PMREM + RoomEnvironment (skipped in Safe Mode / Software GL to save VRAM)
    if (initPerf.useEnvironmentMap) {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const roomEnv = new RoomEnvironment();
      const rt = pmrem.fromScene(roomEnv, 0.04);
      this.envTexture = rt.texture;
      this.scene.environment = this.envTexture;
      this.scene.environmentIntensity = 0.24;
      roomEnv.dispose();
      pmrem.dispose();
    }

    // 5. Procedural textures (capped anisotropy & simplified filtering in Safe Mode)
    this.textures = createProceduralTextures(
      Math.min(this.renderer.capabilities.getMaxAnisotropy(), initPerf.maxAnisotropy),
      this.lowMemoryMode,
    );
    this.sharedTextureSet = new Set<THREE.Texture>([
      ...this.textures.facades,
      ...this.textures.facadeEmissive,
      this.textures.snowGround,
      this.textures.snowBump,
      this.textures.roadAlbedo,
      this.textures.parkPath,
      this.textures.stoneWall,
      this.textures.waterAlbedo,
      this.textures.warmGlow,
      this.textures.contactShadow,
      this.textures.snowflake,
      this.textures.skyGradient,
    ]);

    // Sky gradient dome (radius fits cleanly inside camera.far)
    const skyRadius = Math.max(120, initPerf.cameraFar - 25);
    const skyGeo = new THREE.SphereGeometry(skyRadius, this.lowMemoryMode ? 12 : 20, this.lowMemoryMode ? 8 : 14);
    const skyMat = new THREE.MeshBasicMaterial({
      map: this.textures.skyGradient,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);

    // 6. Lighting rig (strictly budgeted on mobile & Safe Mode)
    const hemi = new THREE.HemisphereLight(0x6483b8, 0x222f46, this.lowMemoryMode ? 0.78 : 0.66);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xc8daff, 0.72);
    this.keyLight.position.set(55, 92, 42);
    this.keyLight.castShadow = initPerf.shadowsEnabled;
    this.keyLight.shadow.mapSize.width = initPerf.shadowMapSize;
    this.keyLight.shadow.mapSize.height = initPerf.shadowMapSize;
    const d = 60;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.camera.near = 15;
    this.keyLight.shadow.camera.far = 230;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    const rimLight = new THREE.DirectionalLight(0x5272ad, 0.36);
    rimLight.position.set(-60, 48, -55);
    this.scene.add(rimLight);

    this.playerLight = new THREE.PointLight(0xffc76e, 18, 28, 1.45);
    this.treeLight = new THREE.PointLight(0xffbf52, 44, 58, 1.35);
    this.scene.add(this.playerLight, this.treeLight);

    // Budgeted dynamic quest lights (2 desktop, 1 mobile, 0 Safe Mode)
    for (let i = 0; i < initPerf.maxDynamicLanternLights; i++) {
      const pl = new THREE.PointLight(0xffbf54, 0, 30, 1.4);
      this.dynamicLanternLights.push(pl);
      this.scene.add(pl);
    }

    // 7. Add map, quest, player, snow, particles
    this.scene.add(this.mapGroup);
    this.scene.add(this.questGroup);

    this.playerRig = createPlayerCharacter(
      this.textures.contactShadow,
      this.textures.warmGlow,
      this.selectedCharacterId,
    );
    this.scene.add(this.playerRig.root);

    this.initSnowfall();
    this.initParticlePool();

    // 8. Instant procedural Vršovice & Grébovka map load (0ms blank screen)
    const initialMap = buildProceduralPragueMap();
    this.applyMapData(initialMap, true);

    if (recovery) {
      if (recovery.questState) {
        this.questState = {
          ...recovery.questState,
          mia: { ...recovery.questState.mia },
          dinner: { ...recovery.questState.dinner },
          gifts: recovery.questState.gifts.map((g) => ({ ...g })),
        };
        if (this.miaRig) this.miaRig.group.visible = !this.questState.mia.completed;
        this.questState.gifts.forEach((g) => {
          const rig = this.giftRigs.get(g.id);
          if (rig) rig.group.visible = !g.completed;
        });
        if (this.dinnerRig) this.dinnerRig.group.visible = isDinnerUnlocked(this.questState);
      }
      this.cookiesCollected = recovery.cookiesCollected;
      this.playerX = Number.isFinite(recovery.playerX) ? recovery.playerX : this.playerX;
      this.playerZ = Number.isFinite(recovery.playerZ) ? recovery.playerZ : this.playerZ;
      this.playerY = Number.isFinite(recovery.playerY) ? recovery.playerY : 0;
      this.playerYaw = wrapAngle(recovery.playerYaw);
      this.camYaw = wrapAngle(recovery.camYaw);
      this.camPitch = THREE.MathUtils.clamp(recovery.camPitch, 0.22, 0.85);
      this.snapCameraToPlayer();
      this.setPhase(recovery.phase === 'paused' ? 'playing' : recovery.phase);
    } else if (autostart) {
      this.startGame();
    } else {
      this.setPhase('title');
    }

    // 9. Compile shaders once on GPU devices (skipped in Safe Mode to avoid upfront peak spike)
    if (!this.isSoftwareGl && !this.lowMemoryMode) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.updateChunkCulling(true);
    this.sceneMeshCount = this.countSceneMeshes();

    // 10. Event listeners
    this.bindEvents();

    // 11. Start animation loop (exact AWS Terrarium z=14 snapshot already loaded!)
    this.lastTime = performance.now();
    this.tick();

    // 12. Refresh with live AWS Terrain Tiles (Terrarium z=14) PNG if reachable in browser
    void loadTerrariumHeightmap().then((updated) => {
      if (updated && !this.disposed && this.mapData) {
        this.applyMapData(this.mapData, false);
        this.snapCameraToPlayer();
      }
    });
  }

  /** Build the real-relief Praha 2 heightmap terrain with vertex-colored park meadows & Grébovka vineyard. */
  private rebuildTerrain(mapData: PragueMapData): void {
    if (this.terrainMesh) {
      this.scene.remove(this.terrainMesh);
      this.terrainMesh.geometry.dispose();
      (this.terrainMesh.material as THREE.Material).dispose();
      this.terrainMesh = null;
    }

    const segs = this.lowMemoryMode ? 64 : 96;
    const geo = new THREE.PlaneGeometry(860, 860, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const maxTerrainH = Math.max(12, getTerrainMaxHeight());

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      const vy = getTerrainHeight(vx, vz);
      pos.setY(i, vy);

      // Subtle tinting: park snow slightly cooler sage-blue, vineyard slope warmer dusky brown-snow
      let r = 0.88;
      let g = 0.92;
      let b = 0.99;

      for (let pIdx = 0; pIdx < mapData.parks.length; pIdx++) {
        const p = mapData.parks[pIdx];
        if (pointInPolygon(vx, vz, p.polygon)) {
          if (p.kind === 'vineyard') {
            r = 0.72;
            g = 0.74;
            b = 0.76;
          } else if (p.kind === 'wood') {
            r = 0.64;
            g = 0.74;
            b = 0.78;
          } else {
            r = 0.74;
            g = 0.83;
            b = 0.88;
          }
        }
      }

      // Subtle elevation shading normalized to Y=0 (Botič valley) .. maxTerrainH (Vinohrady ridge)
      const elevTint = THREE.MathUtils.clamp(0.84 + (vy / maxTerrainH) * 0.24, 0.84, 1.08);
      colors[i * 3] = Math.min(1, r * elevTint);
      colors[i * 3 + 1] = Math.min(1, g * elevTint);
      colors[i * 3 + 2] = Math.min(1, b * elevTint);
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      map: this.textures.snowGround,
      bumpMap: this.lowMemoryMode ? null : this.textures.snowBump,
      bumpScale: this.lowMemoryMode ? 0 : 0.3,
      roughness: 0.92,
      metalness: 0.0,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    this.terrainMesh = mesh;
    this.scene.add(mesh);
  }

  private initSnowfall(): void {
    this.snowGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.snowCount * 3);
    this.snowSpeeds = new Float32Array(this.snowCount);
    for (let i = 0; i < this.snowCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 110;
      positions[i * 3 + 1] = Math.random() * 44;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 110;
      this.snowSpeeds[i] = 2.6 + Math.random() * 3.4;
    }
    this.snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.55,
      map: this.textures.snowflake,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      color: 0xffffff,
    });
    this.snowPoints = new THREE.Points(this.snowGeo, snowMat);
    this.snowPoints.frustumCulled = false;
    this.scene.add(this.snowPoints);
  }

  private initParticlePool(): void {
    const geo = new THREE.OctahedronGeometry(0.18, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.particleMesh = new THREE.InstancedMesh(geo, mat, PARTICLE_POOL_SIZE);
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.frustumCulled = false;

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 1,
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        scale: 0,
        color: new THREE.Color(0xffd870),
      });
      _mat4.makeTranslation(0, -50, 0);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, _color.setHex(0xffd870));
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.particleMesh);
  }

  private spawnBurst(x: number, y: number, z: number, hexColor: number, count = 18): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 2.6 + Math.random() * 4.5;
      slot.active = true;
      slot.life = 0;
      slot.maxLife = 0.65 + Math.random() * 0.55;
      slot.x = x;
      slot.y = y;
      slot.z = z;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = 3.8 + Math.random() * 4.8;
      slot.vz = Math.sin(angle) * speed;
      slot.scale = 0.8 + Math.random() * 0.9;
      slot.color.setHex(hexColor);
    }
  }

  private disposeMaterialWithTextures(mat: THREE.Material): void {
    const anyMat = mat as THREE.MeshStandardMaterial & {
      map?: THREE.Texture | null;
      emissiveMap?: THREE.Texture | null;
      bumpMap?: THREE.Texture | null;
      normalMap?: THREE.Texture | null;
      roughnessMap?: THREE.Texture | null;
    };
    const maps = [anyMat.map, anyMat.emissiveMap, anyMat.bumpMap, anyMat.normalMap, anyMat.roughnessMap];
    for (let i = 0; i < maps.length; i++) {
      const tex = maps[i];
      if (tex && !this.sharedTextureSet.has(tex)) {
        tex.dispose();
      }
    }
    mat.dispose();
  }

  private clearGroup(group: THREE.Group): void {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => this.disposeMaterialWithTextures(m));
        else if (mat && typeof (mat as THREE.Material).dispose === 'function') {
          this.disposeMaterialWithTextures(mat);
        }
      });
    }
  }

  private countSceneMeshes(): number {
    let count = 0;
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) count++;
    });
    return count;
  }

  private updateChunkCulling(force = false): void {
    if (this.cullableGroups.length === 0) {
      this.culledGroupCount = 0;
      return;
    }
    if (!force && this.chunkCullTimer > 0) return;
    this.chunkCullTimer = 0.25;
    const focusX = this.phase === 'title' ? this.treeSpot.x : this.playerX;
    const focusZ = this.phase === 'title' ? this.treeSpot.z : this.playerZ;
    let culled = 0;
    for (let i = 0; i < this.cullableGroups.length; i++) {
      const entry = this.cullableGroups[i];
      const hide = shouldCullChunk(entry.cx, entry.cz, entry.radius, focusX, focusZ, this.chunkCullRadius);
      if (entry.group.visible === hide) {
        entry.group.visible = !hide;
      }
      if (hide) culled++;
    }
    this.culledGroupCount = culled;
  }

  /** Inject GPU Bayer 4x4 see-through cutout into buildings, trees, and props blocking the camera→player sightline. */
  private applyOcclusionFade(mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
    mat.customProgramCacheKey = () => 'prague-occ-fade-v2';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uOccCamPos = this.occUniforms.uOccCamPos;
      shader.uniforms.uOccPlayerPos = this.occUniforms.uOccPlayerPos;
      shader.uniforms.uOccActive = this.occUniforms.uOccActive;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vOccWorldPos;',
        )
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
vec4 occWp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  occWp = instanceMatrix * occWp;
#endif
vOccWorldPos = (modelMatrix * occWp).xyz;`,
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform vec3 uOccCamPos;
uniform vec3 uOccPlayerPos;
uniform float uOccActive;
varying vec3 vOccWorldPos;`,
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
if (uOccActive > 0.5) {
  vec3 occToFrag = vOccWorldPos - uOccCamPos;
  if (dot(occToFrag, occToFrag) < 1024.0) {
    vec3 occSeg = uOccPlayerPos - uOccCamPos;
    float occLenSq = max(dot(occSeg, occSeg), 0.001);
    float occT = clamp(dot(occToFrag, occSeg) / occLenSq, 0.0, 1.0);
    if (occT > 0.05 && occT < 0.95) {
      vec3 occClosest = uOccCamPos + occSeg * occT;
      float occDist = length(vOccWorldPos - occClosest);
      float occRad = 6.4;
      if (occDist < occRad) {
        float occFade = smoothstep(1.8, occRad, occDist);
        vec2 bp = mod(floor(gl_FragCoord.xy), 4.0);
        float p0 = mod(bp.x + bp.y, 2.0);
        vec2 bp2 = floor(bp * 0.5);
        float p1 = mod(bp2.x + bp2.y, 2.0);
        float bayer = ((p0 * 2.0 + mod(bp.y, 2.0)) * 4.0 + (p1 * 2.0 + mod(bp2.y, 2.0))) / 16.0;
        if (bayer > mix(0.11, 1.0, occFade)) discard;
      }
    }
  }
}`,
        );
    };
    return mat;
  }

  private applyMapData(mapData: PragueMapData, resetPlayer: boolean): void {
    this.mapData = mapData;
    this.lastShadowCellKey = null;
    if (!this.isSoftwareGl && this.renderer.shadowMap.enabled) this.renderer.shadowMap.needsUpdate = true;
    const collisionBuildings = mapData.buildings.filter(
      (b) => !b.isPart && b.id !== 'osm-b-28253095' && !TUNNEL_BUILDING_IDS.has(b.id) && !REMOVED_BUILDING_IDS.has(b.id),
    );
    this.grid = buildSpatialGrid(collisionBuildings, mapData.halfWidth, mapData.halfDepth, 24);
    this.propColliders = [];
    this.platformColliders = [];
    this.vineyardPolys = mapData.parks.filter((p) => p.kind === 'vineyard').map((p) => p.polygon);
    // Solid piers flanking the walk-through tunnels through osm-b-49728101 (two 1F tunnels) and osm-b-390778809 (one 2F tunnel)
    for (const col of buildTunnel49728101Colliders()) this.platformColliders.push(col);
    for (const col of buildTunnel390778809Colliders()) this.platformColliders.push(col);
    // Walk-in wooden gazebo collisions: 4 thin corner posts + 2 jumpable side railings + walkable deck (wide open ends!)
    const gazeboSpec = buildGazeboColliders(
      LANDMARK_PLACEMENTS.gazebo.x,
      LANDMARK_PLACEMENTS.gazebo.z,
      LANDMARK_PLACEMENTS.gazebo.rotY,
      0.42,
    );
    for (const post of gazeboSpec.posts) this.propColliders.push(post);
    for (const rail of gazeboSpec.railings) this.platformColliders.push(rail);
    this.platformColliders.push(gazeboSpec.deck);
    this.bridgeRamps = [];
    this.dolicekPitch = null;
    this.iceRinks = [];
    this.soccerBallMesh = null;
    this.soccerBallState = createSoccerBallState();
    this.bonusCookies = [];
    this.playerVelX = 0;
    this.playerVelZ = 0;
    this.npcAgents = [];
    this.squirrels = [];
    this.cars = [];
    this.trams = [];
    this.knockbackVx = 0;
    this.knockbackVz = 0;
    this.carHitCooldown = 0;

    // 1. Rebuild sloped heightmap terrain with vertex-colored park & vineyard zones
    this.rebuildTerrain(mapData);

    // Clear old meshes & chunk culling list
    this.cullableGroups = [];
    this.culledGroupCount = 0;
    this.clearGroup(this.mapGroup);
    this.clearGroup(this.questGroup);
    this.giftRigs.clear();
    this.miaRig = null;
    this.dinnerRig = null;
    this.alzaboxMeshes = [];

    // 2. Draped roads & park promenades hugging the terrain (2 batched draw calls)
    const roadGeos: THREE.BufferGeometry[] = [];
    const parkPathGeos: THREE.BufferGeometry[] = [];
    for (let ri = 0; ri < mapData.roads.length; ri++) {
      const r = mapData.roads[ri];
      // Widen Vršovická asphalt slightly so center tram tracks and outer car lanes both sit cleanly on road surface
      const roadDef = isVrsovickaRoad(r) ? { ...r, width: Math.max(r.width, VRSOVICKA_ROAD_MIN_WIDTH) } : r;
      // Subtle micro-stagger prevents coplanar Z-fighting flicker where two roads or park paths intersect
      const yOff = (r.kind === 'park' ? 0.142 : 0.1) + (ri % 7) * 0.0018;
      const g = buildDrapedRoadGeometry(roadDef, yOff);
      if (!g) continue;
      if (r.kind === 'park') parkPathGeos.push(g);
      else roadGeos.push(g);
    }
    if (roadGeos.length > 0) {
      const merged = mergeGeometries(roadGeos, false);
      roadGeos.forEach((g) => g.dispose());
      if (merged) {
        const roadMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: this.textures.roadAlbedo,
          roughness: 0.78,
          metalness: 0.06,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
        const m = new THREE.Mesh(merged, roadMat);
        m.receiveShadow = true;
        this.mapGroup.add(m);
      }
    }
    if (parkPathGeos.length > 0) {
      const merged = mergeGeometries(parkPathGeos, false);
      parkPathGeos.forEach((g) => g.dispose());
      if (merged) {
        const pathMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: this.textures.parkPath,
          roughness: 0.9,
          metalness: 0.0,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
        const m = new THREE.Mesh(merged, pathMat);
        m.receiveShadow = true;
        this.mapGroup.add(m);
      }
    }

    // 2b. Detailed Botič river channel (exact real OSM path: animated winter water + stone embankments + road bridges)
    this.buildBoticRiver(mapData);

    // 3. Realistic Prague buildings (9 facade archetypes + per-building OSM wall/roof colors + copper patina + chimneys)
    const wallBuckets: THREE.BufferGeometry[][] = [[], [], [], [], [], [], [], [], []];
    const mainRoofGeos: THREE.BufferGeometry[] = [];
    const cupolaRoofGeos: THREE.BufferGeometry[] = [];
    const snowRoofGeos: THREE.BufferGeometry[] = [];
    const chimneyGeos: THREE.BufferGeometry[] = [];

    const applyGroupOcclusion = (grp: THREE.Group) => {
      grp.updateMatrixWorld(true);
      grp.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.material instanceof THREE.MeshStandardMaterial) {
            this.applyOcclusionFade(child.material);
          }
          // Small decorative trims/frames/sills/signs don't need to re-rasterize into the shadow map
          if (child.castShadow && child.geometry) {
            if (!child.geometry.boundingSphere) child.geometry.computeBoundingSphere();
            if ((child.geometry.boundingSphere?.radius ?? 2) < 1.8) {
              child.castShadow = false;
            }
          }
        }
        // Freeze static landmark transforms to eliminate thousands of per-frame matrix multiplications
        child.matrixAutoUpdate = false;
        child.matrixWorldAutoUpdate = false;
      });
      // Register group for distance/chunk culling around the player (cuts mobile draw calls dramatically)
      _cullBox.setFromObject(grp);
      if (!_cullBox.isEmpty()) {
        _cullBox.getCenter(_cullCenter);
        _cullBox.getSize(_cullSize);
        const radius = Math.hypot(_cullSize.x, _cullSize.z) * 0.5;
        this.cullableGroups.push({ group: grp, cx: _cullCenter.x, cz: _cullCenter.z, radius });
      }
    };

    for (let bi = 0; bi < mapData.buildings.length; bi++) {
      const b = mapData.buildings[bi];
      if (REPLACED_PART_IDS.has(b.id) || REMOVED_BUILDING_IDS.has(b.id)) continue;

      if (CUSTOM_LANDMARK_IDS.has(b.id)) {
        if (b.id === 'osm-b-33755862') {
          // Kostel sv. Mikuláše (50.0693484, 14.4519849)
          const p = LANDMARK_PLACEMENTS.church;
          const group = createStNicholasChurch();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-32609520') {
          // Vršovický zámeček / Rangherka (50.0698901, 14.4523178)
          const p = LANDMARK_PLACEMENTS.chateau;
          const group = createVrsovickyZamek();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-28253095') {
          // Walk-in wooden gazebo (50.0686606, 14.4443373) — deck raised +0.42 m above center so player walks inside smoothly
          const p = LANDMARK_PLACEMENTS.gazebo;
          const group = createWalkInWoodenGazebo();
          const deckCenterY = getGroundHeight(p.x, p.z) + 0.16;
          group.position.set(p.x, deckCenterY, p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-28254108') {
          // Gröbeho vila (50.0692927, 14.4450786)
          const p = LANDMARK_PLACEMENTS.villa;
          const group = createGrobeVilla();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-28254109') {
          // Wooden summer pavilion / Pavilon Grébovka (50.0697091, 14.4456096)
          const p = LANDMARK_PLACEMENTS.pavilion;
          const group = createWoodenSummerPavilion();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49731033') {
          // Football stadium Ďolíček (50.0668548, 14.4536831) leveled cleanly above max pitch corner terrain
          const p = LANDMARK_PLACEMENTS.stadium;
          const cosY = Math.cos(p.rotY);
          const sinY = Math.sin(p.rotY);
          const corners = [
            [-11, -18],
            [11, -18],
            [-11, 18],
            [11, 18],
            [0, 0],
          ];
          let maxCornerY = -Infinity;
          for (const [lx, lz] of corners) {
            const wx = p.x + lx * cosY + lz * sinY;
            const wz = p.z - lx * sinY + lz * cosY;
            const hy = getGroundHeight(wx, wz);
            if (hy > maxCornerY) maxCornerY = hy;
          }
          const group = createDolicekStadium();
          group.position.set(p.x, maxCornerY + 0.14, p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
          // Register exact pitch elevation so player & NPCs walk cleanly ON TOP of the grass turf!
          this.dolicekPitch = {
            cx: p.x,
            cz: p.z,
            yaw: p.rotY,
            halfW: 13.0,
            halfD: 19.8,
            worldY: maxCornerY + 0.42,
            rampLen: 3.4,
          };
        } else if (b.id === 'osm-b-49728052') {
          // Benzínka (50.0666141, 14.4456405)
          const p = LANDMARK_PLACEMENTS.gasStation;
          const group = createGasStation();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49728053') {
          // 1-story car wash (50.0666874, 14.4453385)
          const p = LANDMARK_PLACEMENTS.carWash;
          const group = createCarWash();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-332114426') {
          // Nemocnice Vršovice (50.0677717, 14.4478364)
          const p = LANDMARK_PLACEMENTS.hospital;
          const group = createVrsoviceHospital();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49728108') {
          // 2-story concrete cube with giant Bitcoin logo facing Grébovka (50.0681327, 14.4490637)
          const p = LANDMARK_PLACEMENTS.bitcoinCube;
          const group = createBitcoinConcreteCube();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-28254250') {
          // Dolní Landhauska (50.0684442, 14.4473573)
          const p = LANDMARK_PLACEMENTS.landhauska;
          const group = createDolniLandhauska();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-341324473') {
          // Grotta artificial cave in Grébovka (50.0700879, 14.4433112)
          const p = LANDMARK_PLACEMENTS.grotta;
          const group = createGrottaCave();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49728038') {
          // Socialist winter stadium Hasa complex (50.0672587, 14.4458585)
          const p = LANDMARK_PLACEMENTS.hasa;
          const group = createHasaIceStadium();
          group.position.set(p.x, getGroundHeight(p.x, p.z), p.z);
          group.rotation.y = p.rotY;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-866452144') {
          // 1-story house with gray roof (50.0705607, 14.4449153) preserving real OSM footprint
          const group = createOneStoryGrayRoofHouse(b.polygon, b.centerX, b.centerZ);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-332112908') {
          // Second Nemocnice Vršovice building with flat gray roof (50.0672971, 14.4478989)
          const group = createHospitalFlatGrayBuilding(b.polygon, b.centerX, b.centerZ);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-905787085') {
          // Luxury 2-story villa with flat roof (50.0688678, 14.4495579)
          const group = createLuxuryFlatRoofVilla(b.polygon, b.centerX, b.centerZ);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (
          b.id === 'osm-b-204989834' ||
          b.id === 'osm-b-204989795' ||
          b.id === 'osm-b-204989895' ||
          b.id === 'osm-b-373891284'
        ) {
          // Simple 1-story gray concrete cubes preserving exact OSM footprints
          const group = createConcreteCubeFromPolygon(b.polygon, b.centerX, b.centerZ);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49728101') {
          // Long apartment block with two 1-floor-high walk-through tunnels (x=13.40 & x=33.21)
          const baseY = Math.min(getGroundHeight(13.4, 88.8), getGroundHeight(33.21, 88.8));
          const group = createTunnelBuilding49728101(baseY);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-390778809') {
          // Angled apartment block with one 2-floor-high (6.6 m) walk-through tunnel
          const group = createTunnelBuilding390778809();
          group.position.set(13.42, getGroundHeight(13.42, 29.32), 29.32);
          group.rotation.y = 0.236;
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49723933') {
          // 1-story family house with bronze plaque "Smolenská 10"
          const group = createSmolenska10House(b.polygon, b.centerX, b.centerZ);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49728040') {
          // Modern 4-story building with flat bronze roof, green glazed balconies & ground-floor LIDL supermarket
          const group = createLidlModernBuilding(b.polygon, b.centerX, b.centerZ);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49723942') {
          // Upgraded "Antonínova kavárna" matching Photo 2 (50.0698412, 14.4498197)
          const group = createAntoninovaCafeBuilding(b.polygon, b.centerX, b.centerZ, b.height);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49723971') {
          // Upgraded "KRO" / VELKROBCHOD building matched to Photo 2 looking south (50.0699779, 14.4512959)
          const group = createKroCafeBuilding(b.polygon, b.centerX, b.centerZ, b.height);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49723988') {
          // School building "Kouzelné školy" with ALL ground-floor windows arched (50.0711873, 14.4523896)
          const group = createKouzelneSkolyBuilding(b.polygon, b.centerX, b.centerZ);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49724031') {
          // Corner cafe "FLAT" (50.0711154, 14.4513348)
          const group = createCornerCafeBuilding(b.polygon, b.centerX, b.centerZ, {
            label: 'FLAT',
            subtitle: 'CAFE & BISTRO',
            signEdges: [0, 7],
            upperColor: 0xede6da,
            baseColor: 0x2b2927,
            signBg: '#211f1d',
            signFg: '#faf6ee',
            signBorder: '#d9c5a2',
            awningColor: 0x3b3530,
            awningStripeColor: 0xf1e8d9,
            roofColor: 0x4c4a47,
            height: b.height,
          });
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (SAMOVA_FACADE_SPECS[b.id]) {
          // Sámova street buildings styled after the real attached photograph (preserving exact OSM footprints)
          const group = createSamovaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            SAMOVA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-49723956') {
          // Grébovka-side 4-story house: blank windowless west facade + orange/gray north facade (50.0695931, 14.4490670)
          const group = createGrebovkaOrangeGrayHouse(b.polygon, b.centerX, b.centerZ, b.height);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (ROSTOVSKA_FACADE_SPECS[b.id]) {
          // Rostovská street facades styled after the real attached photo (preserving exact footprints & 2F tunnel)
          const group = createRostovskaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            ROSTOVSKA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (SMOLENSKA_FACADE_SPECS[b.id]) {
          // Smolenská street facades around Smolenská 10 matched to both attached photos
          const group = createSmolenskaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            SMOLENSKA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (KRO_AREA_FACADE_SPECS[b.id]) {
          // KRO neighborhood facades (north toward Krymská & south toward Kostel sv. Mikuláše)
          const group = createKroAreaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            KRO_AREA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (ANTONINOVA_AREA_FACADE_SPECS[b.id]) {
          // Košická & Černomořská facades around Antonínova kavárna
          const group = createAntoninovaAreaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            ANTONINOVA_AREA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (RYBALKOVA_KOSICKA_FACADE_SPECS[b.id]) {
          // Košická park corner & Na Královce × Rybálkova hillside facades
          const group = createRybalkovaKosickaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            RYBALKOVA_KOSICKA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (SOKOL_AREA_FACADE_SPECS[b.id]) {
          // TJ Sokol Vršovice & neighboring coral-pink TOPSUN corner building
          const group = createSokolAreaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            SOKOL_AREA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (MOSKEVSKA_FACADE_SPECS[b.id] || HOLANDSKA_CORNER_FACADE_SPECS[b.id]) {
          // Moskevská street & Holandská corner facades (MISTRO, MARKET/POTRAVINY, PEKAŘSTVÍ, yellow/sage/salmon row)
          const group = createMoskevskaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            MOSKEVSKA_FACADE_SPECS[b.id] ?? HOLANDSKA_CORNER_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (PETROHRADSKA_FACADE_SPECS[b.id]) {
          // Petrohradská street facades (north view toward Rostovská/Pod stupni & south view toward Sámova)
          const group = createPetrohradskaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            PETROHRADSKA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (KODANSKA_FACADE_SPECS[b.id]) {
          // Kodaňská east facades (BYTOVÝ TEXTIL ivory building, cream pilaster block & white modernist blocks)
          const group = createKodanskaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            KODANSKA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (CHARKOVSKA_FACADE_SPECS[b.id]) {
          // Charkovská × Rybálkova intersection & uphill north facades
          const group = createCharkovskaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            CHARKOVSKA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (b.id === 'osm-b-306149203') {
          // 4-story crisp white residential building with rounded street-facing corner (50.0687758, 14.4487850)
          const group = createWhiteRoundedCornerBuilding(b.polygon, b.centerX, b.centerZ);
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (KRYMSKA_FACADE_SPECS[b.id]) {
          // Krymská street looking north from Košická (BART barbershop spire corner & historicist row)
          const group = createKrymskaPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            KRYMSKA_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (CHARKOVSKA_WEST_FACADE_SPECS[b.id]) {
          // Charkovská street looking west from 50.0708012, 14.4505757
          const group = createCharkovskaWestPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            CHARKOVSKA_WEST_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        } else if (UVN_FACADE_SPECS[b.id]) {
          // U Vršovického nádraží row receding south from the LÉKÁRNA corner (20261224_125709)
          const group = createUvnPhotoBuilding(
            b.polygon,
            b.centerX,
            b.centerZ,
            b.height,
            UVN_FACADE_SPECS[b.id],
          );
          group.position.set(b.centerX, getGroundHeight(b.centerX, b.centerZ), b.centerZ);
          applyGroupOcclusion(group);
          this.mapGroup.add(group);
        }
        // Note: osm-b-211776891 (Ďolíček north stand), osm-b-531268335 (Hasa hall) & osm-b-49728037 (Hasa east frontage) are rendered inside their parent complexes.
        continue;
      }

      if (b.skipRender) continue;
      // Replace building at GPS 50.0667356, 14.4477346 with bespoke 3D ZŠ U Vršovického nádraží school model
      if (b.id === 'osm-b-49728079') {
        const schoolGroup = createVrsovickaSchool();
        const sy = getGroundHeight(b.centerX, b.centerZ);
        schoolGroup.position.set(b.centerX, sy, b.centerZ);
        applyGroupOcclusion(schoolGroup);
        this.mapGroup.add(schoolGroup);
        continue;
      }
      const { wallGeo, roofGeo, roofSnowGeo, isCupola } = buildBuildingGeometries(b);
      paintVertexColor(wallGeo, b.wallColor ?? 0xefe4cf);
      const bucketIdx = Math.min(wallBuckets.length - 1, Math.max(0, b.paletteIndex));
      wallBuckets[bucketIdx].push(wallGeo);

      const useCopper =
        isCupola ||
        (b.isHistoricOrWorship && b.name !== 'svatý Mikuláš' && b.name !== 'Husův sbor');

      if (roofGeo.attributes.position.count > 0) {
        if (useCopper) {
          cupolaRoofGeos.push(roofGeo);
        } else {
          paintVertexColor(roofGeo, b.roofColor ?? 0x8e4838);
          mainRoofGeos.push(roofGeo);
        }
      } else {
        roofGeo.dispose();
      }
      if (roofSnowGeo) {
        const nonIdxSnow = roofSnowGeo.toNonIndexed();
        roofSnowGeo.dispose();
        nonIdxSnow.computeVertexNormals();
        snowRoofGeos.push(nonIdxSnow);
      }

      // Batched Prague brick chimneys on residential pitched/mansard blocks (zero extra draw calls!)
      if (
        !b.isPart &&
        (b.roofStyle === 'mansard' || b.roofStyle === 'hipped' || b.roofStyle === 'gabled') &&
        b.kind !== 'pavilion' &&
        !b.isHistoricOrWorship &&
        (b.maxX - b.minX) * (b.maxZ - b.minZ) > 38 &&
        hash(bi * 11.7) > 0.35
      ) {
        const avgGround = getTerrainHeight(b.centerX, b.centerZ);
        const ridgeApprox = avgGround + b.height + 2.2;
        const cGeo = new THREE.BoxGeometry(0.65, 2.1, 0.9);
        const ox = (hash(bi * 3.3) - 0.5) * Math.min(4.0, (b.maxX - b.minX) * 0.35);
        const oz = (hash(bi * 5.1) - 0.5) * Math.min(4.0, (b.maxZ - b.minZ) * 0.35);
        cGeo.translate(b.centerX + ox, ridgeApprox, b.centerZ + oz);
        const nonIdxC = cGeo.toNonIndexed();
        cGeo.dispose();
        chimneyGeos.push(nonIdxC);
      }
    }

    wallBuckets.forEach((bucket, pIdx) => {
      if (bucket.length === 0) return;
      const merged = mergeGeometries(bucket, false);
      bucket.forEach((g) => g.dispose());
      if (merged) {
        const isGlass = pIdx === 6;
        const isTimber = pIdx === 5;
        const isChurch = pIdx === 8;
        const mat = this.applyOcclusionFade(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            vertexColors: true,
            map: this.textures.facades[pIdx],
            emissive: isGlass ? 0xffe4ad : isChurch ? 0xffbb5e : 0xffc270,
            emissiveMap: this.textures.facadeEmissive[pIdx],
            emissiveIntensity: isChurch ? 1.38 : isGlass ? 1.0 : isTimber ? 1.08 : 1.15,
            roughness: isGlass ? 0.34 : isTimber ? 0.88 : 0.84,
            metalness: isGlass ? 0.42 : 0.02,
          }),
        );
        const m = new THREE.Mesh(merged, mat);
        m.castShadow = !this.isSoftwareGl && !this.isMobile;
        m.receiveShadow = true;
        this.mapGroup.add(m);
      }
    });

    if (mainRoofGeos.length > 0) {
      const merged = mergeGeometries(mainRoofGeos, false);
      mainRoofGeos.forEach((g) => g.dispose());
      if (merged) {
        const roofMat = this.applyOcclusionFade(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            vertexColors: true, // per-building real OSM roof:colour, terracotta, and dark slate!
            roughness: 0.72,
            metalness: 0.08,
            flatShading: true,
          }),
        );
        const m = new THREE.Mesh(merged, roofMat);
        m.receiveShadow = true;
        this.mapGroup.add(m);
      }
    }

    if (chimneyGeos.length > 0) {
      const merged = mergeGeometries(chimneyGeos, false);
      chimneyGeos.forEach((g) => g.dispose());
      if (merged) {
        const chimneyMat = this.applyOcclusionFade(
          new THREE.MeshStandardMaterial({
            color: 0x61443c,
            roughness: 0.9,
            metalness: 0.02,
          }),
        );
        this.mapGroup.add(new THREE.Mesh(merged, chimneyMat));
      }
    }

    if (cupolaRoofGeos.length > 0) {
      const merged = mergeGeometries(cupolaRoofGeos, false);
      cupolaRoofGeos.forEach((g) => g.dispose());
      if (merged) {
        const copperMat = this.applyOcclusionFade(
          new THREE.MeshStandardMaterial({
            color: 0x457369, // aged Prague copper patina
            roughness: 0.4,
            metalness: 0.56,
          }),
        );
        const m = new THREE.Mesh(merged, copperMat);
        this.mapGroup.add(m);
      }
    }

    if (snowRoofGeos.length > 0) {
      const merged = mergeGeometries(snowRoofGeos, false);
      snowRoofGeos.forEach((g) => g.dispose());
      if (merged) {
        const snowCapMat = this.applyOcclusionFade(
          new THREE.MeshStandardMaterial({
            color: 0x8ea3c2,
            roughness: 0.92,
            metalness: 0.0,
          }),
        );
        const m = new THREE.Mesh(merged, snowCapMat);
        m.receiveShadow = true;
        this.mapGroup.add(m);
      }
    }

    // 3b. Bespoke architectural landmark towers, spires & uplighting for historic/church buildings
    this.buildLandmarkArchitecture(mapData);

    // 4. Grébovka vineyard trellis rows (`vinice`)
    this.buildVineyardRows(mapData);

    // 5. Real/mapped Grébovka park trees (conifers + deciduous winter trees)
    this.buildMappedParkTrees(mapData);

    // 6. Real OSM street lamps (`highway=street_lamp`) + promenade fill
    this.buildInstancedStreetLamps(mapData);

    // 7. Quests & hero Christmas tree (keep completed progress if live OSM swaps in mid-game)
    const safeFn = (x: number, z: number, c = 2.0) => findSafePoint(this.grid, x, z, c, 32);
    const oldState = this.questState;
    const fresh = createInitialQuestState(mapData, safeFn);
    if (!resetPlayer && oldState) {
      fresh.elapsedSeconds = oldState.elapsedSeconds;
      fresh.allComplete = oldState.allComplete;
      fresh.mia.completed = oldState.mia.completed;
      fresh.gifts.forEach((g, idx) => {
        if (oldState.gifts[idx]) g.completed = oldState.gifts[idx].completed;
      });
      fresh.dinner.completed = oldState.dinner.completed;
    }
    this.questState = fresh;

    const treeSpot = safeFn(mapData.treeCenter.x, mapData.treeCenter.z, 5.2);
    const treeGroundY = getGroundHeight(treeSpot.x, treeSpot.z);
    this.treeSpot = treeSpot;

    this.treeRig = createChristmasTree(this.textures.warmGlow);
    this.treeRig.group.position.set(treeSpot.x, treeGroundY, treeSpot.z);
    this.questGroup.add(this.treeRig.group);
    this.treeLight.position.set(treeSpot.x, treeGroundY + 12, treeSpot.z);
    this.propColliders.push({ x: treeSpot.x, z: treeSpot.z, r: 4.1 });

    // 2 cozy Prague wooden Christmas market stalls grounded beside the tree plaza (jumpable & walkable on top!)
    const stallLPos = { x: treeSpot.x - 11.2, z: treeSpot.z - 5.8 };
    const stallLeft = createMarketStall(this.textures.warmGlow, 0xa82d32);
    stallLeft.position.set(stallLPos.x, getGroundHeight(stallLPos.x, stallLPos.z) - 0.06, stallLPos.z);
    const stallLYaw = Math.atan2(treeSpot.x - stallLPos.x, treeSpot.z - stallLPos.z);
    stallLeft.rotation.y = stallLYaw;
    applyGroupOcclusion(stallLeft);
    this.mapGroup.add(stallLeft);
    this.platformColliders.push({
      cx: stallLPos.x,
      cz: stallLPos.z,
      halfW: 2.1,
      halfD: 1.48,
      yaw: stallLYaw,
      topY: 2.98,
      walkableTop: true,
    });

    const stallRPos = { x: treeSpot.x + 11.4, z: treeSpot.z - 6.2 };
    const stallRight = createMarketStall(this.textures.warmGlow, 0x265e46);
    stallRight.position.set(stallRPos.x, getGroundHeight(stallRPos.x, stallRPos.z) - 0.06, stallRPos.z);
    const stallRYaw = Math.atan2(treeSpot.x - stallRPos.x, treeSpot.z - stallRPos.z);
    stallRight.rotation.y = stallRYaw;
    applyGroupOcclusion(stallRight);
    this.mapGroup.add(stallRight);
    this.platformColliders.push({
      cx: stallRPos.x,
      cz: stallRPos.z,
      halfW: 2.1,
      halfD: 1.48,
      yaw: stallRYaw,
      topY: 2.98,
      walkableTop: true,
    });

    // Player spawn or safe nudge
    const spawnRef = safeFn(mapData.spawnPoint.x, mapData.spawnPoint.z, 1.8);

    // 5b. Real OSM park & street benches aligned to nearby roads and clear of plaza props
    this.buildInstancedBenches(mapData, [
      { x: treeSpot.x, z: treeSpot.z, r: 8.2 },
      { x: stallLPos.x, z: stallLPos.z, r: 5.2 },
      { x: stallRPos.x, z: stallRPos.z, r: 5.2 },
      { x: spawnRef.x, z: spawnRef.z, r: 4.0 },
    ]);

    // 6b. Festive warm Christmas string lights & plaza garland archway centered on treeSpot
    this.buildChristmasLights(mapData, treeSpot);

    // Mia (fox-red Jack Russell terrier hopping in Grébovka)
    {
      const m = this.questState.mia;
      const miaRig = createMiaDogMesh(this.textures.contactShadow, this.textures.warmGlow);
      miaRig.group.position.set(m.x, getGroundHeight(m.x, m.z), m.z);
      miaRig.group.visible = !m.completed;
      this.questGroup.add(miaRig.group);
      this.miaRig = miaRig;
    }

    // 4 package gifts grounded on terrain (+ small green Alzabox parcel locker next to the 2 Alzabox gifts)
    for (const g of this.questState.gifts) {
      const rig = createGiftMesh(g.color, this.textures.contactShadow, this.textures.warmGlow);
      rig.group.position.set(g.x, getGroundHeight(g.x, g.z), g.z);
      rig.group.visible = !g.completed;
      this.questGroup.add(rig.group);
      this.giftRigs.set(g.id, rig);

      if (g.alzabox) {
        const isBenzinka = g.id === 'gift-alzabox-benzinka';
        const yaw = isBenzinka ? 0.35 : -0.45;
        // Offset locker ~2.05m behind the gift along its facing normal so player picks up gift easily right in front
        const boxRawX = g.x - Math.sin(yaw) * 2.05;
        const boxRawZ = g.z - Math.cos(yaw) * 2.05;
        const boxPos = safeFn(boxRawX, boxRawZ, 0.85);
        const boxMesh = createAlzaboxMesh();
        boxMesh.position.set(boxPos.x, getGroundHeight(boxPos.x, boxPos.z), boxPos.z);
        boxMesh.rotation.y = yaw;
        applyGroupOcclusion(boxMesh);
        this.questGroup.add(boxMesh);
        this.alzaboxMeshes.push(boxMesh);
        this.platformColliders.push({
          cx: boxPos.x,
          cz: boxPos.z,
          halfW: 1.15,
          halfD: 0.38,
          yaw,
          topY: 2.1,
          walkableTop: true,
        });
      }
    }

    // 6th quest destination marker: Sámovka Christmas Eve dinner (hidden until all 5 tasks are complete)
    {
      const dn = this.questState.dinner;
      const dinnerRig = createDinnerBeaconMesh(this.textures.warmGlow);
      dinnerRig.group.position.set(dn.x, getGroundHeight(dn.x, dn.z), dn.z);
      dinnerRig.group.visible = isDinnerUnlocked(this.questState) && !dn.completed;
      this.questGroup.add(dinnerRig.group);
      this.dinnerRig = dinnerRig;
    }

    // 5c. Extra 1-story concrete cubes 3 & 4 beside Ďolíček (exact requested GPS positions)
    for (const spec of [LANDMARK_PLACEMENTS.cube3, LANDMARK_PLACEMENTS.cube4]) {
      const cube = createSimpleConcreteCube(4.8, 3.6, 3.2);
      cube.position.set(spec.x, getGroundHeight(spec.x, spec.z), spec.z);
      cube.rotation.y = spec.rotY;
      applyGroupOcclusion(cube);
      this.mapGroup.add(cube);
      this.platformColliders.push({
        cx: spec.x,
        cz: spec.z,
        halfW: 2.4,
        halfD: 1.8,
        yaw: spec.rotY,
        topY: 3.4,
        walkableTop: true,
      });
    }

    // 5d. Fenced Christmas Tree Sales Lot at 50.0713569, 14.4508620
    {
      const tm = LANDMARK_PLACEMENTS.treeMarket;
      const lot = createChristmasTreeMarket();
      lot.position.set(tm.x, getGroundHeight(tm.x, tm.z), tm.z);
      lot.rotation.y = tm.rotY;
      applyGroupOcclusion(lot);
      this.mapGroup.add(lot);
      const tmSpec = buildTreeMarketColliders(tm.x, tm.z, tm.rotY);
      for (const f of tmSpec.fences) this.platformColliders.push(f);
      this.platformColliders.push(tmSpec.booth);
      for (const t of tmSpec.trees) this.propColliders.push(t);
    }

    // 5e. Jumpable stone perimeter wall around Grébovka park (with open gaps where roads/paths & requested gates cross)
    this.buildGrebovkaPerimeterWall(mapData);

    // 5f. Rounded-rectangle ice rinks (Grébovka + Heroldovy sady at 50.0707399, 14.4541947) with 3 skaters each
    for (const rk of ICE_RINK_SPECS) {
      const cosR = Math.cos(rk.rotY);
      const sinR = Math.sin(rk.rotY);
      let rinkY = getGroundHeight(rk.cx, rk.cz);
      for (const [lx, lz] of [[rk.rx, rk.rz], [-rk.rx, rk.rz], [rk.rx, -rk.rz], [-rk.rx, -rk.rz]]) {
        const wx = rk.cx + lx * cosR + lz * sinR;
        const wz = rk.cz - lx * sinR + lz * cosR;
        rinkY = Math.max(rinkY, getGroundHeight(wx, wz));
      }
      const rig = createOvalIceRink(rk.rx, rk.rz, rk.cornerR);
      rig.group.position.set(rk.cx, rinkY, rk.cz);
      rig.group.rotation.y = rk.rotY;
      this.mapGroup.add(rig.group);
      const tracks = rig.skaters.map((sk) =>
        buildArcLengthTrack(
          sampleRoundedRectPoints(rk.rx * sk.trackScale, rk.rz * sk.trackScale, Math.max(0.8, rk.cornerR * sk.trackScale), 10),
        ),
      );
      this.iceRinks.push({ spec: rk, rig, worldY: rinkY + 0.14, tracks });
    }

    // 5g. Four cozy snowmen (*sněhuláci*) across open snow spots in Grébovka
    for (let i = 0; i < SNOWMAN_SPOTS.length; i++) {
      const sp = SNOWMAN_SPOTS[i];
      const sm = createSnowman();
      sm.position.set(sp.x, getGroundHeight(sp.x, sp.z), sp.z);
      sm.rotation.y = i * 1.4 - 0.6;
      applyGroupOcclusion(sm);
      this.mapGroup.add(sm);
      this.propColliders.push({ x: sp.x, z: sp.z, r: 0.72 });
    }

    // 5h. Outdoor stone stairs with handrails linking GPS 50.0690646,14.4485587 & 50.0694182,14.4483344
    {
      const st = OUTDOOR_STAIRS_SPEC;
      this.stairsAy = getGroundHeight(st.ax, st.az);
      this.stairsBy = getGroundHeight(st.bx, st.bz);
      const stairsMesh = createOutdoorStairs(st.ax, this.stairsAy, st.az, st.bx, this.stairsBy, st.bz, st.width);
      applyGroupOcclusion(stairsMesh);
      this.mapGroup.add(stairsMesh);
    }

    // 5i. Kickable soccer ball on Ďolíček pitch (scoring in either goal drops 3 collectible cookies!)
    {
      const ballMesh = createSoccerBall(SOCCER_BALL_RADIUS);
      const initY = this.dolicekPitch ? this.dolicekPitch.worldY + SOCCER_BALL_RADIUS : getGroundHeight(SOCCER_BALL_START.x, SOCCER_BALL_START.z) + SOCCER_BALL_RADIUS;
      ballMesh.position.set(SOCCER_BALL_START.x, initY, SOCCER_BALL_START.z);
      this.mapGroup.add(ballMesh);
      this.soccerBallMesh = ballMesh;
      this.soccerBallState = createSoccerBallState();
    }

    // 5k. Jumpable green construction fence sealing the street gap at 50.0700127, 14.4504711
    {
      const cf = CONSTRUCTION_FENCE_SPEC;
      const dx = cf.bx - cf.ax;
      const dz = cf.bz - cf.az;
      const len = Math.hypot(dx, dz);
      const mx = (cf.ax + cf.bx) * 0.5;
      const mz = (cf.az + cf.bz) * 0.5;
      // Local +X runs along (dx, dz) when rotated by yaw = -atan2(dz, dx) in Three.js
      const yaw = -Math.atan2(dz, dx);
      const midY = getGroundHeight(mx, mz);
      const ux = dx / (len || 1);
      const uz = dz / (len || 1);
      const fence = createGreenConstructionFence(len, cf.height, (localX) =>
        getGroundHeight(mx + ux * localX, mz + uz * localX) - midY,
      );
      fence.position.set(mx, midY, mz);
      fence.rotation.y = yaw;
      applyGroupOcclusion(fence);
      this.mapGroup.add(fence);
      this.platformColliders.push({
        cx: mx,
        cz: mz,
        halfW: len * 0.5,
        halfD: 0.28,
        yaw,
        topY: cf.height,
        walkableTop: true,
      });
    }

    // 5l. Small deciduous winter tree + 4 standalone shrubs on the square (50.0689925, 14.4529874)
    {
      const sp = latLonToWorld(SQUARE_SMALL_TREE_SPOT.lat, SQUARE_SMALL_TREE_SPOT.lon);
      const treeGroup = createSmallSquareTreeWithShrubs();
      treeGroup.position.set(sp.x, getGroundHeight(sp.x, sp.z), sp.z);
      applyGroupOcclusion(treeGroup);
      this.mapGroup.add(treeGroup);
      this.propColliders.push({ x: sp.x, z: sp.z, r: 0.36 });
    }

    // 5m. Weeping willow tree (vrba) at 50.0686733, 14.4529358
    {
      const wp = latLonToWorld(WILLOW_TREE_SPOT.lat, WILLOW_TREE_SPOT.lon);
      const willow = createWeepingWillow();
      willow.position.set(wp.x, getGroundHeight(wp.x, wp.z), wp.z);
      applyGroupOcclusion(willow);
      this.mapGroup.add(willow);
      this.propColliders.push({ x: wp.x, z: wp.z, r: 0.55 });
    }

    // 5j. Twelve parked cars on the open lot at 50.0669153, 14.4525495 (solid, jumpable roofs!)
    for (let i = 0; i < PARKED_CARS_LOT.length; i++) {
      const pc = PARKED_CARS_LOT[i];
      const carRig = createCar(pc.color, this.textures.warmGlow);
      carRig.brakeMat.emissiveIntensity = 0.08;
      carRig.root.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshBasicMaterial && child.material.blending === THREE.AdditiveBlending) {
          child.visible = false;
        }
      });
      carRig.root.position.set(pc.x, getGroundHeight(pc.x, pc.z) + 0.08, pc.z);
      carRig.root.rotation.y = pc.yaw;
      applyGroupOcclusion(carRig.root);
      this.mapGroup.add(carRig.root);
      this.platformColliders.push({
        cx: pc.x,
        cz: pc.z,
        halfW: 0.92,
        halfD: 2.05,
        yaw: pc.yaw,
        topY: 1.48,
        walkableTop: true,
      });
    }

    // Finalize fast spatial grids for ALL solid world prop colliders and walkable platforms/walls
    this.propGrid = buildCircleGrid(this.propColliders, 18);
    this.platformGrid = buildPlatformGrid(this.platformColliders, 18);

    // 7b. Living Prague streets: strolling pedestrians (carrying Christmas gifts & casual walkers) + Grébovka dog walkers
    this.buildNpcs(mapData, treeSpot);

    // 7c. Playful hopping red squirrels inside Grébovka / Havlíčkovy sady park
    this.buildGrebovkaSquirrels(mapData, treeSpot);

    // 7d. Moving winter traffic ONLY on Vršovická and Ruská streets
    this.buildCars(mapData);

    // 7e. Single-car Prague Tatra T3 trams running both directions on Moskevská–Francouzská & Vršovická
    this.buildTrams(mapData);

    // 7f. Distant Praha-Vršovice railway station scenic backdrop (strictly beyond south playable bound)
    {
      const stPos = latLonToWorld(50.06489767174059, 14.447771571111799);
      const station = createVrsovickeNadraziStation();
      station.position.set(stPos.x, getGroundHeight(stPos.x, stPos.z), stPos.z);
      this.mapGroup.add(station);
    }

    // 7g. Floating collectible Christmas cookies (*cukroví*) scattered along streets & paths
    this.buildCookies(mapData);

    if (resetPlayer) {
      this.playerX = spawnRef.x;
      this.playerZ = spawnRef.z;
      this.playerY = 0;
      this.playerVy = 0;
      this.playerYaw = Math.atan2(treeSpot.x - spawnRef.x, treeSpot.z - spawnRef.z);
      this.camYaw = this.playerYaw + Math.PI;
      this.sprintState = createSprintState();
      this.cookiesCollected = 0;
      this.timeSinceManualOrbit = 10.0;
    } else {
      const pushed = resolvePlayerCollisions(this.grid, this.playerX, this.playerZ, PLAYER_RADIUS, this.propGrid);
      this.playerX = pushed.x;
      this.playerZ = pushed.z;
    }

    const pgY = getGroundHeight(this.playerX, this.playerZ);
    this.playerRig.root.position.set(this.playerX, pgY + this.playerY, this.playerZ);
    this.playerRig.root.rotation.y = this.playerYaw;

    // Emit full real OpenStreetMap polygon snapshot to React for both minimap and Full-Game Map Modal
    const lmList: { label: string; x: number; z: number }[] = [
      { label: 'Gröbeho vila', x: mapData.landmarkSpots.vila.x, z: mapData.landmarkSpots.vila.z },
      { label: 'Viniční altán', x: mapData.landmarkSpots.altan.x, z: mapData.landmarkSpots.altan.z },
      { label: 'Pavilon Grébovka', x: mapData.landmarkSpots.pavilon.x, z: mapData.landmarkSpots.pavilon.z },
      { label: 'Vršovické nám.', x: mapData.landmarkSpots.vrsovice.x, z: mapData.landmarkSpots.vrsovice.z },
    ];
    if (mapData.landmarkSpots.heroldovy) {
      lmList.push({ label: 'Heroldovy sady', x: mapData.landmarkSpots.heroldovy.x, z: mapData.landmarkSpots.heroldovy.z });
    }
    if (mapData.landmarkSpots.rangherka) {
      lmList.push({ label: 'Rangherka', x: mapData.landmarkSpots.rangherka.x, z: mapData.landmarkSpots.rangherka.z });
    }
    if (mapData.landmarkSpots.mikulas) {
      lmList.push({ label: 'sv. Mikuláš', x: mapData.landmarkSpots.mikulas.x, z: mapData.landmarkSpots.mikulas.z });
    }
    if (mapData.landmarkSpots.husuv) {
      lmList.push({ label: 'Husův sbor', x: mapData.landmarkSpots.husuv.x, z: mapData.landmarkSpots.husuv.z });
    }

    this.callbacks.onMinimapData({
      source: mapData.source,
      halfWidth: mapData.halfWidth,
      halfDepth: mapData.halfDepth,
      buildings: collisionBuildings.map((b) => ({
        polygon: b.polygon,
        kind: b.kind,
      })),
      roads: mapData.roads.map((r) => ({ points: r.points, kind: r.kind })),
      parks: mapData.parks.map((p) => ({ polygon: p.polygon, kind: p.kind })),
      waterways: mapData.waterways,
      trees: mapData.trees.map((t) => ({ x: t.x, z: t.z })),
      landmarks: lmList,
      streetLabels: mapData.streetLabels ?? [],
    });
  }

  /**
   * Compute height offset above getGroundHeight(x, z) when walking onto a 3D Botič bridge deck or approach ramp.
   */
  private getBridgeDeckOffset(x: number, z: number): number {
    let best = 0;
    for (let i = 0; i < this.bridgeRamps.length; i++) {
      const br = this.bridgeRamps[i];
      const cosY = Math.cos(br.yaw);
      const sinY = Math.sin(br.yaw);
      const dx = x - br.cx;
      const dz = z - br.cz;
      const lx = dx * cosY - dz * sinY;
      const lz = dx * sinY + dz * cosY;
      if (Math.abs(lx) > br.halfW + 0.25) continue;
      if (lz >= -br.deckNeg && lz <= br.deckPos) {
        const off = Math.max(br.deckY, br.deckWorldY - getGroundHeight(x, z));
        if (off > best) best = off;
      } else if (lz < -br.deckNeg && lz >= -(br.deckNeg + br.rampLenNeg)) {
        const t = 1 - (-lz - br.deckNeg) / br.rampLenNeg;
        const targetWorldY = getGroundHeight(x, z) * (1 - t) + br.deckWorldY * t;
        const off = Math.max(br.deckY * t, targetWorldY - getGroundHeight(x, z));
        if (off > best) best = off;
      } else if (lz > br.deckPos && lz <= br.deckPos + br.rampLenPos) {
        const t = 1 - (lz - br.deckPos) / br.rampLenPos;
        const targetWorldY = getGroundHeight(x, z) * (1 - t) + br.deckWorldY * t;
        const off = Math.max(br.deckY * t, targetWorldY - getGroundHeight(x, z));
        if (off > best) best = off;
      }
    }
    // Walkable elevated turf pitch inside Ďolíček football stadium (prevents player from sinking into the grass!)
    if (this.dolicekPitch) {
      const dp = this.dolicekPitch;
      const cosY = Math.cos(dp.yaw);
      const sinY = Math.sin(dp.yaw);
      const dx = x - dp.cx;
      const dz = z - dp.cz;
      const lx = dx * cosY - dz * sinY;
      const lz = dx * sinY + dz * cosY;
      const outX = Math.max(0, Math.abs(lx) - dp.halfW);
      const outZ = Math.max(0, Math.abs(lz) - dp.halfD);
      const outDist = Math.hypot(outX, outZ);
      if (outDist <= dp.rampLen) {
        const gHere = getGroundHeight(x, z);
        const fullOff = Math.max(0, dp.worldY - gHere);
        const off = outDist <= 0.001 ? fullOff : fullOff * (1 - outDist / dp.rampLen);
        if (off > best) best = off;
      }
    }
    // Walkable outdoor stone stairs between GPS 50.0690646,14.4485587 & 50.0694182,14.4483344
    const stairY = sampleOutdoorStairsHeight(x, z, this.stairsAy, this.stairsBy);
    if (stairY !== null) {
      const off = Math.max(0, stairY - getGroundHeight(x, z));
      if (off > best) best = off;
    }
    // Walkable flat ice surface inside either rounded-rectangle skating rink
    const rinkSpec = findIceRinkAt(x, z);
    if (rinkSpec) {
      const entry = this.iceRinks.find((r) => r.spec.id === rinkSpec.id);
      if (entry) {
        const off = Math.max(0, entry.worldY - getGroundHeight(x, z));
        if (off > best) best = off;
      }
    }
    return best;
  }

  /**
   * Build the real regulated Botič river channel along exact OSM coordinates:
   * - Recessed winter water ribbon flowing cleanly UNDER bridges (no polygonOffset Z-fighting over roads!)
   * - Solid granite embankment walls (kamenné nábřežní zdi) registered as jumpable PlatformColliders
   * - Complete 3D stone bridges (mostovka + sloped approach ramps + piers + jumpable parapets + snow coping)
   *   at EVERY road & footway crossing over Botič
   */
  private buildBoticRiver(mapData: PragueMapData): void {
    const waterGeos: THREE.BufferGeometry[] = [];
    const wallGeos: THREE.BufferGeometry[] = [];
    const bridgeDeckGeos: THREE.BufferGeometry[] = [];
    const bridgeStoneGeos: THREE.BufferGeometry[] = [];
    const bridgeSnowGeos: THREE.BufferGeometry[] = [];

    const streamWidth = 5.2;
    const bankOffset = streamWidth * 0.5 + 0.35;

    const segIntersect = (
      ax: number, az: number, bx: number, bz: number,
      cx: number, cz: number, dx: number, dz: number,
    ): { x: number; z: number } | null => {
      const rx = bx - ax;
      const rz = bz - az;
      const sx = dx - cx;
      const sz = dz - cz;
      const denom = rx * sz - rz * sx;
      if (Math.abs(denom) < 1e-6) return null;
      const t = ((cx - ax) * sz - (cz - az) * sx) / denom;
      const u = ((cx - ax) * rz - (cz - az) * rx) / denom;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
        return { x: ax + t * rx, z: az + t * rz };
      }
      return null;
    };

    // 1. Exact segment-vs-segment crossings for all roads and footbridges over Botič
    interface BridgeCrossing {
      x: number;
      z: number;
      yaw: number;
      width: number;
      clearRadius: number;
      isMain: boolean;
      isVrsovicka: boolean;
      coreSumX: number;
      coreSumZ: number;
      coreCount: number;
    }
    const bridgeZones: BridgeCrossing[] = [];

    for (const road of mapData.roads) {
      if (road.points.length < 2) continue;
      const roadIsVrs = isVrsovickaRoad(road);
      const roadIsMain = road.kind === 'main' || roadIsVrs;
      for (let i = 0; i < road.points.length - 1; i++) {
        const a = road.points[i];
        const b = road.points[i + 1];
        for (let wi = 0; wi < mapData.waterways.length; wi++) {
          const seg = mapData.waterways[wi];
          for (let j = 0; j < seg.length - 1; j++) {
            const c = seg[j];
            const d = seg[j + 1];
            const hit = segIntersect(a.x, a.z, b.x, b.z, c.x, c.z, d.x, d.z);
            if (!hit) continue;

            const yaw = Math.atan2(b.x - a.x, b.z - a.z);
            const deckW = roadIsVrs ? Math.max(19.6, road.width + 10.6) : Math.max(3.4, road.width + 1.4);

            // Merge very close parallel hits into a single wide bridge (e.g. Vršovická dual carriageway + sidewalks)
            const existing = bridgeZones.find((bz) => Math.hypot(bz.x - hit.x, bz.z - hit.z) < 8.5);
            if (existing) {
              if (roadIsVrs) {
                if (!existing.isVrsovicka) {
                  existing.isVrsovicka = true;
                  existing.isMain = true;
                  existing.yaw = yaw;
                  existing.coreSumX = hit.x;
                  existing.coreSumZ = hit.z;
                  existing.coreCount = 1;
                } else {
                  existing.coreSumX += hit.x;
                  existing.coreSumZ += hit.z;
                  existing.coreCount += 1;
                }
                existing.x = existing.coreSumX / existing.coreCount;
                existing.z = existing.coreSumZ / existing.coreCount;
                existing.width = Math.max(existing.width, deckW);
                existing.clearRadius = existing.width * 0.5 + 2.6;
              } else if (roadIsMain && !existing.isMain) {
                existing.isMain = true;
                existing.yaw = yaw;
                existing.x = hit.x;
                existing.z = hit.z;
                existing.coreSumX = hit.x;
                existing.coreSumZ = hit.z;
                existing.coreCount = 1;
                existing.width = Math.max(existing.width, deckW + 5.2);
                existing.clearRadius = existing.width * 0.5 + 2.4;
              } else if (!existing.isVrsovicka) {
                // Keep smaller street bridge centered while accommodating flanking sidewalks
                if (road.kind === 'street' && !existing.isMain) {
                  existing.yaw = yaw;
                  existing.x = hit.x;
                  existing.z = hit.z;
                  existing.width = Math.max(existing.width, road.width + 6.0);
                } else if (road.width > existing.width * 0.5) {
                  existing.width = Math.max(existing.width, road.width + 5.2);
                }
                existing.clearRadius = existing.width * 0.5 + 2.4;
              }
              continue;
            }

            bridgeZones.push({
              x: hit.x,
              z: hit.z,
              yaw,
              width: deckW,
              clearRadius: deckW * 0.5 + (roadIsVrs ? 2.6 : 2.2),
              isMain: roadIsMain,
              isVrsovicka: roadIsVrs,
              coreSumX: hit.x,
              coreSumZ: hit.z,
              coreCount: 1,
            });
          }
        }
      }
    }

    // Build full 3D Prague stone bridges over every crossing
    const deckThick = 0.56;
    const deckTopOffset = 0.88; // deck bottom (+0.32) sits cleanly above visible water (+0.20) so water NEVER bleeds through!
    const spanLen = 11.4;       // spans entire 5.2m stream + both embankments comfortably
    const spanHalfD = spanLen * 0.5;
    const rampLen = 4.6;

    for (const br of bridgeZones) {
      const gy = getGroundHeight(br.x, br.z);
      const deckWorldY = gy + deckTopOffset;
      const halfW = br.width * 0.5;
      const ends = getBridgeEndDimensions(br.x, br.z, spanHalfD, rampLen);
      const deckLen = ends.spanPos + ends.spanNeg;
      const deckCenterZ = (ends.spanPos - ends.spanNeg) * 0.5;

      // Register smooth ramp surface for player walking/camera
      this.bridgeRamps.push({
        cx: br.x,
        cz: br.z,
        yaw: br.yaw,
        halfW,
        deckNeg: ends.spanNeg,
        deckPos: ends.spanPos,
        rampLenNeg: ends.rampLenNeg,
        rampLenPos: ends.rampLenPos,
        deckY: deckTopOffset,
        deckWorldY,
      });

      // Solid opaque bridge deck slab (mostovka)
      const deckGeo = new THREE.BoxGeometry(br.width, deckThick, deckLen);
      deckGeo.translate(0, deckTopOffset - deckThick * 0.5, deckCenterZ);
      deckGeo.rotateY(br.yaw);
      deckGeo.translate(br.x, gy, br.z);
      bridgeDeckGeos.push(deckGeo.toNonIndexed());
      deckGeo.dispose();

      // Sidewalk curbs flanking the bridge deck
      for (const side of [-1, 1]) {
        const curb = new THREE.BoxGeometry(0.58, 0.16, deckLen);
        curb.translate(side * (halfW - 0.28), deckTopOffset + 0.08, deckCenterZ);
        curb.rotateY(br.yaw);
        curb.translate(br.x, gy, br.z);
        bridgeStoneGeos.push(curb.toNonIndexed());
        curb.dispose();
      }

      // Sloped stone/asphalt approach ramps on both ends connecting seamlessly to street grade
      for (const end of [-1, 1] as const) {
        const endSpan = end > 0 ? ends.spanPos : ends.spanNeg;
        const endRampLen = end > 0 ? ends.rampLenPos : ends.rampLenNeg;
        const sinY = Math.sin(br.yaw);
        const cosY = Math.cos(br.yaw);
        const localZ = end * (endSpan + endRampLen * 0.5);
        const endWorldZ = end * (endSpan + endRampLen);
        const endGy = getGroundHeight(br.x + endWorldZ * sinY, br.z + endWorldZ * cosY);
        const drop = (deckWorldY) - (endGy + 0.08);
        const rampSlopeLen = Math.hypot(endRampLen, drop);
        const pitch = end > 0 ? Math.atan2(drop, endRampLen) : -Math.atan2(drop, endRampLen);

        const ramp = new THREE.BoxGeometry(br.width, 0.32, rampSlopeLen + 0.18);
        ramp.translate(0, -0.16, 0);
        ramp.rotateX(pitch);
        ramp.translate(0, (deckWorldY + endGy + 0.08) * 0.5 - gy, localZ);
        ramp.rotateY(br.yaw);
        ramp.translate(br.x, gy, br.z);
        bridgeDeckGeos.push(ramp.toNonIndexed());
        ramp.dispose();
      }

      // Heavy stone abutment piers dipping beneath river level on both banks
      for (const end of [-1, 1] as const) {
        const maxPierOff = end > 0 ? ends.spanPos - 0.85 : ends.spanNeg - 0.85;
        const pierZ = end * Math.min(streamWidth * 0.5 + 1.25, Math.max(streamWidth * 0.5 + 0.4, maxPierOff));
        const pier = new THREE.BoxGeometry(br.width + 0.8, 2.35, 2.1);
        pier.translate(0, deckTopOffset - deckThick - 1.0, pierZ);
        pier.rotateY(br.yaw);
        pier.translate(br.x, gy, br.z);
        bridgeStoneGeos.push(pier.toNonIndexed());
        pier.dispose();
      }

      // Solid granite parapets (zídky mostu) with snow coping — solid when walking AND jumpable over!
      const parapetH = 0.92;
      const parapetThick = 0.5;
      const parapetLen = deckLen + 0.6;
      for (const side of [-1, 1]) {
        const pxLocal = side * (halfW + 0.08);
        const pGeo = new THREE.BoxGeometry(parapetThick, parapetH, parapetLen);
        pGeo.translate(pxLocal, deckTopOffset + parapetH * 0.5, deckCenterZ);
        pGeo.rotateY(br.yaw);
        pGeo.translate(br.x, gy, br.z);
        bridgeStoneGeos.push(pGeo.toNonIndexed());
        pGeo.dispose();

        // Snow cap along parapet top
        const cap = new THREE.BoxGeometry(parapetThick + 0.12, 0.12, parapetLen + 0.06);
        cap.translate(pxLocal, deckTopOffset + parapetH + 0.05, deckCenterZ);
        cap.rotateY(br.yaw);
        cap.translate(br.x, gy, br.z);
        bridgeSnowGeos.push(cap.toNonIndexed());
        cap.dispose();

        // Solid stone end pillars
        for (const end of [-1, 1] as const) {
          const endSpan = end > 0 ? ends.spanPos : ends.spanNeg;
          const pillar = new THREE.BoxGeometry(parapetThick + 0.28, parapetH + 0.24, 0.72);
          pillar.translate(pxLocal, deckTopOffset + (parapetH + 0.24) * 0.5, end * (endSpan + 0.18));
          pillar.rotateY(br.yaw);
          pillar.translate(br.x, gy, br.z);
          bridgeStoneGeos.push(pillar.toNonIndexed());
          pillar.dispose();
        }

        // Register parapet as a solid, jumpable oriented collider
        const cosY = Math.cos(br.yaw);
        const sinY = Math.sin(br.yaw);
        this.platformColliders.push({
          cx: br.x + pxLocal * cosY + deckCenterZ * sinY,
          cz: br.z - pxLocal * sinY + deckCenterZ * cosY,
          halfW: parapetThick * 0.5,
          halfD: parapetLen * 0.5,
          yaw: br.yaw,
          topY: deckTopOffset + parapetH + 0.06,
          walkableTop: true,
        });
      }
    }

    // 2. Visible winter Botič water ribbon (above terrain, strictly below bridge decks!) + solid jumpable granite embankment walls
    for (let sIdx = 0; sIdx < mapData.waterways.length; sIdx++) {
      const seg = mapData.waterways[sIdx];
      if (seg.length < 2) continue;
      // +0.20 above terrain keeps Botič clearly visible everywhere while staying well under bridge decks (+0.32..+0.88)
      const wg = buildDrapedRoadGeometry({ id: `w-${sIdx}`, points: seg, width: streamWidth, kind: 'park' }, 0.2);
      if (wg) waterGeos.push(wg);

      for (let i = 0; i < seg.length - 1; i++) {
        const a = seg[i];
        const b = seg[i + 1];
        const totalLen = Math.hypot(b.x - a.x, b.z - a.z);
        if (totalLen < 0.5) continue;
        const subCount = Math.max(1, Math.ceil(totalLen / 5.5));
        for (let k = 0; k < subCount; k++) {
          const t0 = k / subCount;
          const t1 = (k + 1) / subCount;
          const sx = a.x + (b.x - a.x) * t0;
          const sz = a.z + (b.z - a.z) * t0;
          const ex = a.x + (b.x - a.x) * t1;
          const ez = a.z + (b.z - a.z) * t1;
          const mx = (sx + ex) * 0.5;
          const mz = (sz + ez) * 0.5;

          // Keep streets & footbridges clear of embankment walls
          if (bridgeZones.some((z) => Math.hypot(mx - z.x, mz - z.z) < z.clearRadius)) continue;

          const dx = ex - sx;
          const dz = ez - sz;
          const len = Math.hypot(dx, dz);
          if (len < 0.4) continue;
          const nx = (-dz / len) * bankOffset;
          const nz = (dx / len) * bankOffset;
          const yaw = Math.atan2(dx, dz);
          const y1 = getGroundHeight(sx, sz);
          const y2 = getGroundHeight(ex, ez);
          const midY = (y1 + y2) * 0.5;
          const pitch = -Math.asin(Math.max(-0.85, Math.min(0.85, (y2 - y1) / Math.max(0.01, Math.hypot(dx, y2 - y1, dz)))));

          for (const side of [-1, 1]) {
            const wx = mx + nx * side;
            const wz = mz + nz * side;
            const wall = new THREE.BoxGeometry(0.55, 1.48, len + 0.35);
            wall.rotateX(pitch);
            wall.rotateY(yaw);
            wall.translate(wx, midY + 0.38, wz);
            const nonIdx = wall.toNonIndexed();
            wall.dispose();
            wallGeos.push(nonIdx);

            // Light snow dusting along top of embankment wall
            const snowStrip = new THREE.BoxGeometry(0.62, 0.08, len + 0.32);
            snowStrip.rotateX(pitch);
            snowStrip.rotateY(yaw);
            snowStrip.translate(wx, midY + 1.13, wz);
            bridgeSnowGeos.push(snowStrip.toNonIndexed());
            snowStrip.dispose();

            // Register solid jumpable embankment wall (zídka)
            this.platformColliders.push({
              cx: wx,
              cz: wz,
              halfW: 0.3,
              halfD: (len + 0.35) * 0.5,
              yaw,
              topY: 1.12,
              walkableTop: true,
            });
          }
        }
      }
    }

    if (waterGeos.length > 0) {
      const merged = mergeGeometries(waterGeos, false);
      waterGeos.forEach((g) => g.dispose());
      if (merged) {
        // Gentle polygonOffset prevents terrain Z-fighting while bridge decks (+0.32..+0.88) solidly occlude water
        const waterMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: this.textures.waterAlbedo,
          emissive: 0x164c80,
          emissiveIntensity: 0.48,
          roughness: 0.14,
          metalness: 0.42,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
        this.mapGroup.add(new THREE.Mesh(merged, waterMat));
      }
    }
    if (bridgeDeckGeos.length > 0) {
      const merged = mergeGeometries(bridgeDeckGeos, false);
      bridgeDeckGeos.forEach((g) => g.dispose());
      if (merged) {
        const deckMat = this.applyOcclusionFade(
          new THREE.MeshStandardMaterial({
            color: 0x4b525c,
            roughness: 0.88,
            metalness: 0.06,
          }),
        );
        const m = new THREE.Mesh(merged, deckMat);
        m.receiveShadow = true;
        m.castShadow = true;
        this.mapGroup.add(m);
      }
    }
    const allStone = wallGeos.concat(bridgeStoneGeos);
    if (allStone.length > 0) {
      const merged = mergeGeometries(allStone, false);
      allStone.forEach((g) => g.dispose());
      if (merged) {
        const stoneMat = this.applyOcclusionFade(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: this.textures.stoneWall,
            roughness: 0.92,
            metalness: 0.02,
          }),
        );
        const m = new THREE.Mesh(merged, stoneMat);
        m.receiveShadow = true;
        m.castShadow = true;
        this.mapGroup.add(m);
      }
    }
    if (bridgeSnowGeos.length > 0) {
      const merged = mergeGeometries(bridgeSnowGeos, false);
      bridgeSnowGeos.forEach((g) => g.dispose());
      if (merged) {
        const snowMat = this.applyOcclusionFade(
          new THREE.MeshStandardMaterial({
            color: 0x9ab0cc,
            roughness: 0.92,
            metalness: 0.0,
          }),
        );
        const m = new THREE.Mesh(merged, snowMat);
        m.receiveShadow = true;
        this.mapGroup.add(m);
      }
    }
  }

  /** Add bespoke real-world architectural crowns & towers to iconic Vršovice & Grébovka landmarks. */
  private buildLandmarkArchitecture(mapData: PragueMapData): void {
    const creamMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0xddd0b6, roughness: 0.84 }));
    const whiteModMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0xd4d9df, roughness: 0.78 }));
    const copperMat = this.applyOcclusionFade(
      new THREE.MeshStandardMaterial({ color: 0x457369, roughness: 0.4, metalness: 0.54 }),
    );
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf4c85c,
      emissive: 0xd99b2a,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.78,
    });
    const stoneTrimMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0xc2b8a5, roughness: 0.86 }));
    const marqueeMat = new THREE.MeshStandardMaterial({
      color: 0xffe09c,
      emissive: 0xffb347,
      emissiveIntensity: 1.15,
      roughness: 0.35,
    });

    const uplightMat = new THREE.MeshBasicMaterial({
      map: this.textures.warmGlow,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.48,
    });

    const addUplightPool = (x: number, z: number, radius: number) => {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(radius, 20), uplightMat);
      const nx = getGroundHeight(x - 1.5, z) - getGroundHeight(x + 1.5, z);
      const nz = getGroundHeight(x, z - 1.5) - getGroundHeight(x, z + 1.5);
      _vec3A.set(nx, 3.0, nz).normalize();
      disc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _vec3A);
      disc.position.set(x, getGroundHeight(x, z) + 0.18, z);
      this.mapGroup.add(disc);
    };

    for (const b of mapData.buildings) {
      if (!b.name && !b.isHistoricOrWorship) continue;
      const gy = getGroundHeight(b.centerX, b.centerZ);

      if (b.name === 'svatý Mikuláš') {
        // Bespoke 3D church model includes full Baroque tower, astronomical clock & copper onion dome
        addUplightPool(b.centerX, b.centerZ, 18);
      } else if (b.name === 'Husův sbor') {
        // Iconic 1930 functionalist square bell tower + vertical lit glass slit + gleaming golden Hussite chalice (kalich)
        const g = new THREE.Group();
        g.position.set(b.centerX + 1.5, gy + b.height - 2.0, b.centerZ);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(3.4, 14.5, 3.4), whiteModMat);
        tower.position.y = 7.25;
        const slitX = new THREE.Mesh(new THREE.BoxGeometry(3.56, 6.2, 0.48), marqueeMat);
        slitX.position.y = 8.4;
        const slitZ = new THREE.Mesh(new THREE.BoxGeometry(0.48, 6.2, 3.56), marqueeMat);
        slitZ.position.y = 8.4;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.55, 3.9), stoneTrimMat);
        cap.position.y = 14.6;
        const chaliceBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.75, 0.5, 8), goldMat);
        chaliceBase.position.y = 15.1;
        const chaliceStem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.9, 8), goldMat);
        chaliceStem.position.y = 15.8;
        const chaliceCup = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.42, 1.25, 10), goldMat);
        chaliceCup.position.y = 16.8;
        g.add(tower, slitX, slitZ, cap, chaliceBase, chaliceStem, chaliceCup);
        this.mapGroup.add(g);
        addUplightPool(b.centerX, b.centerZ, 17);
      } else if (b.name === 'Gröbeho vila') {
        // Bespoke 3D Gröbeho vila includes Ionic loggia, staircase & twin Renaissance chimneys
        addUplightPool(b.centerX, b.centerZ, 22);
      } else if (b.name === 'Viniční altán' || b.name === 'Pavilon Grébovka') {
        addUplightPool(b.centerX, b.centerZ, 12);
      } else if (b.name === 'Rangherka') {
        // Bespoke 3D Vršovický zámeček includes central octagonal clock turret & corner finials
        addUplightPool(b.centerX, b.centerZ, 18);
      } else if (b.name === 'Vzlet') {
        // Warm glowing Art Deco cinema marquee canopy
        const mq = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 2.0), marqueeMat);
        mq.position.set(b.centerX, gy + 3.2, b.maxZ + 0.8);
        this.mapGroup.add(mq);
      } else if (b.isHistoricOrWorship) {
        // Automatic Gothic/Baroque tower & copper spire for any other historic / place_of_worship OSM building
        const g = new THREE.Group();
        g.position.set(b.centerX, gy + b.height - 1.5, b.centerZ);
        const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.5, 2.8), stoneTrimMat);
        shaft.position.y = 3.75;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.9, 5.2, 6), copperMat);
        spire.position.y = 10.1;
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 6), goldMat);
        finial.position.y = 12.8;
        g.add(shaft, spire, finial);
        this.mapGroup.add(g);
        addUplightPool(b.centerX, b.centerZ, 14);
      }
    }
  }

  /** Render Grébovka south-facing vineyard wooden trellis posts, wires, and frosted vine rows. */
  private buildVineyardRows(mapData: PragueMapData): void {
    const stakes: Vec2[] = [];
    const wireGeos: THREE.BufferGeometry[] = [];
    const hedgeGeos: THREE.BufferGeometry[] = [];

    for (const row of mapData.vineyardRows) {
      if (row.length < 2) continue;
      const a = row[0];
      const b = row[row.length - 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      if (len < 2) continue;

      const count = Math.max(3, Math.floor(len / 8.5));
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const px = a.x + dx * t;
        const pz = a.z + dz * t;
        stakes.push({ x: px, z: pz });

        if (i < count) {
          const t2 = (i + 1) / count;
          const nx = a.x + dx * t2;
          const nz = a.z + dz * t2;
          const y1 = getGroundHeight(px, pz);
          const y2 = getGroundHeight(nx, nz);
          const segLen = Math.hypot(nx - px, y2 - y1, nz - pz);
          const midX = (px + nx) * 0.5;
          const midY = (y1 + y2) * 0.5;
          const midZ = (pz + nz) * 0.5;
          const yaw = Math.atan2(nx - px, nz - pz);
          const pitch = -Math.asin(Math.max(-0.9, Math.min(0.9, (y2 - y1) / Math.max(0.01, segLen))));

          // Slender horizontal trellis rail
          const rail = new THREE.BoxGeometry(0.06, 0.06, segLen);
          rail.rotateX(pitch);
          rail.rotateY(yaw);
          rail.translate(midX, midY + 1.08, midZ);
          wireGeos.push(rail);

          // Low frosted winter vine ridge hugging the row
          const ridge = new THREE.BoxGeometry(0.42, 0.52, segLen * 0.96);
          ridge.rotateX(pitch);
          ridge.rotateY(yaw);
          ridge.translate(midX, midY + 0.58, midZ);
          hedgeGeos.push(ridge);

          // Add solid jumpable colliders along vineyard rows so player walks between rows or jumps over them
          const colSteps = Math.max(1, Math.ceil(segLen / 1.9));
          for (let cs = 0; cs <= colSteps; cs++) {
            const ct = cs / colSteps;
            this.propColliders.push({
              x: px + (nx - px) * ct,
              z: pz + (nz - pz) * ct,
              r: 0.48,
              height: 0.92,
            });
          }
        }
      }
    }
    if (stakes.length === 0) return;

    const stakeGeo = new THREE.CylinderGeometry(0.055, 0.075, 1.38, 5);
    const stakeMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.94 });
    const stakeInst = new THREE.InstancedMesh(stakeGeo, stakeMat, stakes.length);

    stakes.forEach((s, i) => {
      const gy = getGroundHeight(s.x, s.z);
      _mat4.makeTranslation(s.x, gy + 0.65, s.z);
      stakeInst.setMatrixAt(i, _mat4);
    });
    stakeInst.instanceMatrix.needsUpdate = true;
    stakeInst.computeBoundingSphere();
    this.mapGroup.add(stakeInst);

    if (wireGeos.length > 0) {
      const mergedWire = mergeGeometries(wireGeos, false);
      wireGeos.forEach((g) => g.dispose());
      if (mergedWire) {
        const wireMat = new THREE.MeshStandardMaterial({ color: 0x5c4734, roughness: 0.9 });
        this.mapGroup.add(new THREE.Mesh(mergedWire, wireMat));
      }
    }

    if (hedgeGeos.length > 0) {
      const mergedHedge = mergeGeometries(hedgeGeos, false);
      hedgeGeos.forEach((g) => g.dispose());
      if (mergedHedge) {
        const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x3b4f43, roughness: 0.94 });
        this.mapGroup.add(new THREE.Mesh(mergedHedge, hedgeMat));
      }
    }
  }

  /** Render real/mapped Grébovka park trees (conifers + bare/snowy winter deciduous trees) plus horizon forest ring. */
  private buildMappedParkTrees(mapData: PragueMapData): void {
    const conifers: { x: number; z: number; scale: number; tint: number }[] = [];
    const deciduous: { x: number; z: number; scale: number; tint: number }[] = [];

    const vrs = extractVrsovickaTracks(mapData.roads);
    const activeBuildings = mapData.buildings.filter((b) => !b.isPart && !REMOVED_BUILDING_IDS.has(b.id));

    mapData.trees.forEach((t, i) => {
      // Remove any trees blocking Vršovická tram tracks/car lanes, overlapping buildings (e.g. Francouzská), ice rink, or outdoor stairs
      if (isOnVrsovickaCorridor(t.x, t.z, vrs.eastbound, vrs.westbound, 5.4)) return;
      if (isPointNearAnyBuilding(t.x, t.z, activeBuildings, 2.3)) return;
      if (isPointOnAnyIceRink(t.x, t.z, 3.2)) return;
      if (sampleOutdoorStairsHeight(t.x, t.z, 0, 0) !== null) return;
      const item = { x: t.x, z: t.z, scale: t.scale, tint: hash(i * 17.3 + 1.1) };
      if (t.kind === 'conifer') conifers.push(item);
      else deciduous.push(item);
      // Tree trunk collider
      this.propColliders.push({ x: t.x, z: t.z, r: Math.min(0.85, 0.46 * t.scale) });
    });

    // Two requested deciduous trees on the small square (50.0699867, 14.4499411)
    SQUARE_EXTRA_TREES.forEach((p, idx) => {
      deciduous.push({ x: p.x, z: p.z, scale: 1.08 + idx * 0.14, tint: 0.32 + idx * 0.41 });
      this.propColliders.push({ x: p.x, z: p.z, r: 0.48 });
    });

    // Natural perimeter evergreen ring so map horizon blends organically
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      conifers.push({
        x: Math.cos(a) * (mapData.halfWidth + 14 + hash(i * 2.1) * 18),
        z: Math.sin(a) * (mapData.halfDepth + 14 + hash(i * 3.7) * 18),
        scale: 1.0 + hash(i * 5.3) * 0.65,
        tint: hash(i * 8.1),
      });
    }

    // Requested park tree grove south of Vršovická framing the view toward Vršovické nádraží (50.0656327, 14.4477152)
    const southGrove = latLonToWorld(50.06563274802341, 14.447715247036557);
    for (let i = 0; i < 24; i++) {
      const tx = southGrove.x + (hash(i * 19.7 + 3.1) - 0.5) * 68;
      const tz = southGrove.z + (hash(i * 23.3 + 5.7) - 0.5) * 20;
      if (isPointNearAnyBuilding(tx, tz, activeBuildings, 2.3)) continue;
      const item = { x: tx, z: tz, scale: 0.92 + hash(i * 11.9) * 0.52, tint: hash(i * 29.1) };
      if (i % 3 === 0) conifers.push(item);
      else deciduous.push(item);
    }

    // 1. Evergreen spruces (instanced trunks + pine cone + snow tip)
    if (conifers.length > 0) {
      const trunkGeo = new THREE.CylinderGeometry(0.24, 0.38, 2.2, 6);
      const tier1Geo = new THREE.ConeGeometry(2.05, 4.0, 7);
      const tier2Geo = new THREE.ConeGeometry(1.45, 3.1, 7);

      const trunkMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0x3b271c, roughness: 0.94 }));
      const leafMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }));
      const frostMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0x7b92b2, roughness: 0.92 }));

      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, conifers.length);
      const tier1 = new THREE.InstancedMesh(tier1Geo, leafMat, conifers.length);
      const tier2 = new THREE.InstancedMesh(tier2Geo, frostMat, conifers.length);

      conifers.forEach((s, i) => {
        const gy = getGroundHeight(s.x, s.z);
        _scale.setScalar(s.scale);
        _quat.setFromEuler(_euler.set(0, s.tint * Math.PI * 2, 0));

        _vec3A.set(s.x, gy + 1.0 * s.scale, s.z);
        _mat4.compose(_vec3A, _quat, _scale);
        trunks.setMatrixAt(i, _mat4);

        _vec3A.set(s.x, gy + 3.3 * s.scale, s.z);
        _mat4.compose(_vec3A, _quat, _scale);
        tier1.setMatrixAt(i, _mat4);
        _color.setHSL(0.39 + (s.tint - 0.5) * 0.04, 0.44, 0.14 + s.tint * 0.06);
        tier1.setColorAt(i, _color);

        _vec3A.set(s.x, gy + 5.4 * s.scale, s.z);
        _mat4.compose(_vec3A, _quat, _scale);
        tier2.setMatrixAt(i, _mat4);
      });

      trunks.instanceMatrix.needsUpdate = true;
      tier1.instanceMatrix.needsUpdate = true;
      tier2.instanceMatrix.needsUpdate = true;
      if (tier1.instanceColor) tier1.instanceColor.needsUpdate = true;
      trunks.computeBoundingSphere();
      tier1.computeBoundingSphere();
      tier2.computeBoundingSphere();
      this.mapGroup.add(trunks, tier1, tier2);
    }

    // 2. Deciduous winter park trees (tall trunks + softly sculpted snow-kissed crowns)
    if (deciduous.length > 0) {
      const dTrunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 4.4, 6);
      const dCrownGeo = new THREE.IcosahedronGeometry(2.1, 1);
      dCrownGeo.scale(1.12, 0.86, 1.05);
      const dCapGeo = new THREE.IcosahedronGeometry(1.55, 1);
      dCapGeo.scale(1.06, 0.56, 1.0);

      const dTrunkMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0x3b2f28, roughness: 0.94 }));
      const dCrownMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }));
      const dCapMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0x8ea3c0, roughness: 0.92 }));

      const dTrunks = new THREE.InstancedMesh(dTrunkGeo, dTrunkMat, deciduous.length);
      const dCrowns = new THREE.InstancedMesh(dCrownGeo, dCrownMat, deciduous.length);
      const dCaps = new THREE.InstancedMesh(dCapGeo, dCapMat, deciduous.length);

      deciduous.forEach((s, i) => {
        const gy = getGroundHeight(s.x, s.z);
        _scale.setScalar(s.scale);
        _quat.setFromEuler(_euler.set(0, s.tint * Math.PI * 2, 0));

        _vec3A.set(s.x, gy + 2.1 * s.scale, s.z);
        _mat4.compose(_vec3A, _quat, _scale);
        dTrunks.setMatrixAt(i, _mat4);

        _vec3A.set(s.x, gy + 4.9 * s.scale, s.z);
        _mat4.compose(_vec3A, _quat, _scale);
        dCrowns.setMatrixAt(i, _mat4);
        _color.setHSL(0.45 + (s.tint - 0.5) * 0.14, 0.16, 0.22 + s.tint * 0.08);
        dCrowns.setColorAt(i, _color);

        _vec3A.set(s.x, gy + 5.85 * s.scale, s.z);
        _mat4.compose(_vec3A, _quat, _scale);
        dCaps.setMatrixAt(i, _mat4);
      });

      dTrunks.instanceMatrix.needsUpdate = true;
      dCrowns.instanceMatrix.needsUpdate = true;
      dCaps.instanceMatrix.needsUpdate = true;
      if (dCrowns.instanceColor) dCrowns.instanceColor.needsUpdate = true;
      dTrunks.computeBoundingSphere();
      dCrowns.computeBoundingSphere();
      dCaps.computeBoundingSphere();
      this.mapGroup.add(dTrunks, dCrowns, dCaps);
    }
  }

  /** Render real OSM park & street benches (`amenity=bench`) aligned parallel to nearby paths using 2 InstancedMesh draw calls. */
  private buildInstancedBenches(
    mapData: PragueMapData,
    excludedSpots: { x: number; z: number; r: number }[] = [],
  ): void {
    const rawBenches = mapData.benches ?? [];
    if (rawBenches.length === 0) return;

    const sqTreeSpot = latLonToWorld(SQUARE_SMALL_TREE_SPOT.lat, SQUARE_SMALL_TREE_SPOT.lon);
    const benches = rawBenches.filter((p) => {
      if (isPointOnAnyIceRink(p.x, p.z, 2.4)) return false;
      if (distance2D(p.x, p.z, sqTreeSpot.x, sqTreeSpot.z) < 2.2) return false;
      for (let i = 0; i < excludedSpots.length; i++) {
        const ex = excludedSpots[i];
        if (distance2D(p.x, p.z, ex.x, ex.z) < ex.r) return false;
      }
      return true;
    });
    if (benches.length === 0) return;

    const findNearestRoadYaw = (x: number, z: number, fallback: number): number => {
      let bestDistSq = 18 * 18;
      let bestYaw = fallback;
      for (let r = 0; r < mapData.roads.length; r++) {
        const pts = mapData.roads[r].points;
        for (let j = 0; j < pts.length - 1; j++) {
          const ax = pts[j].x;
          const az = pts[j].z;
          const bx = pts[j + 1].x;
          const bz = pts[j + 1].z;
          const vx = bx - ax;
          const vz = bz - az;
          const lenSq = vx * vx + vz * vz;
          if (lenSq < 0.01) continue;
          const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / lenSq));
          const cx = ax + vx * t;
          const cz = az + vz * t;
          const dx = x - cx;
          const dz = z - cz;
          const dSq = dx * dx + dz * dz;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            // Face toward the road centerline (backrest away from the path)
            bestYaw = dSq > 0.04 ? Math.atan2(-dx, -dz) : Math.atan2(vx, vz) + Math.PI / 2;
          }
        }
      }
      return bestYaw;
    };

    const woodSeatGeo = new THREE.BoxGeometry(1.7, 0.12, 0.52);
    const woodBackGeo = new THREE.BoxGeometry(1.7, 0.42, 0.09);
    woodBackGeo.rotateX(-0.18);
    woodBackGeo.translate(0, 0.34, -0.24);
    const benchWoodGeo = mergeGeometries([woodSeatGeo.toNonIndexed(), woodBackGeo.toNonIndexed()], false);
    woodSeatGeo.dispose();
    woodBackGeo.dispose();

    const legLGeo = new THREE.BoxGeometry(0.09, 0.44, 0.48);
    legLGeo.translate(-0.7, -0.22, 0);
    const legRGeo = new THREE.BoxGeometry(0.09, 0.44, 0.48);
    legRGeo.translate(0.7, -0.22, 0);
    const benchIronGeo = mergeGeometries([legLGeo.toNonIndexed(), legRGeo.toNonIndexed()], false);
    legLGeo.dispose();
    legRGeo.dispose();

    if (!benchWoodGeo || !benchIronGeo) return;

    const woodMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0x6e472d, roughness: 0.88 }));
    const ironMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0x222730, roughness: 0.52, metalness: 0.72 }));
    const woodInst = new THREE.InstancedMesh(benchWoodGeo, woodMat, benches.length);
    const ironInst = new THREE.InstancedMesh(benchIronGeo, ironMat, benches.length);

    benches.forEach((p, i) => {
      const gy = getGroundHeight(p.x, p.z);
      const yaw = findNearestRoadYaw(p.x, p.z, hash(i * 17.3) * Math.PI * 2);
      _quat.setFromEuler(_euler.set(0, yaw, 0));
      _vec3A.set(p.x, gy + 0.46, p.z);
      _scale.setScalar(1);
      _mat4.compose(_vec3A, _quat, _scale);
      woodInst.setMatrixAt(i, _mat4);
      ironInst.setMatrixAt(i, _mat4);

      // Pair of jumpable circle colliders covering the 1.7m wide bench seat cleanly
      const bx = Math.cos(yaw) * 0.5;
      const bz = -Math.sin(yaw) * 0.5;
      this.propColliders.push(
        { x: p.x + bx, z: p.z + bz, r: 0.48, height: 0.88 },
        { x: p.x - bx, z: p.z - bz, r: 0.48, height: 0.88 },
      );
    });

    woodInst.instanceMatrix.needsUpdate = true;
    ironInst.instanceMatrix.needsUpdate = true;
    woodInst.computeBoundingSphere();
    ironInst.computeBoundingSphere();
    this.mapGroup.add(woodInst, ironInst);
  }

  private buildInstancedStreetLamps(mapData: PragueMapData): void {
    const spots: Vec2[] = [];
    const vrs = extractVrsovickaTracks(mapData.roads);
    const isBlockedByVrsOrRink = (x: number, z: number): boolean =>
      isOnVrsovickaCorridor(x, z, vrs.eastbound, vrs.westbound, 5.4) || isPointOnAnyIceRink(x, z, 2.2);

    // Prioritize real OpenStreetMap `highway=street_lamp` coordinates first
    if (mapData.lamps) {
      for (const lp of mapData.lamps) {
        if (distance2D(lp.x, lp.z, mapData.treeCenter.x, mapData.treeCenter.z) < 12) continue;
        if (isBlockedByVrsOrRink(lp.x, lp.z)) continue;
        spots.push(lp);
      }
    }

    const minSpacing = 26;
    for (let i = 0; i < mapData.roads.length && spots.length < 95; i++) {
      const road = mapData.roads[i];
      if (road.points.length < 2) continue;
      for (let j = 0; j < road.points.length; j += Math.max(1, Math.floor(road.points.length / 3))) {
        const pt = road.points[j];
        const next = road.points[Math.min(road.points.length - 1, j + 1)];
        const dx = next.x - pt.x;
        const dz = next.z - pt.z;
        const len = Math.hypot(dx, dz) || 1;
        const sideOffset = road.width * 0.55 + 1.0;
        const lx = pt.x + (-dz / len) * sideOffset;
        const lz = pt.z + (dx / len) * sideOffset;

        if (isBlockedByVrsOrRink(lx, lz)) continue;
        let tooClose = false;
        for (let k = 0; k < spots.length; k++) {
          if (distance2D(lx, lz, spots[k].x, spots[k].z) < minSpacing) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;
        if (distance2D(lx, lz, mapData.treeCenter.x, mapData.treeCenter.z) < 16) continue;
        let blocked = false;
        for (let bIdx = 0; bIdx < mapData.buildings.length; bIdx++) {
          const b = mapData.buildings[bIdx];
          if (lx > b.minX - 0.8 && lx < b.maxX + 0.8 && lz > b.minZ - 0.8 && lz < b.maxZ + 0.8) {
            blocked = true;
            break;
          }
        }
        if (!blocked) spots.push({ x: lx, z: lz });
      }
    }

    if (spots.length === 0) return;

    const poleGeo = new THREE.CylinderGeometry(0.1, 0.16, 4.6, 6);
    const bulbGeo = new THREE.SphereGeometry(0.32, 8, 6);
    const poolGeo = new THREE.CircleGeometry(7.8, 16);
    poolGeo.rotateX(-Math.PI / 2);

    const poleMat = this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color: 0x202733, roughness: 0.45, metalness: 0.72 }));
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd580 });
    const poolMat = new THREE.MeshBasicMaterial({
      map: this.textures.warmGlow,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.62,
    });

    const poles = new THREE.InstancedMesh(poleGeo, poleMat, spots.length);
    const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, spots.length);
    const pools = new THREE.InstancedMesh(poolGeo, poolMat, spots.length);

    const upZ = new THREE.Vector3(0, 1, 0);
    spots.forEach((p, i) => {
      const gy = getGroundHeight(p.x, p.z);
      _mat4.makeTranslation(p.x, gy + 2.3, p.z);
      poles.setMatrixAt(i, _mat4);
      _mat4.makeTranslation(p.x, gy + 4.78, p.z);
      bulbs.setMatrixAt(i, _mat4);
      const nx = getGroundHeight(p.x - 1.2, p.z) - getGroundHeight(p.x + 1.2, p.z);
      const nz = getGroundHeight(p.x, p.z - 1.2) - getGroundHeight(p.x, p.z + 1.2);
      _vec3A.set(nx, 2.4, nz).normalize();
      _quat.setFromUnitVectors(upZ, _vec3A);
      _scale.setScalar(1);
      _vec3A.set(p.x, gy + 0.16, p.z);
      _mat4.compose(_vec3A, _quat, _scale);
      pools.setMatrixAt(i, _mat4);
      this.propColliders.push({ x: p.x, z: p.z, r: 0.34 });
    });

    poles.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    pools.instanceMatrix.needsUpdate = true;
    poles.computeBoundingSphere();
    bulbs.computeBoundingSphere();
    pools.computeBoundingSphere();

    this.mapGroup.add(poles, bulbs, pools);
  }

  /** Add festive Christmas string lights around the main Grébovka tree plaza and Vršovické náměstí (batched draw calls). */
  private buildChristmasLights(mapData: PragueMapData, treeSpot: Vec2): void {
    const lineCoords: number[] = [];
    const bulbPositions: { x: number; y: number; z: number; color: number }[] = [];
    const postPositions: { x: number; z: number; h: number }[] = [];

    const addGarlandRing = (
      cx: number,
      cz: number,
      radius: number,
      postCount: number,
      postHeight: number,
      angleOffset = 0,
    ) => {
      const palette = [0xffe094, 0xffb35c, 0xfff0c4, 0xff755e];
      for (let i = 0; i < postCount; i++) {
        const a1 = angleOffset + (i / postCount) * Math.PI * 2;
        const a2 = angleOffset + ((i + 1) / postCount) * Math.PI * 2;
        const x1 = cx + Math.cos(a1) * radius;
        const z1 = cz + Math.sin(a1) * radius;
        const x2 = cx + Math.cos(a2) * radius;
        const z2 = cz + Math.sin(a2) * radius;
        const y1 = getGroundHeight(x1, z1) + postHeight;
        const y2 = getGroundHeight(x2, z2) + postHeight;
        postPositions.push({ x: x1, z: z1, h: postHeight });

        const segs = 7;
        for (let s = 0; s < segs; s++) {
          const t0 = s / segs;
          const t1 = (s + 1) / segs;
          const sag0 = Math.sin(t0 * Math.PI) * 1.1;
          const sag1 = Math.sin(t1 * Math.PI) * 1.1;
          const px0 = x1 + (x2 - x1) * t0;
          const pz0 = z1 + (z2 - z1) * t0;
          const py0 = y1 + (y2 - y1) * t0 - sag0;
          const px1 = x1 + (x2 - x1) * t1;
          const pz1 = z1 + (z2 - z1) * t1;
          const py1 = y1 + (y2 - y1) * t1 - sag1;
          lineCoords.push(px0, py0, pz0, px1, py1, pz1);
          if (s > 0) {
            bulbPositions.push({
              x: px0,
              y: py0 - 0.13,
              z: pz0,
              color: palette[(i * segs + s) % palette.length],
            });
          }
        }
      }
    };

    // Main Havlíčkovy sady / Grébovka Christmas tree plaza festoons (framed clear of spawn sightline & market stalls)
    addGarlandRing(treeSpot.x, treeSpot.z, 15.6, 8, 5.2, Math.PI / 8);
    // Secondary festive garland ring at Vršovické náměstí (beside sv. Mikuláš)
    addGarlandRing(mapData.landmarkSpots.vrsovice.x, mapData.landmarkSpots.vrsovice.z, 9.8, 6, 4.6, 0.2);

    if (postPositions.length > 0) {
      const postGeo = new THREE.CylinderGeometry(0.065, 0.115, 1.0, 6);
      const postMat = new THREE.MeshStandardMaterial({ color: 0x222a36, roughness: 0.48, metalness: 0.72 });
      const capGeo = new THREE.SphereGeometry(0.22, 8, 6);
      const capMat = new THREE.MeshBasicMaterial({ color: 0xffdd94 });
      const posts = new THREE.InstancedMesh(postGeo, postMat, postPositions.length);
      const caps = new THREE.InstancedMesh(capGeo, capMat, postPositions.length);
      _quat.identity();
      postPositions.forEach((p, i) => {
        const gy = getGroundHeight(p.x, p.z);
        _vec3A.set(p.x, gy + p.h * 0.5, p.z);
        _scale.set(1, p.h, 1);
        _mat4.compose(_vec3A, _quat, _scale);
        posts.setMatrixAt(i, _mat4);
        _mat4.makeTranslation(p.x, gy + p.h + 0.14, p.z);
        caps.setMatrixAt(i, _mat4);
        this.propColliders.push({ x: p.x, z: p.z, r: 0.26 });
      });
      posts.instanceMatrix.needsUpdate = true;
      caps.instanceMatrix.needsUpdate = true;
      posts.computeBoundingSphere();
      caps.computeBoundingSphere();
      this.mapGroup.add(posts, caps);
    }

    if (lineCoords.length > 0) {
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute(lineCoords, 3));
      const lm = new THREE.LineBasicMaterial({ color: 0x1b2230, transparent: true, opacity: 0.8 });
      this.mapGroup.add(new THREE.LineSegments(lg, lm));
    }

    if (bulbPositions.length > 0) {
      const bg = new THREE.SphereGeometry(0.17, 6, 5);
      const bm = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const bulbs = new THREE.InstancedMesh(bg, bm, bulbPositions.length);
      bulbPositions.forEach((b, i) => {
        _mat4.makeTranslation(b.x, b.y, b.z);
        bulbs.setMatrixAt(i, _mat4);
        bulbs.setColorAt(i, _color.setHex(b.color));
      });
      bulbs.instanceMatrix.needsUpdate = true;
      if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true;
      bulbs.computeBoundingSphere();
      this.mapGroup.add(bulbs);
    }
  }

  /** Spawn 28 strolling Prague winter pedestrians along real OSM paths/streets (~half carrying wrapped gifts). */
  private buildNpcs(mapData: PragueMapData, treeSpot: Vec2): void {
    const coatPalette = [0x3b4d63, 0x5c3d38, 0x3f5446, 0x6b5642, 0x4b4659, 0x7c3638, 0x555c66];
    const hatPalette = [0xc9a03d, 0x9c3235, 0x2f5f4d, 0xd4cfc4, 0x465a75, 0xa86438];
    const scarfPalette = [0xe8dfd0, 0xba4340, 0x2f6b53, 0xd8a845, 0x6982a1];
    const giftPalette = [0xc93538, 0x2d7a55, 0x3f6fa6, 0xd9a130, 0x8f4578];

    const longRoads = mapData.roads.filter((r) => {
      if (r.points.length < 3) return false;
      const len = distance2D(r.points[0].x, r.points[0].z, r.points[r.points.length - 1].x, r.points[r.points.length - 1].z);
      if (len < 18) return false;
      // Exclude paths that cut through the fenced Grébovka vineyard so NPCs walk around it cleanly
      const mid = r.points[Math.floor(r.points.length / 2)];
      if (isPointInAnyVineyard(mid.x, mid.z, this.vineyardPolys, 1.5)) return false;
      return true;
    });

    // Doubled pedestrian count (56 walkers total) spread across ALL quarters of the map!
    const nearTree = longRoads.filter((r) =>
      r.points.some((p) => distance2D(p.x, p.z, treeSpot.x, treeSpot.z) < 58),
    );
    const others = longRoads.filter((r) => !nearTree.includes(r));
    const chosen: RoadPath[] = [];
    for (let i = 0; i < Math.min(16, nearTree.length); i++) chosen.push(nearTree[i]);
    const remainingTarget = 56 - chosen.length;
    if (others.length > 0 && remainingTarget > 0) {
      for (let i = 0; i < remainingTarget; i++) {
        const idx = Math.floor((i * others.length) / remainingTarget);
        chosen.push(others[idx]);
      }
    }

    const dogCoatPalette = [0xb07c45, 0x3b332e, 0xd4c19a, 0x7a4f31, 0x8d8983];
    const leashMat = new THREE.LineBasicMaterial({ color: 0x3d281a, transparent: true, opacity: 0.9 });

    chosen.forEach((road, i) => {
      // First 5 walkers on Grébovka park paths bring a dog on a leash!
      const isDogWalker = i < 5 && nearTree.includes(road);
      const hasGift = !isDogWalker && hash(i * 13.7 + 0.5) < 0.56;
      const rig = createNpcCharacter(
        coatPalette[i % coatPalette.length],
        hatPalette[(i * 3 + 1) % hatPalette.length],
        scarfPalette[(i * 5 + 2) % scarfPalette.length],
        hasGift ? giftPalette[i % giftPalette.length] : null,
      );
      const segIdx = Math.floor(hash(i * 7.1) * Math.max(1, road.points.length - 1));
      const segT = hash(i * 19.3);
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const speed = isDogWalker ? 2.15 + hash(i * 4.7) * 0.65 : 2.0 + hash(i * 3.9) * 1.45;
      const sideOffset = road.kind === 'park' ? (hash(i * 23.1) - 0.5) * 1.1 : (dir * road.width * 0.28);

      let dogRig: DogRig | undefined;
      let leashLine: THREE.Line | undefined;
      if (isDogWalker) {
        dogRig = createDog(dogCoatPalette[i % dogCoatPalette.length], i % 2 === 0 ? 0xc93538 : 0xe0b248);
        this.mapGroup.add(dogRig.root);
        const lGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(),
          new THREE.Vector3(),
        ]);
        leashLine = new THREE.Line(lGeo, leashMat);
        leashLine.frustumCulled = false;
        this.mapGroup.add(leashLine);
      }

      const agent: NpcAgent = {
        rig,
        points: road.points,
        segIdx,
        segT,
        dir,
        speed,
        walkDist: hash(i * 11.1) * 10,
        hasGift,
        sideOffset,
        x: 0,
        z: 0,
        yaw: 0,
        bumpTimer: 0,
        avoidSide: i % 2 === 0 ? 1 : -1,
        stuckTimer: 0,
        hasDog: isDogWalker,
        dogRig,
        dogX: 0,
        dogZ: 0,
        dogYaw: 0,
        leashLine,
      };
      // Compute clean unobstructed spawn point right beside the road/path so zero NPCs spawn inside buildings or trees
      const spawnPt = this.getNpcRoadPoint(agent, agent.segIdx, agent.segT);
      const safe = resolvePlayerCollisions3D(
        this.grid,
        spawnPt.x,
        spawnPt.z,
        0.55,
        0,
        this.propGrid,
        this.platformGrid,
        VRSOVICKA_SOUTH_EXTEND,
      );
      agent.x = safe.x;
      agent.z = safe.z;
      agent.yaw = spawnPt.yaw;
      this.syncNpcMesh(agent);
      this.mapGroup.add(rig.root);
      this.npcAgents.push(agent);
    });
  }

  private getNpcRoadPoint(a: NpcAgent, segIdx: number, segT: number): { x: number; z: number; yaw: number } {
    const clampedIdx = Math.max(0, Math.min(a.points.length - 2, segIdx));
    const p0 = a.points[clampedIdx];
    const p1 = a.points[clampedIdx + 1];
    const dx = p1.x - p0.x;
    const dz = p1.z - p0.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;
    return {
      x: p0.x + dx * segT + nx * a.sideOffset,
      z: p0.z + dz * segT + nz * a.sideOffset,
      yaw: Math.atan2(dx * a.dir, dz * a.dir),
    };
  }

  private syncNpcMesh(a: NpcAgent): void {
    const gy = getTerrainHeight(a.x, a.z) + this.getBridgeDeckOffset(a.x, a.z);
    a.rig.root.position.set(a.x, gy, a.z);
    a.rig.root.rotation.y = a.yaw;

    // Position dog ahead of owner on a short leash, resolved against solid walls/trees/benches
    if (a.hasDog && a.dogRig && a.leashLine) {
      const forwardX = Math.sin(a.yaw);
      const forwardZ = Math.cos(a.yaw);
      const sideX = Math.cos(a.yaw);
      const sideZ = -Math.sin(a.yaw);
      const sway = Math.sin(a.walkDist * 1.1) * 0.25;
      const rawDogX = a.x + forwardX * 2.05 + sideX * (0.42 + sway);
      const rawDogZ = a.z + forwardZ * 2.05 + sideZ * (0.42 + sway);
      const safeDog = resolvePlayerCollisions3D(
        this.grid,
        rawDogX,
        rawDogZ,
        0.34,
        0,
        this.propGrid,
        this.platformGrid,
        VRSOVICKA_SOUTH_EXTEND,
      );
      const dxDog = safeDog.x;
      const dzDog = safeDog.z;
      const dgy = getTerrainHeight(dxDog, dzDog) + this.getBridgeDeckOffset(dxDog, dzDog);
      a.dogX = dxDog;
      a.dogZ = dzDog;
      a.dogYaw = a.yaw + sway * 0.35;
      a.dogRig.root.position.set(dxDog, dgy, dzDog);
      a.dogRig.root.rotation.y = a.dogYaw;

      const posAttr = a.leashLine.geometry.getAttribute('position') as THREE.BufferAttribute;
      posAttr.setXYZ(0, a.x + sideX * 0.34, gy + 1.04, a.z + sideZ * 0.34);
      posAttr.setXYZ(1, dxDog - Math.sin(a.dogYaw) * 0.25, dgy + 0.56, dzDog - Math.cos(a.dogYaw) * 0.25);
      posAttr.needsUpdate = true;
    }
  }

  private advanceNpcAnchor(a: NpcAgent, advanceDist: number): void {
    let rem = advanceDist;
    let safety = 0;
    while (rem > 0 && safety++ < 8) {
      const p0 = a.points[a.segIdx];
      const p1 = a.points[Math.min(a.points.length - 1, a.segIdx + 1)];
      const segLen = Math.max(0.5, Math.hypot(p1.x - p0.x, p1.z - p0.z));
      const dtSeg = rem / segLen;
      a.segT += dtSeg * a.dir;
      rem = 0;

      if (a.segT >= 1) {
        if (a.segIdx < a.points.length - 2) {
          rem = (a.segT - 1) * segLen;
          a.segIdx += 1;
          a.segT = 0;
        } else {
          a.segT = 1;
          a.dir = -1;
        }
      } else if (a.segT <= 0) {
        if (a.segIdx > 0) {
          rem = -a.segT * segLen;
          a.segIdx -= 1;
          a.segT = 1;
        } else {
          a.segT = 0;
          a.dir = 1;
        }
      }
    }
  }

  private updateNpcs(dt: number, elapsedSec: number): void {
    for (let i = 0; i < this.npcAgents.length; i++) {
      const a = this.npcAgents[i];
      if (a.bumpTimer > 0) {
        a.bumpTimer = Math.max(0, a.bumpTimer - dt);
        // Smoothly turn to face the player and pause briefly
        const targetYaw = Math.atan2(this.playerX - a.x, this.playerZ - a.z);
        const diff = wrapAngle(targetYaw - a.yaw);
        a.yaw += diff * (1 - Math.exp(-9 * dt));
        this.syncNpcMesh(a);

        a.rig.leftLeg.rotation.x *= 0.85;
        a.rig.rightLeg.rotation.x *= 0.85;
        a.rig.body.position.y = Math.sin(elapsedSec * 4.5 + i) * 0.03;
        if (a.dogRig) {
          a.dogRig.tail.rotation.y = Math.sin(elapsedSec * 14 + i) * 0.6;
          a.dogRig.legs.forEach((leg) => (leg.rotation.x *= 0.8));
        }
        continue;
      }

      const anchor = this.getNpcRoadPoint(a, a.segIdx, a.segT);
      const distToAnchor = Math.hypot(anchor.x - a.x, anchor.z - a.z);
      const step = a.speed * dt;

      // Advance the road anchor only when NPC keeps pace so detouring around walls/trees stays smooth
      if (distToAnchor < 3.4) {
        this.advanceNpcAnchor(a, step * 1.15 + Math.max(0, 1.8 - distToAnchor) * 0.5);
      }

      const target = this.getNpcRoadPoint(a, a.segIdx, a.segT);
      let steerTargetX = target.x;
      let steerTargetZ = target.z;
      // Keep NPCs walking cleanly around the Grébovka vineyard instead of getting stuck inside it
      if (
        this.vineyardPolys.length > 0 &&
        (isPointInAnyVineyard(a.x, a.z, this.vineyardPolys, 1.2) ||
          isPointInAnyVineyard(steerTargetX, steerTargetZ, this.vineyardPolys, 1.2))
      ) {
        const vx = a.x - -101.0;
        const vz = a.z - 10.0;
        const vLen = Math.hypot(vx, vz) || 1;
        steerTargetX = a.x + (vx / vLen) * 5.0 + (-vz / vLen) * 3.0 * a.avoidSide;
        steerTargetZ = a.z + (vz / vLen) * 5.0 + (vx / vLen) * 3.0 * a.avoidSide;
        if (isPointInAnyVineyard(a.x, a.z, this.vineyardPolys, 0.2)) {
          a.dir = a.dir === 1 ? -1 : 1;
        }
      }
      const steer = stepNpcWithAvoidance(
        this.grid,
        {
          x: a.x,
          z: a.z,
          targetX: steerTargetX,
          targetZ: steerTargetZ,
          speed: a.speed,
          dt,
          radius: 0.55,
          avoidSide: a.avoidSide,
          stuckTimer: a.stuckTimer,
          dir: a.dir,
        },
        this.propGrid,
        this.platformGrid,
        VRSOVICKA_SOUTH_EXTEND,
      );

      a.x = steer.x;
      a.z = steer.z;
      a.avoidSide = steer.avoidSide;
      a.stuckTimer = steer.stuckTimer;
      a.dir = steer.dir;
      a.walkDist += steer.moved;

      // Smoothly rotate NPC toward actual movement vector
      if (steer.moved > 0.002) {
        const desiredYaw = Math.atan2(steer.moveDirX, steer.moveDirZ);
        const diff = wrapAngle(desiredYaw - a.yaw);
        a.yaw += diff * (1 - Math.exp(-8.5 * dt));
      }

      this.syncNpcMesh(a);

      // Cozy walking gait synced to actual stride distance
      const swing = Math.sin(a.walkDist * 1.55) * 0.56;
      a.rig.leftLeg.rotation.x = swing;
      a.rig.rightLeg.rotation.x = -swing;
      if (!a.hasGift) {
        a.rig.leftArm.rotation.x = -swing * 0.65;
        a.rig.rightArm.rotation.x = swing * 0.65;
      }
      a.rig.body.position.y = Math.abs(Math.sin(a.walkDist * 1.55)) * 0.08;

      if (a.dogRig) {
        const trot = Math.sin(a.walkDist * 3.1) * 0.58;
        a.dogRig.legs[0].rotation.x = trot;
        a.dogRig.legs[1].rotation.x = -trot;
        a.dogRig.legs[2].rotation.x = -trot;
        a.dogRig.legs[3].rotation.x = trot;
        a.dogRig.body.position.y = Math.abs(Math.sin(a.walkDist * 3.1)) * 0.05;
        a.dogRig.tail.rotation.y = Math.sin(elapsedSec * 9.5 + i) * 0.42;
      }
    }
  }

  /** Spawn moving winter cars strictly on Vršovická (one-way EB/WB outer lanes) and Ruská (north street). */
  private buildCars(mapData: PragueMapData): void {
    const { ruska } = extractVrsovickaAndRuskaRoutes(mapData.roads);
    const { eastbound, westbound } = extractVrsovickaTracks(mapData.roads);
    const carColors = [0x9e2f30, 0x2f5378, 0xc7ccd4, 0x3b6149, 0x5c6470, 0xb88f3d];

    const addCarsOnRoute = (
      pts: Vec2[],
      count: number,
      baseSpeed: number,
      laneOffsetMag: number,
      colorOffset: number,
      oneWay: boolean,
    ) => {
      if (pts.length < 2) return;
      const segLengths: number[] = [];
      let total = 0;
      for (let i = 1; i < pts.length; i++) {
        const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
        segLengths.push(l);
        total += l;
      }
      if (total < 25) return;

      for (let i = 0; i < count; i++) {
        const dir: 1 | -1 = oneWay ? 1 : i % 2 === 0 ? 1 : -1;
        const rig = createCar(carColors[(i + colorOffset) % carColors.length], this.textures.warmGlow);
        const speed = baseSpeed + hash((i + colorOffset) * 7.3) * 2.4;
        const agent: CarAgent = {
          rig,
          points: pts,
          segLengths,
          totalLength: total,
          dist: ((i + 0.35) / count) * total,
          dir,
          cruiseSpeed: speed,
          currentSpeed: speed,
          slowTimer: 0,
          laneOffset: oneWay ? laneOffsetMag : dir * laneOffsetMag,
          oneWay,
          x: 0,
          z: 0,
          yaw: 0,
          wheelAngle: 0,
        };
        this.positionCar(agent);
        this.mapGroup.add(rig.root);
        this.cars.push(agent);
      }
    };

    // Vršovická cars drive strictly ONE-WAY on the right-hand outer edge of each carriageway (zero tram–car collision)
    addCarsOnRoute(eastbound, 2, 10.8, VRSOVICKA_ONEWAY_CAR_LANE_OFFSET, 0, true);
    addCarsOnRoute(westbound, 2, 10.4, VRSOVICKA_ONEWAY_CAR_LANE_OFFSET, 2, true);
    addCarsOnRoute(ruska, 3, 8.6, 1.8, 4, false);
    void polylineLength;
  }

  private positionCar(c: CarAgent): void {
    let rem = Math.max(0, Math.min(c.totalLength - 0.01, c.dist));
    let segIdx = 0;
    while (segIdx < c.segLengths.length - 1 && rem > c.segLengths[segIdx]) {
      rem -= c.segLengths[segIdx];
      segIdx++;
    }
    const segLen = Math.max(0.01, c.segLengths[segIdx]);
    const t = rem / segLen;
    const p0 = c.points[segIdx];
    const p1 = c.points[segIdx + 1];
    const dx = p1.x - p0.x;
    const dz = p1.z - p0.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;

    const x = p0.x + dx * t + nx * c.laneOffset;
    const z = p0.z + dz * t + nz * c.laneOffset;
    const gy = getGroundHeight(x, z) + this.getBridgeDeckOffset(x, z);

    // Sample terrain pitch along heading so car climbs hills & bridges cleanly
    const yaw = Math.atan2(dx * c.dir, dz * c.dir);
    const fx = Math.sin(yaw) * 1.8;
    const fz = Math.cos(yaw) * 1.8;
    const yFront = getGroundHeight(x + fx, z + fz) + this.getBridgeDeckOffset(x + fx, z + fz);
    const yBack = getGroundHeight(x - fx, z - fz) + this.getBridgeDeckOffset(x - fx, z - fz);
    const pitch = -Math.atan2(yFront - yBack, 3.6);

    c.x = x;
    c.z = z;
    c.yaw = yaw;
    c.rig.root.position.set(x, gy, z);
    c.rig.root.rotation.set(pitch, yaw, 0, 'YXZ');
  }

  private updateCars(dt: number): void {
    for (let i = 0; i < this.cars.length; i++) {
      const c = this.cars[i];
      if (c.slowTimer > 0) {
        c.slowTimer = Math.max(0, c.slowTimer - dt);
        const target = c.cruiseSpeed * 0.22;
        c.currentSpeed += (target - c.currentSpeed) * (1 - Math.exp(-8 * dt));
        c.rig.brakeMat.emissiveIntensity = 2.8;
      } else {
        c.currentSpeed += (c.cruiseSpeed - c.currentSpeed) * (1 - Math.exp(-2.8 * dt));
        c.rig.brakeMat.emissiveIntensity = 0.55;
      }

      const delta = c.currentSpeed * dt;
      c.dist += delta * c.dir;
      if (c.oneWay) {
        if (c.dist > c.totalLength) c.dist -= c.totalLength;
        else if (c.dist < 0) c.dist += c.totalLength;
      } else if (c.dist > c.totalLength) {
        c.dist = c.totalLength - 0.5;
        c.dir = -1;
        c.laneOffset = -Math.abs(c.laneOffset);
      } else if (c.dist < 0) {
        c.dist = 0.5;
        c.dir = 1;
        c.laneOffset = Math.abs(c.laneOffset);
      }

      this.positionCar(c);

      c.wheelAngle += delta / 0.36;
      for (const w of c.rig.wheels) {
        w.rotation.x = c.wheelAngle;
      }
    }
  }

  /** Build Grébovka historic ochre-cream plastered wall with recessed lower panels, piers, cornice & black wrought-iron top railing. */
  private buildGrebovkaPerimeterWall(mapData: PragueMapData): void {
    const grebovka = mapData.parks.find(
      (p) =>
        p.kind === 'park' &&
        p.polygon.length >= 20 &&
        p.polygon.some((v) => v.x < -190) &&
        p.polygon.some((v) => v.x > -70),
    );
    if (!grebovka) return;

    const wallGeos: THREE.BufferGeometry[] = [];
    const panelGeos: THREE.BufferGeometry[] = [];
    const plinthGeos: THREE.BufferGeometry[] = [];
    const corniceGeos: THREE.BufferGeometry[] = [];
    const ironGeos: THREE.BufferGeometry[] = [];
    const wallH = 1.02;
    const wallThick = 0.48;

    // Push any southern edge sitting inside Botič stream cleanly onto the park bank beside the stream
    const poly = offsetWallPolygonFromWaterways(grebovka.polygon, mapData.waterways, 4.6);
    // Deduplicate auto gates & suppress any extra road-crossing holes next to main gates (Bitcoin house & Kozácká)
    const gates = mergeWallGates(computeWallCrossingGates(poly, mapData.roads), WALL_GATE_REQUESTS);

    // Place Grébovka cream-pillared wrought-iron gates (*branky*) aligned along their nearest wall segment
    for (const req of WALL_GATE_REQUESTS) {
      let bestDist = Infinity;
      let bestYaw = 0;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const l2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((req.x - a.x) * dx + (req.z - a.z) * dz) / l2));
        const d = Math.hypot(req.x - (a.x + dx * t), req.z - (a.z + dz * t));
        if (d < bestDist) {
          bestDist = d;
          bestYaw = Math.atan2(dx, dz) + Math.PI / 2;
        }
      }
      const arch = createWallGateArch();
      arch.position.set(req.x, getGroundHeight(req.x, req.z), req.z);
      arch.rotation.y = bestYaw;
      this.mapGroup.add(arch);
    }

    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const edgeLen = Math.hypot(b.x - a.x, b.z - a.z);
      if (edgeLen < 1.2) continue;
      // Clip wall edge analytically to exact gate openings so walls meet gate piers flush with zero extra holes
      const solidSpans = clipWallSegmentToGates(a.x, a.z, b.x, b.z, gates);
      for (const span of solidSpans) {
        const spanLen = Math.hypot(span.x1 - span.x0, span.z1 - span.z0);
        const chunks = Math.max(1, Math.round(spanLen / 5.5));
        for (let c = 0; c < chunks; c++) {
          const t0 = c / chunks;
          const t1 = (c + 1) / chunks;
          const x0 = span.x0 + (span.x1 - span.x0) * t0;
          const z0 = span.z0 + (span.z1 - span.z0) * t0;
          const x1 = span.x0 + (span.x1 - span.x0) * t1;
          const z1 = span.z0 + (span.z1 - span.z0) * t1;
          const mx = (x0 + x1) * 0.5;
          const mz = (z0 + z1) * 0.5;

          const segLen = Math.hypot(x1 - x0, z1 - z0);
          const yaw = Math.atan2(x1 - x0, z1 - z0);
          const baseY = Math.min(getGroundHeight(x0, z0), getGroundHeight(x1, z1)) - 0.65;
          const groundTopY = Math.max(getGroundHeight(x0, z0), getGroundHeight(x1, z1));
          const topY = groundTopY + wallH;
          const geoH = Math.max(1.28, topY - baseY);

          // Main ochre-cream plastered masonry wall
          const gWall = new THREE.BoxGeometry(wallThick, geoH, segLen + 0.14);
          gWall.rotateY(yaw);
          gWall.translate(mx, baseY + geoH * 0.5, mz);
          wallGeos.push(gWall);

          // Dark stone base plinth along ground edge
          const gPlinth = new THREE.BoxGeometry(wallThick + 0.08, 0.24, segLen + 0.16);
          gPlinth.rotateY(yaw);
          gPlinth.translate(mx, groundTopY + 0.08, mz);
          plinthGeos.push(gPlinth);

          // Subtle recessed-look textured plaster panel protruding cleanly on both sides (zero Z-fighting)
          if (segLen > 1.8) {
            const gPanel = new THREE.BoxGeometry(wallThick + 0.04, 0.44, Math.max(0.8, segLen - 0.9));
            gPanel.rotateY(yaw);
            gPanel.translate(mx, groundTopY + 0.44, mz);
            panelGeos.push(gPanel);
          }

          // Classical projecting cornice coping along wall top
          const gCornice = new THREE.BoxGeometry(wallThick + 0.16, 0.12, segLen + 0.2);
          gCornice.rotateY(yaw);
          gCornice.translate(mx, topY + 0.05, mz);
          corniceGeos.push(gCornice);

          // Square cream pier with stepped cap at the start corner of every wall bay
          const gPier = new THREE.BoxGeometry(wallThick + 0.14, 0.46, 0.56);
          gPier.rotateY(yaw);
          gPier.translate(x0, groundTopY + wallH + 0.28, z0);
          wallGeos.push(gPier);
          const gPierCap = new THREE.BoxGeometry(wallThick + 0.24, 0.09, 0.66);
          gPierCap.rotateY(yaw);
          gPierCap.translate(x0, groundTopY + wallH + 0.54, z0);
          corniceGeos.push(gPierCap);

          // Low black wrought-iron top railing between piers (matching Grébovka wall photo!)
          const railSpan = Math.max(0.5, segLen - 0.48);
          const gTopRail = new THREE.BoxGeometry(0.05, 0.05, railSpan);
          gTopRail.rotateY(yaw);
          gTopRail.translate(mx, topY + 0.44, mz);
          ironGeos.push(gTopRail);
          const gBotRail = new THREE.BoxGeometry(0.05, 0.04, railSpan);
          gBotRail.rotateY(yaw);
          gBotRail.translate(mx, topY + 0.16, mz);
          ironGeos.push(gBotRail);
          const picketCount = Math.max(2, Math.floor(railSpan / 0.46));
          for (let pk = 0; pk < picketCount; pk++) {
            const pt = (pk + 0.5) / picketCount;
            const pOff = (pt - 0.5) * railSpan;
            const gPicket = new THREE.BoxGeometry(0.035, 0.34, 0.035);
            gPicket.translate(0, 0, pOff);
            gPicket.rotateY(yaw);
            gPicket.translate(mx, topY + 0.29, mz);
            ironGeos.push(gPicket);
          }

          // Solid jumpable collider keeps park gameplay smooth
          this.platformColliders.push({
            cx: mx,
            cz: mz,
            halfW: wallThick * 0.5,
            halfD: segLen * 0.5,
            yaw,
            topY: 0.86,
            walkableTop: false,
          });
        }
      }
    }

    const addMerged = (geos: THREE.BufferGeometry[], color: number, roughness: number, metalness = 0, castShadow = true) => {
      if (geos.length === 0) return;
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) return;
      const mesh = new THREE.Mesh(
        merged,
        this.applyOcclusionFade(new THREE.MeshStandardMaterial({ color, roughness, metalness })),
      );
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;
      this.mapGroup.add(mesh);
    };

    addMerged(wallGeos, 0xdccba1, 0.88, 0, true);      // Warm Grébovka ochre-cream plaster
    addMerged(panelGeos, 0xc9b68a, 0.94, 0, false);    // Textured lower plaster panels
    addMerged(plinthGeos, 0x777368, 0.9, 0, false);    // Ground stone plinth
    addMerged(corniceGeos, 0xe6d9b6, 0.84, 0, false);  // Classical coping & pier caps
    addMerged(ironGeos, 0x1d2128, 0.44, 0.72, false);  // Black wrought-iron top railing
  }

  /**
   * Build terrain-hugging twin steel tram tracks (subdivided <= 2.5 m so rails never sink into hills)
   * and spawn Tatra T3 trams running both directions on Moskevská–Francouzská AND Vršovická.
   */
  private buildTrams(mapData: PragueMapData): void {
    const railGeos: THREE.BufferGeometry[] = [];
    const bedGeos: THREE.BufferGeometry[] = [];

    const addTrackGeometry = (pts: Vec2[], railOffsets: number[], bedOffsets: number[]) => {
      // Subdivide every OSM segment into <= 2.5m pieces so rails hug every slope & bridge crest cleanly
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dxAll = b.x - a.x;
        const dzAll = b.z - a.z;
        const lenAll = Math.hypot(dxAll, dzAll);
        if (lenAll < 0.05) continue;
        const steps = Math.max(1, Math.ceil(lenAll / 2.5));
        const nx = -dzAll / lenAll;
        const nz = dxAll / lenAll;
        const yaw = Math.atan2(dxAll, dzAll);

        for (let s = 0; s < steps; s++) {
          const t0 = s / steps;
          const t1 = (s + 1) / steps;
          const ax = a.x + dxAll * t0;
          const az = a.z + dzAll * t0;
          const bx = a.x + dxAll * t1;
          const bz = a.z + dzAll * t1;
          const subLen = lenAll / steps;
          const mx = (ax + bx) * 0.5;
          const mz = (az + bz) * 0.5;

          const yaBase = getGroundHeight(ax, az) + this.getBridgeDeckOffset(ax, az);
          const ybBase = getGroundHeight(bx, bz) + this.getBridgeDeckOffset(bx, bz);
          const pitch = -Math.atan2(ybBase - yaBase, subLen);
          const yMid = (yaBase + ybBase) * 0.5;

          for (const bo of bedOffsets) {
            const gBed = new THREE.BoxGeometry(1.48, 0.05, subLen + 0.18);
            gBed.rotateX(pitch);
            gBed.rotateY(yaw);
            gBed.translate(mx + nx * bo, yMid + 0.19, mz + nz * bo);
            bedGeos.push(gBed);
          }
          for (const ro of railOffsets) {
            const gRail = new THREE.BoxGeometry(0.13, 0.07, subLen + 0.2);
            gRail.rotateX(pitch);
            gRail.rotateY(yaw);
            gRail.translate(mx + nx * ro, yMid + 0.24, mz + nz * ro);
            railGeos.push(gRail);
          }
        }
      }
    };

    const addDoubleTrack = (pts: Vec2[], laneHalf: number, count: number, seedOffset: number) => {
      if (pts.length < 2) return;
      const segLengths: number[] = [];
      let total = 0;
      for (let i = 1; i < pts.length; i++) {
        const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
        segLengths.push(l);
        total += l;
      }
      if (total < 40) return;

      addTrackGeometry(
        pts,
        [-(laneHalf + 0.6), -(laneHalf - 0.6), laneHalf - 0.6, laneHalf + 0.6],
        [-laneHalf, laneHalf],
      );

      for (let i = 0; i < count; i++) {
        const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
        const rig = createTatraT3Tram();
        const speed = 9.0 + hash((i + seedOffset) * 11.7) * 1.4;
        const agent: TramAgent = {
          rig,
          points: pts,
          segLengths,
          totalLength: total,
          dist: ((i + 0.25) / count) * total,
          dir,
          cruiseSpeed: speed,
          currentSpeed: speed,
          slowTimer: 0,
          laneOffset: dir * laneHalf,
          oneWay: false,
          x: 0,
          z: 0,
          yaw: 0,
        };
        this.positionTram(agent);
        this.mapGroup.add(rig.root);
        this.trams.push(agent);
      }
    };

    const addSingleTrack = (pts: Vec2[], count: number, seedOffset: number) => {
      if (pts.length < 2) return;
      const segLengths: number[] = [];
      let total = 0;
      for (let i = 1; i < pts.length; i++) {
        const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
        segLengths.push(l);
        total += l;
      }
      if (total < 40) return;

      // Strictly ONE continuous rail pair centered on the carriageway
      addTrackGeometry(pts, [-0.6, 0.6], [0]);

      for (let i = 0; i < count; i++) {
        const rig = createTatraT3Tram();
        const speed = 9.2 + hash((i + seedOffset) * 11.7) * 1.3;
        const agent: TramAgent = {
          rig,
          points: pts,
          segLengths,
          totalLength: total,
          dist: ((i + 0.25) / count) * total,
          dir: 1,
          cruiseSpeed: speed,
          currentSpeed: speed,
          slowTimer: 0,
          laneOffset: 0,
          oneWay: true,
          x: 0,
          z: 0,
          yaw: 0,
        };
        this.positionTram(agent);
        this.mapGroup.add(rig.root);
        this.trams.push(agent);
      }
    };

    const moskevskaPts = extractMoskevskaFrancouzskaTramRoute(mapData.roads);
    const vrsTracks = extractVrsovickaTracks(mapData.roads);

    // Moskevská–Francouzská: double track on shared corridor
    addDoubleTrack(moskevskaPts, 1.35, 4, 0);
    // Vršovická: strictly ONE continuous eastbound track + ONE continuous westbound track (no duplicates, no dead ends!)
    addSingleTrack(vrsTracks.eastbound, 2, 17);
    addSingleTrack(vrsTracks.westbound, 2, 31);

    if (bedGeos.length > 0) {
      const merged = mergeGeometries(bedGeos, false);
      bedGeos.forEach((g) => g.dispose());
      if (merged) {
        const bedMat = new THREE.MeshStandardMaterial({
          color: 0x262930,
          roughness: 0.9,
          metalness: 0.08,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
        const m = new THREE.Mesh(merged, bedMat);
        m.receiveShadow = true;
        this.mapGroup.add(m);
      }
    }
    if (railGeos.length > 0) {
      const merged = mergeGeometries(railGeos, false);
      railGeos.forEach((g) => g.dispose());
      if (merged) {
        const railMat = new THREE.MeshStandardMaterial({
          color: 0xaab3be,
          roughness: 0.28,
          metalness: 0.84,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        });
        this.mapGroup.add(new THREE.Mesh(merged, railMat));
      }
    }
  }

  private sampleTramCenterline(tAgent: TramAgent, dist: number): { x: number; z: number; nx: number; nz: number } {
    let rem = dist;
    if (tAgent.oneWay) {
      rem = ((rem % tAgent.totalLength) + tAgent.totalLength) % tAgent.totalLength;
    } else {
      rem = Math.max(0, Math.min(tAgent.totalLength - 0.01, rem));
    }
    let segIdx = 0;
    while (segIdx < tAgent.segLengths.length - 1 && rem > tAgent.segLengths[segIdx]) {
      rem -= tAgent.segLengths[segIdx];
      segIdx++;
    }
    const segLen = Math.max(0.01, tAgent.segLengths[segIdx]);
    const u = rem / segLen;
    const p0 = tAgent.points[segIdx];
    const p1 = tAgent.points[segIdx + 1];
    const dx = p1.x - p0.x;
    const dz = p1.z - p0.z;
    const len = Math.hypot(dx, dz) || 1;
    return {
      x: p0.x + dx * u,
      z: p0.z + dz * u,
      nx: -dz / len,
      nz: dx / len,
    };
  }

  private positionTram(tAgent: TramAgent): void {
    const bogieHalf = 2.4;
    const back = this.sampleTramCenterline(tAgent, tAgent.dist - bogieHalf * tAgent.dir);
    const front = this.sampleTramCenterline(tAgent, tAgent.dist + bogieHalf * tAgent.dir);
    const bx = back.x + back.nx * tAgent.laneOffset;
    const bz = back.z + back.nz * tAgent.laneOffset;
    const fxPt = front.x + front.nx * tAgent.laneOffset;
    const fzPt = front.z + front.nz * tAgent.laneOffset;

    const x = (bx + fxPt) * 0.5;
    const z = (bz + fzPt) * 0.5;
    const gy = getGroundHeight(x, z) + this.getBridgeDeckOffset(x, z);
    const yaw = Math.atan2(fxPt - bx, fzPt - bz);
    const fx = Math.sin(yaw) * 4.2;
    const fz = Math.cos(yaw) * 4.2;
    const yFront = getGroundHeight(x + fx, z + fz) + this.getBridgeDeckOffset(x + fx, z + fz);
    const yBack = getGroundHeight(x - fx, z - fz) + this.getBridgeDeckOffset(x - fx, z - fz);
    const pitch = -Math.atan2(yFront - yBack, 8.4);

    tAgent.x = x;
    tAgent.z = z;
    tAgent.yaw = yaw;
    tAgent.rig.root.position.set(x, gy, z);
    tAgent.rig.root.rotation.set(pitch, yaw, 0, 'YXZ');
  }

  private updateTrams(dt: number): void {
    for (let i = 0; i < this.trams.length; i++) {
      const tr = this.trams[i];
      if (tr.slowTimer > 0) {
        tr.slowTimer = Math.max(0, tr.slowTimer - dt);
        const target = tr.cruiseSpeed * 0.2;
        tr.currentSpeed += (target - tr.currentSpeed) * (1 - Math.exp(-8 * dt));
        tr.rig.brakeMat.emissiveIntensity = 2.8;
      } else {
        tr.currentSpeed += (tr.cruiseSpeed - tr.currentSpeed) * (1 - Math.exp(-2.8 * dt));
        tr.rig.brakeMat.emissiveIntensity = 0.7;
      }

      tr.dist += tr.currentSpeed * dt * tr.dir;
      if (tr.oneWay) {
        if (tr.dist > tr.totalLength) tr.dist -= tr.totalLength;
        else if (tr.dist < 0) tr.dist += tr.totalLength;
      } else if (tr.dist > tr.totalLength) {
        tr.dist = tr.totalLength - 0.5;
        tr.dir = -1;
        tr.laneOffset = -Math.abs(tr.laneOffset);
      } else if (tr.dist < 0) {
        tr.dist = 0.5;
        tr.dir = 1;
        tr.laneOffset = Math.abs(tr.laneOffset);
      }
      this.positionTram(tr);
    }
  }

  /** Spawn 14 playful hopping red squirrels inside Grébovka / Havlíčkovy sady park! */
  private buildGrebovkaSquirrels(mapData: PragueMapData, treeSpot: Vec2): void {
    const spots: Vec2[] = [];

    // Guaranteed visible squirrels playing right around the Grébovka tree plaza snow lawn
    const plazaOffsets: [number, number][] = [
      [-6.5, 9.5],
      [7.8, 10.5],
      [-13.5, 4.0],
      [14.5, 2.5],
      [-4.2, -13.0],
    ];
    for (const [ox, oz] of plazaOffsets) {
      const sp = findSafePoint(this.grid, treeSpot.x + ox, treeSpot.z + oz, 1.4, 12);
      spots.push(sp);
    }

    // Additional squirrels inside real OSM Grébovka park/wood/grass areas around vila, pavilon & altan
    const parkAnchors = [
      mapData.landmarkSpots.pavilon,
      mapData.landmarkSpots.vila,
      mapData.landmarkSpots.altan,
      treeSpot,
    ];
    for (let i = 0; i < 9; i++) {
      const anchor = parkAnchors[i % parkAnchors.length];
      const ang = hash(i * 19.7 + 1.3) * Math.PI * 2;
      const dist = 8 + hash(i * 7.3) * 28;
      const sx = anchor.x + Math.cos(ang) * dist;
      const sz = anchor.z + Math.sin(ang) * dist;
      spots.push(findSafePoint(this.grid, sx, sz, 1.4, 16));
    }

    spots.forEach((p, i) => {
      const rig = createSquirrel();
      rig.root.position.set(p.x, getTerrainHeight(p.x, p.z), p.z);
      const yaw = hash(i * 11.7) * Math.PI * 2;
      rig.root.rotation.y = yaw;
      this.mapGroup.add(rig.root);
      this.squirrels.push({
        rig,
        homeX: p.x,
        homeZ: p.z,
        x: p.x,
        z: p.z,
        startX: p.x,
        startZ: p.z,
        targetX: p.x,
        targetZ: p.z,
        yaw,
        hopping: false,
        timer: 0.3 + hash(i * 23.1) * 1.4,
        hopDuration: 0.42,
        hopHeight: 0.85,
        phase: hash(i * 5.9) * Math.PI * 2,
      });
    });
  }

  private updateSquirrels(dt: number, elapsedSec: number): void {
    for (let i = 0; i < this.squirrels.length; i++) {
      const s = this.squirrels[i];
      if (!s.hopping) {
        s.timer -= dt;
        // Cute idle tail twitch & alert bounce while sniffing the snow
        s.rig.tail.rotation.x = Math.sin(elapsedSec * 5.5 + s.phase) * 0.22;
        s.rig.body.rotation.x = 0;
        const gy = getTerrainHeight(s.x, s.z);
        s.rig.root.position.set(s.x, gy, s.z);

        if (s.timer <= 0) {
          // Pick a nearby hopping target inside Grébovka home patch (avoid buildings!)
          const ang = Math.random() * Math.PI * 2;
          const leapDist = 1.6 + Math.random() * 2.2;
          let tx = s.x + Math.cos(ang) * leapDist;
          let tz = s.z + Math.sin(ang) * leapDist;
          // Gently steer back if wandering far from home patch
          if (distance2D(tx, tz, s.homeX, s.homeZ) > 9.5) {
            const backAng = Math.atan2(s.homeZ - s.z, s.homeX - s.x);
            tx = s.x + Math.cos(backAng) * leapDist;
            tz = s.z + Math.sin(backAng) * leapDist;
          }
          const safeT = resolvePlayerCollisions(this.grid, tx, tz, 0.65);
          s.startX = s.x;
          s.startZ = s.z;
          s.targetX = safeT.x;
          s.targetZ = safeT.z;
          s.yaw = Math.atan2(s.targetX - s.startX, s.targetZ - s.startZ);
          s.rig.root.rotation.y = s.yaw;
          s.hopDuration = 0.38 + Math.random() * 0.16;
          s.hopHeight = 0.65 + Math.random() * 0.55;
          s.timer = 0;
          s.hopping = true;
        }
      } else {
        s.timer += dt;
        const t = Math.min(1, s.timer / s.hopDuration);
        s.x = s.startX + (s.targetX - s.startX) * t;
        s.z = s.startZ + (s.targetZ - s.startZ) * t;
        const arc = Math.sin(t * Math.PI);
        const gy = getTerrainHeight(s.x, s.z);
        s.rig.root.position.set(s.x, gy + arc * s.hopHeight, s.z);
        // Lean forward on takeoff, nose down slightly on landing + big fluffy tail sweep!
        s.rig.body.rotation.x = Math.cos(t * Math.PI) * -0.34;
        s.rig.tail.rotation.x = -0.38 + arc * 0.65;

        if (t >= 1) {
          s.hopping = false;
          s.rig.body.rotation.x = 0;
          s.timer = Math.random() < 0.45 ? 0.18 + Math.random() * 0.25 : 0.7 + Math.random() * 1.4;
        }
      }
    }
  }

  private showToast(text: string, duration = 2.8): void {
    this.toastText = text;
    this.toastTimer = duration;
    this.emitHud();
  }

  private setPhase(phase: GamePhase): void {
    this.phase = phase;
    document.body.dataset.state = phase;
    this.audio.setMusicPaused(phase !== 'playing');
    if (phase === 'playing') {
      this.mapOpen = false;
      this.keys.clear();
      this.joyX = 0;
      this.joyY = 0;
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }
    this.emitHud();
  }

  private buildCookies(mapData: PragueMapData): void {
    this.cookies = generateCookieSpots(mapData.roads, 28, 26).filter(
      (c) => !isPointOnAnyIceRink(c.x, c.z, 1.5),
    );
    this.cookieRigs = [];
    for (let i = 0; i < this.cookies.length; i++) {
      const c = this.cookies[i];
      const rig = createChristmasCookieRig(c.kind, this.textures.warmGlow);
      const gy = getGroundHeight(c.x, c.z) + this.getBridgeDeckOffset(c.x, c.z);
      rig.group.position.set(c.x, gy, c.z);
      this.mapGroup.add(rig.group);
      this.cookieRigs.push(rig);
    }
  }

  private updateCookies(dt: number, elapsedSec: number): void {
    const respawned = stepCookieRespawns(this.cookies, dt);
    for (const idx of respawned) {
      const rig = this.cookieRigs[idx];
      if (rig) rig.group.visible = true;
    }

    for (let i = 0; i < this.cookies.length; i++) {
      const c = this.cookies[i];
      const rig = this.cookieRigs[i];
      if (!rig) continue;
      if (c.respawnTimer > 0) {
        rig.group.visible = false;
        continue;
      }
      rig.group.visible = true;
      rig.body.position.y = 0.85 + Math.sin(elapsedSec * 3.1 + i * 0.9) * 0.16;
      rig.body.rotation.y = elapsedSec * 1.45 + i * 0.7;
      const pulse = 1 + Math.sin(elapsedSec * 4.2 + i) * 0.1;
      rig.halo.scale.set(pulse, pulse, 1);
    }

    if (this.phase === 'playing') {
      const picked = tryCollectCookie(this.cookies, this.playerX, this.playerY, this.playerZ, 2.0);
      if (picked >= 0) {
        const c = this.cookies[picked];
        const rig = this.cookieRigs[picked];
        if (rig) rig.group.visible = false;
        this.cookiesCollected += 1;
        applyCookieBoost(this.sprintState);
        const cy = getGroundHeight(c.x, c.z) + this.getBridgeDeckOffset(c.x, c.z);
        this.spawnBurst(c.x, cy + 1.0, c.z, 0xffd766, 16);
        this.audio.playCookiePickup();
        this.emitHud();
      }
    }

    // Animate & collect bonus cookies dropped from Ďolíček goals
    for (let i = 0; i < this.bonusCookies.length; i++) {
      const bc = this.bonusCookies[i];
      if (bc.collected) continue;
      bc.rig.group.visible = true;
      bc.rig.body.position.y = 0.85 + Math.sin(elapsedSec * 3.4 + bc.phase) * 0.16;
      bc.rig.body.rotation.y = elapsedSec * 1.65 + bc.phase;
      const pulse = 1 + Math.sin(elapsedSec * 4.5 + bc.phase) * 0.12;
      bc.rig.halo.scale.set(pulse, pulse, 1);
      if (this.phase === 'playing') {
        const d = Math.hypot(this.playerX - bc.x, this.playerZ - bc.z);
        if (d <= 2.0 && this.playerY < 2.1) {
          bc.collected = true;
          bc.rig.group.visible = false;
          this.cookiesCollected += 1;
          applyCookieBoost(this.sprintState);
          this.spawnBurst(bc.x, bc.worldY + 1.0, bc.z, 0xffd766, 18);
          this.audio.playCookiePickup();
          this.emitHud();
        }
      }
    }
  }

  private snapCameraToPlayer(): void {
    this.lastValidPlayerX = Number.isFinite(this.playerX) ? this.playerX : this.treeSpot.x;
    this.lastValidPlayerZ = Number.isFinite(this.playerZ) ? this.playerZ : this.treeSpot.z;
    this.lastValidPlayerY = Number.isFinite(this.playerY) ? this.playerY : 0;
    const pgY = getTerrainHeight(this.playerX, this.playerZ);
    const camDist = this.isMobile ? 15.0 : 13.5;
    const camHeight = 5.4 + this.camPitch * 7.2;
    const cx = this.playerX + Math.sin(this.camYaw) * camDist;
    const cz = this.playerZ + Math.cos(this.camYaw) * camDist;
    const midY = getTerrainHeight((this.playerX + cx) * 0.5, (this.playerZ + cz) * 0.5);
    const cy = Math.max(pgY + this.playerY + camHeight, getTerrainHeight(cx, cz) + 2.8, midY + 2.6);
    this.camPos.set(cx, cy, cz);
    this.camTarget.set(this.playerX, pgY + this.playerY + 2.4, this.playerZ);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  public startGame(): void {
    this.audio.unlock();
    if (this.phase === 'gameover' || this.questState.allComplete) {
      this.restartGame();
      return;
    }
    this.camYaw = this.playerYaw + Math.PI;
    this.snapCameraToPlayer();
    this.setPhase('playing');
  }

  public pauseGame(): void {
    this.mapOpen = false;
    if (this.phase === 'playing') this.setPhase('paused');
  }

  public openMap(): void {
    this.audio.unlock();
    if (this.phase === 'gameover' || this.questState.allComplete) return;
    if (this.phase === 'playing' || this.phase === 'paused') {
      this.mapOpen = true;
      this.setPhase('paused');
    }
  }

  public closeMap(): void {
    if (this.phase === 'gameover' || this.questState.allComplete) {
      this.mapOpen = false;
      return;
    }
    if (this.mapOpen) {
      this.mapOpen = false;
      this.setPhase('playing');
    }
  }

  public toggleMap(): void {
    if (this.phase === 'gameover' || this.questState.allComplete) return;
    if (this.mapOpen) this.closeMap();
    else this.openMap();
  }

  public resumeGame(): void {
    this.audio.unlock();
    this.mapOpen = false;
    if (this.phase === 'paused' && !this.questState.allComplete) this.setPhase('playing');
  }

  public setCharacter(id: CharacterId): void {
    if (this.selectedCharacterId === id) return;
    this.selectedCharacterId = id;
    if (this.playerRig) {
      const prevPos = this.playerRig.root.position.clone();
      const prevYaw = this.playerRig.root.rotation.y;
      this.scene.remove(this.playerRig.root);
      this.playerRig = createPlayerCharacter(
        this.textures.contactShadow,
        this.textures.warmGlow,
        this.selectedCharacterId,
      );
      this.playerRig.root.position.copy(prevPos);
      this.playerRig.root.rotation.y = prevYaw;
      this.scene.add(this.playerRig.root);
    }
    this.emitHud();
  }

  public returnToTitle(): void {
    this.mapOpen = false;
    this.keys.clear();
    // Always reset the finished/in-progress run so returning to title opens a fresh character-selection run
    this.applyMapData(this.mapData, true);
    if (this.treeRig) {
      (this.treeRig.star.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4;
      (this.treeRig.starHalo.material as THREE.MeshBasicMaterial).opacity = 0.72;
      this.treeRig.bulbsMat.emissiveIntensity = 1.35;
    }
    if (this.treeLight) this.treeLight.intensity = 44;
    this.toastText = null;
    this.toastTimer = 0;
    this.setPhase('title');
  }

  public restartGame(): void {
    this.audio.unlock();
    this.mapOpen = false;
    this.lastShadowCellKey = null;
    this.applyMapData(this.mapData, true);
    (this.treeRig.star.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4;
    (this.treeRig.starHalo.material as THREE.MeshBasicMaterial).opacity = 0.72;
    this.treeRig.bulbsMat.emissiveIntensity = 1.35;
    this.treeLight.intensity = 44;
    this.toastText = null;
    this.toastTimer = 0;
    this.camYaw = this.playerYaw + Math.PI;
    this.snapCameraToPlayer();
    this.setPhase('playing');
  }

  public toggleMute(): boolean {
    const m = this.audio.toggleMute();
    this.emitHud();
    return m;
  }

  public setJoystick(x: number, y: number): void {
    this.joyX = x;
    this.joyY = y;
  }

  public triggerJump(): void {
    this.audio.unlock();
    if (this.phase === 'playing') {
      this.jumpBufferTimer = 0.14;
    }
  }

  public triggerSprint(): void {
    this.audio.unlock();
    if (this.phase === 'playing') {
      const started = tryActivateSprint(this.sprintState);
      if (started) {
        this.audio.playFootstep(true);
        this.emitHud();
      }
    }
  }

  private bindEvents(): void {
    const canvas = this.renderer.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      const code = e.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space' ||
        code === 'Tab'
      ) {
        e.preventDefault();
      }
      this.audio.unlock();

      // After completing the game, block all shortcuts so the player cannot jump back into the finished run
      if (this.phase === 'gameover' || this.questState.allComplete) {
        return;
      }

      if (this.phase === 'title' && (code === 'Enter' || code === 'Space')) {
        this.startGame();
        return;
      }
      if (code === 'KeyM') {
        this.toggleMute();
        return;
      }
      if (code === 'Tab' && (this.phase === 'playing' || this.mapOpen)) {
        this.toggleMap();
        return;
      }
      if (code === 'Escape' || code === 'KeyP') {
        if (this.mapOpen) this.closeMap();
        else if (this.phase === 'playing') this.pauseGame();
        else if (this.phase === 'paused') this.resumeGame();
        return;
      }
      if (code === 'KeyR' && (this.phase === 'playing' || this.phase === 'paused')) {
        this.restartGame();
        return;
      }
      if (code === 'Space' && !e.repeat && this.phase === 'playing') {
        this.jumpBufferTimer = 0.14;
      }
      this.keys.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      this.keys.delete(e.code);
      if (e.code === 'Space' && this.playerVy > 0) {
        this.playerVy *= 0.55;
      }
    };

    const onBlur = () => {
      this.keys.clear();
      this.joyX = 0;
      this.joyY = 0;
      this.draggingCam = false;
    };

    const onVisibilityChange = () => {
      onBlur();
      if (document.hidden) {
        this.loopPausedForHidden = true;
        cancelAnimationFrame(this.frameId);
        clearTimeout(this.frameId);
        this.audio.setSuspended(true);
      } else if (!this.disposed && !this.loopPausedForContextLoss) {
        cancelAnimationFrame(this.frameId);
        clearTimeout(this.frameId);
        this.audio.setSuspended(false);
        this.loopPausedForHidden = false;
        this.lastTime = performance.now();
        this.lastRenderTime = 0;
        this.accumDt = 0;
        this.tick();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.target !== canvas || this.phase !== 'playing') return;
      this.audio.unlock();
      this.draggingCam = true;
      this.timeSinceManualOrbit = 0;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!this.draggingCam || this.phase !== 'playing') return;
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.camYaw -= dx * 0.0055;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.004, 0.22, 0.85);
      this.timeSinceManualOrbit = 0;
    };

    const onPointerUp = () => {
      if (this.draggingCam) this.timeSinceManualOrbit = 0;
      this.draggingCam = false;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (this.disposed) return;
      this.contextLostCount += 1;
      // Automatic Safe Mode on the very first WebGL context loss
      if (!this.lowMemoryMode) {
        this.lowMemoryMode = true;
        persistLowMemoryFlag(true);
      }
      this.loopPausedForContextLoss = true;
      cancelAnimationFrame(this.frameId);
      clearTimeout(this.frameId);
      if (this.contextLostTimer !== null) {
        window.clearTimeout(this.contextLostTimer);
        this.contextLostTimer = null;
      }
      this.disposeSceneResources();
      this.callbacks.onContextLost?.(true, {
        contextLostCount: this.contextLostCount,
        lowMemoryMode: this.lowMemoryMode,
      });
    };

    const onContextRestored = () => {
      if (this.disposed) return;
      if (this.contextLostTimer !== null) {
        window.clearTimeout(this.contextLostTimer);
        this.contextLostTimer = null;
      }
      // Ask App shell to cleanly re-initialize renderer, textures & InstancedMesh in Safe Mode
      this.callbacks.onContextRestored?.();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    this.lastCanvasW = this.container.clientWidth || window.innerWidth;
    this.lastCanvasH = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.resizeObserver = new ResizeObserver(() => {
      if (this.disposed || this.loopPausedForContextLoss || this.sceneDisposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = Math.max(1, this.container.clientHeight || window.innerHeight);
      if (Math.abs(w - this.lastCanvasW) < 1 && Math.abs(h - this.lastCanvasH) < 1) return;
      this.lastCanvasW = w;
      this.lastCanvasH = h;
      const nextPerf = getPerformanceProfile({
        isMobile: this.isMobile,
        isSoftwareGl: this.isSoftwareGl,
        devicePixelRatio: window.devicePixelRatio || 1,
        phase: this.phase,
        lowMemoryMode: this.lowMemoryMode,
      });
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(nextPerf.pixelRatio);
      this.renderer.setSize(w, h);
    });
    this.resizeObserver.observe(this.container);

    this.cleanupListeners = () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      this.resizeObserver?.disconnect();
    };
  }

  private cleanupListeners: () => void = () => {};

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function' || gl.isContextLost?.()) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed || this.loopPausedForContextLoss || gl.isContextLost?.()) {
        if (sync && !gl.isContextLost?.()) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed || this.loopPausedForContextLoss) return;

    // Completely halt rendering & simulation while tab is hidden (0% CPU/GPU usage)
    if (typeof document !== 'undefined' && document.hidden) {
      this.loopPausedForHidden = true;
      return;
    }

    const now = performance.now();
    const rawDt = Math.max(0, (now - (this.lastTime || now)) * 0.001);
    this.lastTime = now;
    this.accumDt += Math.min(rawDt, 0.05);

    const perf = getPerformanceProfile({
      isMobile: this.isMobile,
      isSoftwareGl: this.isSoftwareGl,
      devicePixelRatio: window.devicePixelRatio || 1,
      phase: this.phase,
      lowMemoryMode: this.lowMemoryMode,
    });

    if (shouldStepFrame(this.lastRenderTime, now, perf.targetFps)) {
      this.lastRenderTime = now;
      const dt = Math.min(Math.max(this.accumDt, 0.001), 0.05);
      this.accumDt = 0;

      // Rolling 500ms FPS counter for toggleable diagnostics
      this.fpsSampleFrames += 1;
      if (this.fpsSampleStartMs <= 0) this.fpsSampleStartMs = now;
      const fpsElapsed = now - this.fpsSampleStartMs;
      if (fpsElapsed >= 500) {
        this.currentFps = Math.round((this.fpsSampleFrames * 1000) / fpsElapsed);
        this.fpsSampleFrames = 0;
        this.fpsSampleStartMs = now;
      }

      if (this.chunkCullTimer > 0) this.chunkCullTimer = Math.max(0, this.chunkCullTimer - dt);
      this.updateSimulation(dt, now * 0.001);
      this.updateChunkCulling(false);

      // Recover automatically if any coordinate ever turns non-finite (prevents blue blank camera view)
      if (
        !Number.isFinite(this.camera.position.x) ||
        !Number.isFinite(this.camera.position.y) ||
        !Number.isFinite(this.camera.position.z) ||
        !Number.isFinite(this.camTarget.x) ||
        !Number.isFinite(this.camTarget.y) ||
        !Number.isFinite(this.camTarget.z)
      ) {
        this.playerX = Number.isFinite(this.lastValidPlayerX) ? this.lastValidPlayerX : this.treeSpot.x;
        this.playerZ = Number.isFinite(this.lastValidPlayerZ) ? this.lastValidPlayerZ : this.treeSpot.z;
        this.playerY = Number.isFinite(this.lastValidPlayerY) ? this.lastValidPlayerY : 0;
        this.playerVelX = 0;
        this.playerVelZ = 0;
        this.knockbackVx = 0;
        this.knockbackVz = 0;
        this.camYaw = wrapAngle(this.camYaw);
        this.camPitch = 0.42;
        this.snapCameraToPlayer();
      }
      const gl = this.renderer.getContext();
      if (!gl || gl.isContextLost?.()) {
        this.contextLostCount += 1;
        if (!this.lowMemoryMode) {
          this.lowMemoryMode = true;
          persistLowMemoryFlag(true);
        }
        this.loopPausedForContextLoss = true;
        this.disposeSceneResources();
        this.callbacks.onContextLost?.(true, {
          contextLostCount: this.contextLostCount,
          lowMemoryMode: this.lowMemoryMode,
        });
        return;
      }
      if (!this.cutsceneActive) {
        if (this.skyMesh) {
          this.skyMesh.position.set(this.camera.position.x, 0, this.camera.position.z);
        }
        try {
          this.renderer.render(this.scene, this.camera);
        } catch (err) {
          console.warn('Render frame skipped:', err);
        }
      }
    }

    if (this.loopPausedForHidden || this.loopPausedForContextLoss || this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private updateSimulation(dt: number, elapsedSec: number): void {
    if (this.phase !== 'paused') {
      this.updateSnow(dt, elapsedSec);
      this.updateParticles(dt);
      this.updateAmbientQuestAnimations(elapsedSec);
      this.updateNpcs(dt, elapsedSec);
      this.updateSquirrels(dt, elapsedSec);
      this.updateCars(dt);
      this.updateTrams(dt);
      this.updateCookies(dt, elapsedSec);
      // Animate 3 skaters gliding slowly at constant linear speed along each rounded-rectangle ice rink
      for (let rIdx = 0; rIdx < this.iceRinks.length; rIdx++) {
        const { rig, tracks } = this.iceRinks[rIdx];
        for (let i = 0; i < rig.skaters.length; i++) {
          const sk = rig.skaters[i];
          const track = tracks[i];
          if (!track || track.totalLen <= 0.1) continue;
          const speedUnits = 1.45 + i * 0.22; // Calm constant world-units/sec speed (no straight-edge jumps!)
          const dist = elapsedSec * speedUnits + (sk.phase / (Math.PI * 2)) * track.totalLen;
          const sample = sampleArcLengthTrack(track, dist, 0.45);
          sk.root.position.set(sample.x, 0.2, sample.z);
          sk.root.rotation.y = sample.yaw;
          const stride = Math.sin(elapsedSec * 2.8 + sk.phase) * 0.28;
          sk.legL.rotation.x = stride;
          sk.legR.rotation.x = -stride;
        }
      }
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastText = null;
        this.emitHud();
      }
    }

    if (this.phase === 'title') {
      this.occUniforms.uOccActive.value = 0.0;
      this.titleAngle += dt * 0.14;
      const tc = this.treeSpot;
      const tgy = getGroundHeight(tc.x, tc.z);
      const radius = 32;
      this.camera.position.set(
        tc.x + Math.cos(this.titleAngle) * radius,
        tgy + 15.5 + Math.sin(elapsedSec * 0.35) * 1.4,
        tc.z + Math.sin(this.titleAngle) * radius,
      );
      this.camera.lookAt(tc.x, tgy + 7.2, tc.z);
      this.playerRig.compassArrow.visible = false;
      this.playerLight.position.set(this.playerX, getGroundHeight(this.playerX, this.playerZ) + 2.5, this.playerZ);
      return;
    }

    if (this.phase === 'paused') {
      return;
    }

    if (this.phase === 'playing' && !this.questState.allComplete) {
      this.questState.elapsedSeconds += dt;
    }

    if (this.keys.has('KeyQ')) {
      this.camYaw += dt * 1.9;
      this.timeSinceManualOrbit = 0;
    }
    if (this.keys.has('KeyE')) {
      this.camYaw -= dt * 1.9;
      this.timeSinceManualOrbit = 0;
    }

    let inputForward = 0;
    let inputRight = 0;
    if (this.phase === 'playing') {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inputForward += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inputForward -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inputRight += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inputRight -= 1;

      inputRight += this.joyX;
      inputForward -= this.joyY;
    }

    const inputLen = Math.hypot(inputForward, inputRight);
    const clampedLen = Math.min(1, inputLen);
    const normFwd = inputLen > 0.01 ? inputForward / inputLen : 0;
    const normRight = inputLen > 0.01 ? inputRight / inputLen : 0;

    const fwdX = -Math.sin(this.camYaw);
    const fwdZ = -Math.cos(this.camYaw);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);

    const moveX = (fwdX * normFwd + rightX * normRight) * clampedLen;
    const moveZ = (fwdZ * normFwd + rightZ * normRight) * clampedLen;

    // 5s active / 30s cooldown sprint state (Shift on desktop, Běh button on mobile, +2s cookie boost)
    const shiftHeld =
      this.phase === 'playing' && (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'));
    stepSprint(this.sprintState, dt, shiftHeld);
    const sprinting = this.sprintState.isSprinting;
    const speed = sprinting ? SPRINT_SPEED : WALK_SPEED;

    if (this.carHitCooldown > 0) this.carHitCooldown = Math.max(0, this.carHitCooldown - dt);
    if (this.npcBumpSoundCooldown > 0) this.npcBumpSoundCooldown = Math.max(0, this.npcBumpSoundCooldown - dt);

    // Decay car-impact knockback impulse smoothly
    const kbDecay = Math.exp(-5.8 * dt);
    this.knockbackVx *= kbDecay;
    this.knockbackVz *= kbDecay;

    // Slippery ice skating momentum while on either rounded-rectangle ice rink!
    const onIce = this.iceRinks.length > 0 && isPointOnAnyIceRink(this.playerX, this.playerZ);
    const targetVx = moveX * speed;
    const targetVz = moveZ * speed;
    if (onIce) {
      const blend = inputLen > 0.05 ? 1 - Math.exp(-1.7 * dt) : 1 - Math.exp(-0.95 * dt);
      this.playerVelX += (targetVx - this.playerVelX) * blend;
      this.playerVelZ += (targetVz - this.playerVelZ) * blend;
    } else {
      const grip = 1 - Math.exp(-18 * dt);
      this.playerVelX += (targetVx - this.playerVelX) * grip;
      this.playerVelZ += (targetVz - this.playerVelZ) * grip;
    }

    const nextX = this.playerX + (this.playerVelX + this.knockbackVx) * dt;
    const nextZ = this.playerZ + (this.playerVelZ + this.knockbackVz) * dt;

    const resolved = resolvePlayerCollisions3D(
      this.grid,
      nextX,
      nextZ,
      PLAYER_RADIUS,
      this.playerY,
      this.propGrid,
      this.platformGrid,
      VRSOVICKA_SOUTH_EXTEND,
    );
    let px = resolved.x;
    let pz = resolved.z;

    // Collide with strolling pedestrians & Grébovka dogs (bumping pauses & turns the NPC toward you!)
    if (this.phase === 'playing') {
      const npcRadius = 0.52;
      for (let i = 0; i < this.npcAgents.length; i++) {
        const a = this.npcAgents[i];
        if (this.playerY < 1.75) {
          const dx = px - a.x;
          const dz = pz - a.z;
          const minDist = PLAYER_RADIUS + npcRadius;
          const dSq = dx * dx + dz * dz;
          if (dSq < minDist * minDist) {
            const d = Math.sqrt(dSq) || 0.01;
            const push = minDist - d;
            px += (dx / d) * push;
            pz += (dz / d) * push;
            if (a.bumpTimer < 0.8 && this.npcBumpSoundCooldown <= 0) {
              this.audio.playFootstep(false);
              this.npcBumpSoundCooldown = 0.45;
            }
            a.bumpTimer = 2.2;
          }
        }
        // Solid jumpable dog collision
        if (a.hasDog && a.dogX !== undefined && a.dogZ !== undefined && this.playerY < 0.85) {
          const ddx = px - a.dogX;
          const ddz = pz - a.dogZ;
          const dMin = PLAYER_RADIUS + 0.36;
          const ddSq = ddx * ddx + ddz * ddz;
          if (ddSq < dMin * dMin) {
            const dd = Math.sqrt(ddSq) || 0.01;
            px += (ddx / dd) * (dMin - dd);
            pz += (ddz / dd) * (dMin - dd);
            a.bumpTimer = 1.9;
          }
        }
      }

      // Collide with cars on Vršovická & Ruská (jumpable! knocking player back + briefly slowing car)
      for (let i = 0; i < this.cars.length; i++) {
        const c = this.cars[i];
        const hitCheck = checkCarPlayerCollision(px, this.playerY, pz, PLAYER_RADIUS, c.x, c.z, c.yaw);
        if (hitCheck.hit) {
          px += hitCheck.pushDirX * 1.15;
          pz += hitCheck.pushDirZ * 1.15;
          if (this.carHitCooldown <= 0) {
            this.knockbackVx = hitCheck.pushDirX * 17.5;
            this.knockbackVz = hitCheck.pushDirZ * 17.5;
            this.playerVy = 6.0;
            this.onGround = false;
            this.squashY = 0.72;
            this.squashVel = 0;
            c.slowTimer = 1.75;
            this.carHitCooldown = 0.7;
            this.audio.playJump();
          }
        }
      }

      // Collide with Prague Tatra T3 trams on Moskevská & Francouzská
      for (let i = 0; i < this.trams.length; i++) {
        const tr = this.trams[i];
        const hitCheck = checkCarPlayerCollision(px, this.playerY, pz, PLAYER_RADIUS, tr.x, tr.z, tr.yaw, 1.32, 6.9, 3.25);
        if (hitCheck.hit) {
          px += hitCheck.pushDirX * 1.4;
          pz += hitCheck.pushDirZ * 1.4;
          if (this.carHitCooldown <= 0) {
            this.knockbackVx = hitCheck.pushDirX * 19.0;
            this.knockbackVz = hitCheck.pushDirZ * 19.0;
            this.playerVy = 6.2;
            this.onGround = false;
            this.squashY = 0.72;
            this.squashVel = 0;
            tr.slowTimer = 2.0;
            this.carHitCooldown = 0.75;
            this.audio.playJump();
          }
        }
      }
    }

    const stepDist = distance2D(this.playerX, this.playerZ, px, pz);
    if (Number.isFinite(px) && Number.isFinite(pz)) {
      this.playerX = px;
      this.playerZ = pz;
      this.lastValidPlayerX = px;
      this.lastValidPlayerZ = pz;
    } else {
      this.playerX = this.lastValidPlayerX;
      this.playerZ = this.lastValidPlayerZ;
      this.playerVelX = 0;
      this.playerVelZ = 0;
      this.knockbackVx = 0;
      this.knockbackVz = 0;
    }

    if (clampedLen > 0.08 && stepDist > 0.005) {
      const targetYaw = Math.atan2(moveX, moveZ);
      const diff = wrapAngle(targetYaw - this.playerYaw);
      this.playerYaw = wrapAngle(this.playerYaw + diff * (1 - Math.exp(-12 * dt)));
    }

    // Auto-follow camera behind the player's back; after manual touch/mouse orbit, waits 2 s then gently returns
    if (this.phase === 'playing') {
      const manualKey = this.keys.has('KeyQ') || this.keys.has('KeyE');
      if (!this.draggingCam && !manualKey) {
        this.timeSinceManualOrbit += dt;
      }
      const isMovingForwardish = clampedLen > 0.08 && stepDist > 0.005 && normFwd >= -0.25;
      this.camYaw = stepCameraAutoFollow(
        this.camYaw,
        this.playerYaw,
        dt,
        this.draggingCam || manualKey,
        this.timeSinceManualOrbit,
        isMovingForwardish,
      );
    }

    // Jump & stand-on physics relative to local sloped terrain + bridges + market stalls + low walls
    const groundY = getGroundHeight(this.playerX, this.playerZ);
    const bridgeOff = this.getBridgeDeckOffset(this.playerX, this.playerZ);
    const supportY = Math.max(bridgeOff, resolved.supportY);

    if (this.onGround && this.playerY > supportY + 0.08) {
      // Stepped off edge of a stall or stone wall — fall smoothly under gravity
      this.onGround = false;
    }

    if (this.onGround) this.coyoteTimer = 0.1;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

    if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.playerVy = JUMP_VELOCITY;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.squashY = 1.2;
      this.squashVel = 0;
      this.audio.playJump();
    }

    if (!this.onGround || this.playerVy > 0) {
      this.playerVy -= GRAVITY * dt;
      this.playerY += this.playerVy * dt;
      if (this.playerY <= supportY && this.playerVy <= 0) {
        this.playerY = supportY;
        this.playerVy = 0;
        this.onGround = true;
        this.squashY = 0.78;
        this.squashVel = 0;
        this.audio.playFootstep(false);
      }
    } else if (this.onGround) {
      // Smoothly follow sloped bridge deck ramps while grounded
      this.playerY = supportY;
    }
    if (Number.isFinite(this.playerY)) {
      this.lastValidPlayerY = this.playerY;
    } else {
      this.playerY = this.lastValidPlayerY;
      this.playerVy = 0;
    }

    // Spring squash-and-stretch recovery
    const springF = (1.0 - this.squashY) * 140 - this.squashVel * 14;
    this.squashVel += springF * dt;
    this.squashY += this.squashVel * dt;
    const xzScale = 1 / Math.sqrt(Math.max(0.6, this.squashY));
    this.playerRig.body.scale.set(xzScale, this.squashY, xzScale);

    // Distance-synced gait animation & footsteps
    this.walkDist += stepDist;
    const isMoving = stepDist > 0.02 && this.onGround;
    const swing = isMoving ? Math.sin(this.walkDist * 1.45) * 0.65 : 0;
    this.playerRig.leftLeg.rotation.x = swing;
    this.playerRig.rightLeg.rotation.x = -swing;
    this.playerRig.leftArm.rotation.x = -swing * 0.8;
    this.playerRig.rightArm.rotation.x = swing * 0.35;
    this.playerRig.scarfTail.rotation.x = 0.28 + (isMoving ? 0.35 + Math.sin(this.walkDist * 1.9) * 0.14 : Math.sin(elapsedSec * 2.2) * 0.08);
    this.playerRig.body.position.y = isMoving ? Math.abs(Math.sin(this.walkDist * 1.45)) * 0.14 : 0;

    if (isMoving && this.walkDist >= this.nextFootstepDist) {
      this.audio.playFootstep(sprinting);
      this.nextFootstepDist = this.walkDist + (sprinting ? 2.55 : 2.1);
    }

    this.playerRig.root.position.set(this.playerX, groundY + this.playerY, this.playerZ);
    this.playerRig.root.rotation.y = this.playerYaw;

    // Kickable soccer ball physics on Ďolíček pitch (goal spawns 3 collectible cookies!)
    if (this.dolicekPitch && this.soccerBallMesh) {
      const dp = this.dolicekPitch;
      const soccerRes = stepSoccerBall(
        this.soccerBallState,
        dt,
        this.playerX,
        Math.max(0, groundY + this.playerY - dp.worldY),
        this.playerZ,
        PLAYER_RADIUS,
        this.playerVelX,
        this.playerVelZ,
        dp.cx,
        dp.cz,
        dp.yaw,
      );
      this.soccerBallMesh.position.set(
        this.soccerBallState.x,
        dp.worldY + SOCCER_BALL_RADIUS,
        this.soccerBallState.z,
      );
      if (this.soccerBallState.spinAngle > 0.001) {
        _vec3A.set(this.soccerBallState.spinAxisX, 0, this.soccerBallState.spinAxisZ).normalize();
        this.soccerBallMesh.setRotationFromAxisAngle(_vec3A, this.soccerBallState.spinAngle);
      }
      if (soccerRes.kicked) {
        this.audio.playFootstep(true);
      }
      if (soccerRes.scoredGoal !== 0 && soccerRes.goalCenter) {
        const gc = soccerRes.goalCenter;
        for (let k = 0; k < 3; k++) {
          const ang = (k - 1) * 0.72 + Math.atan2(dp.cx - gc.x, dp.cz - gc.z);
          const dist = 2.6 + k * 0.65;
          const bx = gc.x + Math.sin(ang) * dist;
          const bz = gc.z + Math.cos(ang) * dist;
          const rig = createChristmasCookieRig(k % 2 === 0 ? 'linecke' : 'star', this.textures.warmGlow);
          rig.group.position.set(bx, dp.worldY, bz);
          this.mapGroup.add(rig.group);
          this.bonusCookies.push({
            x: bx,
            z: bz,
            worldY: dp.worldY,
            rig,
            phase: elapsedSec + k * 1.4,
            collected: false,
          });
        }
        this.spawnBurst(gc.x, dp.worldY + 1.4, gc.z, 0xffd766, 28);
        this.audio.playCookiePickup();
        this.showToast('Gól! Vypadly 3 kousky cukroví!');
      }
    }

    // Quest pickups & directional compass arrow
    if (this.phase === 'playing') {
      const evt = stepQuestInteractions(this.questState, this.playerX, this.playerZ);
      if (evt) {
        const ey = getGroundHeight(evt.item.x, evt.item.z);
        if (evt.type === 'mia') {
          if (this.miaRig) this.miaRig.group.visible = false;
          this.spawnBurst(evt.item.x, ey + 1.2, evt.item.z, 0xff9f45, 22);
          this.audio.playGiftPickup();
          this.shakeTrauma = 0.22;
          if (evt.justUnlockedDinner) {
            if (this.dinnerRig) this.dinnerRig.group.visible = true;
            this.showToast(DINNER_UNLOCK_MESSAGE, 5.2);
          } else {
            this.showToast('Mia je odchycena!');
          }
        } else if (evt.type === 'gift') {
          const rig = this.giftRigs.get(evt.item.id);
          if (rig) rig.group.visible = false;
          this.spawnBurst(evt.item.x, ey + 1.4, evt.item.z, 0xffd766, 20);
          this.audio.playGiftPickup();
          this.shakeTrauma = 0.2;
          if (evt.justUnlockedDinner) {
            if (this.dinnerRig) this.dinnerRig.group.visible = true;
            this.showToast(DINNER_UNLOCK_MESSAGE, 5.2);
          } else {
            const done = this.questState.gifts.filter((g) => g.completed).length;
            this.showToast(`Balíček vyzvednut! (${done}/${this.questState.gifts.length})`);
          }
        } else if (evt.type === 'dinner') {
          try {
            if (this.dinnerRig) this.dinnerRig.group.visible = false;
            this.keys.clear();
            this.mapOpen = false;
            this.spawnBurst(evt.item.x, ey + 2.4, evt.item.z, 0xffe47a, 34);
            this.spawnBurst(evt.item.x, ey + 4.2, evt.item.z, 0xff6b52, 22);
            this.audio.playVictoryFanfare();
            this.shakeTrauma = 0.38;
          } catch (err) {
            console.warn('Victory FX failed, continuing to gameover:', err);
          } finally {
            this.setPhase('gameover');
          }
        }
        this.emitHud();
      }
    }

    const activeTarget = getActiveTarget(this.questState, this.playerX, this.playerZ);
    if (activeTarget && this.phase === 'playing') {
      this.playerRig.compassArrow.visible = true;
      this.playerRig.compassArrow.rotation.y = activeTarget.worldAngleRad - this.playerYaw;
      this.playerRig.compassArrow.position.y = 0.28 + Math.sin(elapsedSec * 3.8) * 0.08;
    } else {
      this.playerRig.compassArrow.visible = false;
    }

    // Dynamic player light anchored on sloped terrain; static shadow map rebakes only on coarse cell crossings with a 1.2s cooldown
    this.playerLight.position.set(this.playerX, groundY + this.playerY + 2.5, this.playerZ);
    if (!this.isSoftwareGl && this.renderer.shadowMap.enabled) {
      const nowMs = performance.now();
      const cellSize = this.shadowCellSizeMeters;
      if (
        shouldBakeShadowMap(this.lastShadowCellKey, this.playerX, this.playerZ, cellSize) &&
        (!this.lastShadowCellKey || nowMs - this.lastShadowBakeMs >= 1200)
      ) {
        const snapped = snapShadowCenter(this.playerX, this.playerZ, cellSize);
        const sgy = getGroundHeight(snapped.cx, snapped.cz);
        this.keyLight.position.set(snapped.cx + 55, sgy + 85, snapped.cz + 42);
        this.keyLight.target.position.set(snapped.cx, sgy, snapped.cz);
        this.lastShadowCellKey = snapped.key;
        this.lastShadowBakeMs = nowMs;
        this.renderer.shadowMap.needsUpdate = true;
      }
    }

    if (this.dynamicLanternLights[0]) {
      const m = this.questState.mia;
      this.dynamicLanternLights[0].position.set(m.x, getGroundHeight(m.x, m.z) + 2.4, m.z);
      this.dynamicLanternLights[0].intensity = m.completed ? 0 : 12;
    }
    if (this.dynamicLanternLights[1]) {
      const dn = this.questState.dinner;
      this.dynamicLanternLights[1].position.set(dn.x, getGroundHeight(dn.x, dn.z) + 4.5, dn.z);
      this.dynamicLanternLights[1].intensity = isDinnerUnlocked(this.questState) ? 28 : 0;
    }

    // Smooth third-person damped follow camera with hillside clearance guard
    const camDist = this.phase === 'gameover' ? 24 : this.isMobile ? 15.0 : 13.5;
    const camHeight = this.phase === 'gameover' ? 9.5 : 5.4 + this.camPitch * 7.2;
    if (this.phase === 'gameover') {
      this.titleAngle += dt * 0.28;
      const dgy = getGroundHeight(this.questState.dinner.x, this.questState.dinner.z);
      const cx = this.questState.dinner.x + Math.cos(this.titleAngle) * camDist;
      const cz = this.questState.dinner.z + Math.sin(this.titleAngle) * camDist;
      _vec3A.set(cx, Math.max(dgy + camHeight, getGroundHeight(cx, cz) + 3), cz);
      _vec3B.set(this.questState.dinner.x, dgy + 3.2, this.questState.dinner.z);
    } else {
      const cx = this.playerX + Math.sin(this.camYaw) * camDist;
      const cz = this.playerZ + Math.cos(this.camYaw) * camDist;
      const midY = getTerrainHeight((this.playerX + cx) * 0.5, (this.playerZ + cz) * 0.5);
      const cy = Math.max(groundY + this.playerY + camHeight, getTerrainHeight(cx, cz) + 2.8, midY + 2.6);
      _vec3A.set(cx, cy, cz);
      _vec3B.set(this.playerX, groundY + this.playerY + 2.4, this.playerZ);
    }

    const dampK = 1 - Math.exp(-7.5 * dt);
    this.camPos.lerp(_vec3A, dampK);
    this.camTarget.lerp(_vec3B, dampK);

    this.camera.position.copy(this.camPos);
    if (this.shakeTrauma > 0) {
      const shake = this.shakeTrauma * this.shakeTrauma * 0.35;
      this.camera.position.x += (Math.random() - 0.5) * shake;
      this.camera.position.y += (Math.random() - 0.5) * shake;
      this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 1.4);
    }
    this.camera.lookAt(this.camTarget);

    // Update GPU see-through occlusion uniforms during gameplay so blocking buildings fade cleanly
    if (this.phase === 'playing') {
      this.occUniforms.uOccActive.value = 1.0;
      this.occUniforms.uOccCamPos.value.copy(this.camera.position);
      this.occUniforms.uOccPlayerPos.value.set(this.playerX, groundY + this.playerY + 1.4, this.playerZ);
    } else {
      this.occUniforms.uOccActive.value = 0.0;
    }

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.12) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }
  }

  private updateSnow(dt: number, elapsedSec: number): void {
    const pos = this.snowGeo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const half = 55;
    const centerX = this.phase === 'title' ? this.treeSpot.x : this.playerX;
    const centerZ = this.phase === 'title' ? this.treeSpot.z : this.playerZ;
    const baseY = getGroundHeight(centerX, centerZ) - 4;
    const windX = Math.sin(elapsedSec * 0.45) * 1.6 + 0.9;

    for (let i = 0; i < this.snowCount; i++) {
      const ix = i * 3;
      arr[ix] += windX * dt;
      arr[ix + 1] -= this.snowSpeeds[i] * dt;
      arr[ix + 2] += Math.cos(elapsedSec * 0.35 + i * 0.1) * 0.65 * dt;

      if (arr[ix + 1] < baseY) arr[ix + 1] = baseY + 42 + Math.random() * 6;
      if (arr[ix] < centerX - half) arr[ix] += half * 2;
      else if (arr[ix] > centerX + half) arr[ix] -= half * 2;
      if (arr[ix + 2] < centerZ - half) arr[ix + 2] += half * 2;
      else if (arr[ix + 2] > centerZ + half) arr[ix + 2] -= half * 2;
    }
    pos.needsUpdate = true;
    // Gentle animated winter flow along the Botič river
    this.textures.waterAlbedo.offset.y = -elapsedSec * 0.16;
  }

  private updateParticles(dt: number): void {
    let anyDirty = false;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      anyDirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _mat4.makeTranslation(0, -50, 0);
        this.particleMesh.setMatrixAt(i, _mat4);
        continue;
      }
      p.vy -= 9.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const t = 1 - p.life / p.maxLife;
      const s = p.scale * t;
      _vec3A.set(p.x, p.y, p.z);
      _scale.setScalar(Math.max(0.01, s));
      _quat.setFromEuler(_euler.set(p.life * 6, p.life * 4, 0));
      _mat4.compose(_vec3A, _quat, _scale);
      this.particleMesh.setMatrixAt(i, _mat4);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (anyDirty) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  private updateAmbientQuestAnimations(elapsedSec: number): void {
    this.giftRigs.forEach((rig) => {
      if (!rig.group.visible) return;
      rig.boxGroup.position.y = 0.85 + Math.sin(elapsedSec * 2.8) * 0.16;
      rig.boxGroup.rotation.y = elapsedSec * 1.1;
      const s = 1 + Math.sin(elapsedSec * 3.5) * 0.08;
      rig.beacon.scale.set(s, s, 1);
    });

    // Happy bouncing Jack Russell terrier Mia with wagging curly piglet tail
    if (this.miaRig && this.miaRig.group.visible) {
      const hopPhase = elapsedSec * 5.2;
      const hop = Math.abs(Math.sin(hopPhase));
      this.miaRig.bodyGroup.position.y = hop * 0.56;
      this.miaRig.bodyGroup.rotation.y = elapsedSec * 0.9;
      this.miaRig.bodyGroup.rotation.x = Math.sin(hopPhase * 2) * 0.08;
      this.miaRig.tailPivot.rotation.z = Math.sin(elapsedSec * 14) * 0.42;
      const s = 1 + Math.sin(elapsedSec * 3.8) * 0.09;
      this.miaRig.beacon.scale.set(s, s, 1);
    }

    // Sámovka Christmas Eve dinner beacon (pulse when unlocked)
    if (this.dinnerRig && this.dinnerRig.group.visible) {
      const s = 1 + Math.sin(elapsedSec * 3.6) * 0.1;
      this.dinnerRig.ring.scale.set(s, s, 1);
      (this.dinnerRig.beam.material as THREE.MeshBasicMaterial).opacity = 0.16 + Math.sin(elapsedSec * 2.8) * 0.06;
    }

    // Keep hero Christmas tree in Grébovka gently shimmering as festive scenery
    this.treeRig.star.rotation.y = elapsedSec * 0.9;
    this.treeRig.starHalo.quaternion.copy(this.camera.quaternion);
    this.treeRig.beaconRing.visible = false;
  }

  private emitHud(): void {
    if (!this.questState) return;
    const target = getActiveTarget(this.questState, this.playerX, this.playerZ);
    let bearingDeg = 0;
    if (target) {
      const forwardAngle = this.camYaw + Math.PI;
      const diff = wrapAngle(target.worldAngleRad - forwardAngle);
      bearingDeg = (-diff * 180) / Math.PI;
    }

    const sprintInfo = getSprintHudInfo(this.sprintState);

    this.callbacks.onHudUpdate({
      phase: this.phase,
      mapOpen: this.mapOpen,
      mapSource: this.mapData?.source ?? 'procedural',
      osmLoading: this.osmLoading,
      miaDone: this.questState.mia.completed,
      packagesDone: this.questState.gifts.filter((g) => g.completed).length,
      packagesTotal: this.questState.gifts.length,
      dinnerUnlocked: isDinnerUnlocked(this.questState),
      dinnerDone: this.questState.dinner.completed,
      activeLabel: target?.item.label ?? 'Štědrovečerní večeře v Sámovce!',
      activeDistance: target?.distanceMeters ?? 0,
      activeBearingDeg: bearingDeg,
      elevationMeters: Math.round(getElevationMeters(this.playerX, this.playerZ)),
      elapsedSeconds: this.questState.elapsedSeconds,
      bestTimeSeconds: this.questState.bestTimeSeconds,
      muted: this.audio.isMuted(),
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      toastText: this.toastText,
      sprintPhase: sprintInfo.phase,
      sprintChargeRatio: sprintInfo.chargeRatio,
      sprintActiveSec: sprintInfo.activeSec,
      sprintCooldownSec: sprintInfo.cooldownSec,
      cookiesCollected: this.cookiesCollected,
      selectedCharacterId: this.selectedCharacterId,
    });
  }

  public getQuestPositions(): { x: number; z: number; label: string; kind: 'mia' | 'gift' | 'dinner'; done: boolean }[] {
    if (!this.questState) return [];
    const list: { x: number; z: number; label: string; kind: 'mia' | 'gift' | 'dinner'; done: boolean }[] = [
      { x: this.questState.mia.x, z: this.questState.mia.z, label: this.questState.mia.label, kind: 'mia', done: this.questState.mia.completed },
      ...this.questState.gifts.map((g) => ({ x: g.x, z: g.z, label: g.label, kind: 'gift' as const, done: g.completed })),
    ];
    if (isDinnerUnlocked(this.questState)) {
      list.push({
        x: this.questState.dinner.x,
        z: this.questState.dinner.z,
        label: this.questState.dinner.label,
        kind: 'dinner',
        done: this.questState.dinner.completed,
      });
    }
    return list;
  }

  public getRecoverySnapshot(): EngineRecoverySnapshot {
    return {
      lowMemoryMode: this.lowMemoryMode,
      contextLostCount: this.contextLostCount,
      phase: this.phase,
      playerX: Number.isFinite(this.playerX) ? this.playerX : this.lastValidPlayerX,
      playerZ: Number.isFinite(this.playerZ) ? this.playerZ : this.lastValidPlayerZ,
      playerY: Number.isFinite(this.playerY) ? this.playerY : 0,
      playerYaw: wrapAngle(this.playerYaw),
      camYaw: wrapAngle(this.camYaw),
      camPitch: this.camPitch,
      selectedCharacterId: this.selectedCharacterId,
      cookiesCollected: this.cookiesCollected,
      questState: this.questState
        ? {
            ...this.questState,
            mia: { ...this.questState.mia },
            dinner: { ...this.questState.dinner },
            gifts: this.questState.gifts.map((g) => ({ ...g })),
          }
        : null,
    };
  }

  public getDiagnostics(): EngineDiagnostics {
    const perf = getPerformanceProfile({
      isMobile: this.isMobile,
      isSoftwareGl: this.isSoftwareGl,
      devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
      phase: this.phase,
      lowMemoryMode: this.lowMemoryMode,
    });
    return {
      fps: this.currentFps,
      targetFps: perf.targetFps,
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      meshes: this.sceneMeshCount,
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures,
      contextLostCount: this.contextLostCount,
      lowMemoryMode: this.lowMemoryMode,
      culledGroups: this.culledGroupCount,
      totalGroups: this.cullableGroups.length,
    };
  }

  public setCutsceneActive(active: boolean): void {
    this.cutsceneActive = active;
  }

  /** Explicitly free all GPU geometries, materials, textures, and render targets. */
  public disposeSceneResources(): void {
    if (this.sceneDisposed) return;
    this.sceneDisposed = true;
    this.cullableGroups = [];
    this.culledGroupCount = 0;

    if (this.terrainMesh) {
      this.scene.remove(this.terrainMesh);
      this.terrainMesh.geometry.dispose();
      this.disposeMaterialWithTextures(this.terrainMesh.material as THREE.Material);
      this.terrainMesh = null;
    }
    if (this.skyMesh) {
      this.scene.remove(this.skyMesh);
      this.skyMesh.geometry.dispose();
      this.disposeMaterialWithTextures(this.skyMesh.material as THREE.Material);
      this.skyMesh = null;
    }
    if (this.playerRig) {
      this.scene.remove(this.playerRig.root);
      this.playerRig.root.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => this.disposeMaterialWithTextures(m));
        else if (mat && typeof (mat as THREE.Material).dispose === 'function') {
          this.disposeMaterialWithTextures(mat);
        }
      });
    }
    this.clearGroup(this.mapGroup);
    this.clearGroup(this.questGroup);
    this.snowGeo?.dispose();
    if (this.snowPoints?.material) {
      this.disposeMaterialWithTextures(this.snowPoints.material as THREE.Material);
    }
    if (this.particleMesh) {
      this.particleMesh.geometry.dispose();
      const pm = this.particleMesh.material;
      if (Array.isArray(pm)) pm.forEach((m) => this.disposeMaterialWithTextures(m));
      else if (pm) this.disposeMaterialWithTextures(pm);
    }
    if (this.envTexture) {
      this.envTexture.dispose();
      this.envTexture = null;
      this.scene.environment = null;
    }
    this.textures.dispose();
    this.sharedTextureSet.clear();
    this.renderer.renderLists?.dispose();
  }

  public dispose(): void {
    this.disposed = true;
    if (this.contextLostTimer !== null) {
      window.clearTimeout(this.contextLostTimer);
      this.contextLostTimer = null;
    }
    this.abortController.abort();
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.cleanupListeners();
    this.audio.dispose();
    this.disposeSceneResources();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
