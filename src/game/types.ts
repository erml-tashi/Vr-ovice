import type { CharacterId } from './characters';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type MapSource = 'procedural' | 'osm' | 'osm-cache';

export interface Vec2 {
  x: number;
  z: number;
}

export interface BuildingFootprint {
  id: string;
  name?: string;
  buildingType?: string;
  polygon: Vec2[];
  height: number;
  minHeight?: number;
  roofStyle: 'mansard' | 'gabled' | 'hipped' | 'flat' | 'cupola';
  kind: 'block' | 'villa' | 'pavilion' | 'landmark' | 'courtyard';
  /** 0: ochre činžák, 1: cream, 2: sage, 3: terracotta rose, 4: modernist white, 5: timber pavilion, 6: modern glass commercial, 7: panelák, 8: church/historic stone */
  paletteIndex: number;
  wallColor?: number;
  roofColor?: number;
  isHistoricOrWorship?: boolean;
  isPart?: boolean;
  skipRender?: boolean;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  centerX: number;
  centerZ: number;
}

export interface RoadPath {
  id: string;
  name?: string;
  points: Vec2[];
  width: number;
  kind: 'main' | 'street' | 'park' | 'square';
}

export interface ParkArea {
  id: string;
  polygon: Vec2[];
  kind?: 'park' | 'vineyard' | 'grass' | 'wood';
}

export interface TreePoint {
  x: number;
  z: number;
  kind: 'conifer' | 'deciduous';
  scale: number;
}

export interface PragueMapData {
  source: MapSource;
  halfWidth: number;
  halfDepth: number;
  buildings: BuildingFootprint[];
  roads: RoadPath[];
  parks: ParkArea[];
  waterways: Vec2[][];
  trees: TreePoint[];
  benches?: Vec2[];
  lamps?: Vec2[];
  vineyardRows: Vec2[][];
  treeCenter: Vec2;
  spawnPoint: Vec2;
  spawnYaw: number;
  landmarkSpots: {
    vila: Vec2;
    altan: Vec2;
    pavilon: Vec2;
    krymska: Vec2;
    vrsovice: Vec2;
    heroldovy?: Vec2;
    rangherka?: Vec2;
    mikulas?: Vec2;
    husuv?: Vec2;
  };
  streetLabels?: { label: string; x: number; z: number }[];
}

export type QuestId = 'mia' | 'gifts' | 'dinner';

export interface QuestItem {
  id: string;
  questId: QuestId;
  label: string;
  x: number;
  z: number;
  completed: boolean;
  color: number;
  alzabox?: boolean;
}

export interface QuestState {
  mia: QuestItem;
  gifts: QuestItem[];
  dinner: QuestItem;
  elapsedSeconds: number;
  allComplete: boolean;
  bestTimeSeconds: number | null;
}

export interface ActiveTarget {
  item: QuestItem;
  distanceMeters: number;
  worldAngleRad: number; // atan2(dx, dz)
  questId: QuestId;
}

export interface HudSnapshot {
  phase: GamePhase;
  mapOpen: boolean;
  mapSource: MapSource;
  osmLoading: boolean;
  miaDone: boolean;
  packagesDone: number;
  packagesTotal: number;
  dinnerUnlocked: boolean;
  dinnerDone: boolean;
  activeLabel: string;
  activeDistance: number;
  activeBearingDeg: number;
  elevationMeters: number;
  elapsedSeconds: number;
  bestTimeSeconds: number | null;
  muted: boolean;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  toastText: string | null;
  sprintPhase: 'ready' | 'active' | 'cooldown';
  sprintChargeRatio: number;
  sprintActiveSec: number;
  sprintCooldownSec: number;
  cookiesCollected: number;
  selectedCharacterId: CharacterId;
}

export interface MinimapData {
  source: MapSource;
  halfWidth: number;
  halfDepth: number;
  buildings: { polygon: Vec2[]; kind: BuildingFootprint['kind'] }[];
  roads: { points: Vec2[]; kind: RoadPath['kind'] }[];
  parks: { polygon: Vec2[]; kind?: ParkArea['kind'] }[];
  waterways: Vec2[][];
  trees: Vec2[];
  landmarks: { label: string; x: number; z: number }[];
  streetLabels: { label: string; x: number; z: number }[];
}
