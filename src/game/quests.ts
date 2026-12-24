import { distance2D, latLonToWorld, sceneUnitsToMeters } from './geo';
import type { ActiveTarget, PragueMapData, QuestItem, QuestState } from './types';

export const BEST_TIME_STORAGE_KEY = 'vanocni_praha_best_time_v2';

export const DETAILED_QUEST_DESCRIPTIONS = [
  'Najdi a odchytni Miu v Grébovce',
  'Vyzvedni balíček u Henriety v práci',
  'Vyzvedni balíček ve Smolenské 10',
  'Vyzvedni balíček v Alzaboxu u benzínky',
  'Vyzvedni balíček v Alzaboxu u Sokola',
] as const;

export const DINNER_UNLOCK_MESSAGE = 'Doraz do Sámovky na štědrovečerní večeři';

export const QUEST_GPS_COORDS = {
  mia: { lat: 50.06823921775981, lon: 14.44449448932007 },
  kodanska: { lat: 50.07122323718166, lon: 14.452472061476557 },
  smolenska: { lat: 50.06872780269007, lon: 14.449821730771845 },
  alzaboxBenzinka: { lat: 50.06654929285351, lon: 14.445947998707494 },
  alzaboxSokol: { lat: 50.06866640178601, lon: 14.453443282137208 },
  dinnerSamovka: { lat: 50.06713901122403, lon: 14.449308577071507 },
} as const;

export function loadBestTime(): number | null {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(BEST_TIME_STORAGE_KEY) : null;
    if (!raw) return null;
    const val = Number(raw);
    return Number.isFinite(val) && val > 0 ? val : null;
  } catch {
    return null;
  }
}

export function saveBestTime(seconds: number): number | null {
  const prev = loadBestTime();
  const next = prev === null ? seconds : Math.min(prev, seconds);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(BEST_TIME_STORAGE_KEY, next.toFixed(1));
    }
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function createInitialQuestState(
  _mapData: PragueMapData,
  resolveSafe: (x: number, z: number, clearance?: number) => { x: number; z: number },
): QuestState {
  const rawMia = latLonToWorld(QUEST_GPS_COORDS.mia.lat, QUEST_GPS_COORDS.mia.lon);
  const rawKodanska = latLonToWorld(QUEST_GPS_COORDS.kodanska.lat, QUEST_GPS_COORDS.kodanska.lon);
  const rawSmolenska = latLonToWorld(QUEST_GPS_COORDS.smolenska.lat, QUEST_GPS_COORDS.smolenska.lon);
  const rawBenzinka = latLonToWorld(QUEST_GPS_COORDS.alzaboxBenzinka.lat, QUEST_GPS_COORDS.alzaboxBenzinka.lon);
  const rawSokol = latLonToWorld(QUEST_GPS_COORDS.alzaboxSokol.lat, QUEST_GPS_COORDS.alzaboxSokol.lon);
  const rawDinner = latLonToWorld(QUEST_GPS_COORDS.dinnerSamovka.lat, QUEST_GPS_COORDS.dinnerSamovka.lon);

  const miaPos = resolveSafe(rawMia.x, rawMia.z, 1.1);
  const kodanskaPos = resolveSafe(rawKodanska.x, rawKodanska.z, 1.0);
  const smolenskaPos = resolveSafe(rawSmolenska.x, rawSmolenska.z, 1.0);
  const benzinkaPos = resolveSafe(rawBenzinka.x, rawBenzinka.z, 1.0);
  const sokolPos = resolveSafe(rawSokol.x, rawSokol.z, 1.0);
  const dinnerPos = resolveSafe(rawDinner.x, rawDinner.z, 1.0);

  const mia: QuestItem = {
    id: 'mia-grebovka',
    questId: 'mia',
    label: 'Mia v Grébovce',
    x: miaPos.x,
    z: miaPos.z,
    completed: false,
    color: 0xc85826,
  };

  const gifts: QuestItem[] = [
    {
      id: 'gift-kodanska',
      questId: 'gifts',
      label: 'Dárek v Kodaňské',
      x: kodanskaPos.x,
      z: kodanskaPos.z,
      completed: false,
      color: 0xc9383b,
    },
    {
      id: 'gift-smolenska',
      questId: 'gifts',
      label: 'Dárek ve Smolenské',
      x: smolenskaPos.x,
      z: smolenskaPos.z,
      completed: false,
      color: 0xd99b26,
    },
    {
      id: 'gift-alzabox-benzinka',
      questId: 'gifts',
      label: 'Alzabox u benzínky',
      x: benzinkaPos.x,
      z: benzinkaPos.z,
      completed: false,
      color: 0x2a9d3f,
      alzabox: true,
    },
    {
      id: 'gift-alzabox-sokol',
      questId: 'gifts',
      label: 'Alzabox u Sokola',
      x: sokolPos.x,
      z: sokolPos.z,
      completed: false,
      color: 0x2a9d3f,
      alzabox: true,
    },
  ];

  const dinner: QuestItem = {
    id: 'dinner-samovka',
    questId: 'dinner',
    label: 'Na večeři do Sámovky',
    x: dinnerPos.x,
    z: dinnerPos.z,
    completed: false,
    color: 0xffdf7a,
  };

  return {
    mia,
    gifts,
    dinner,
    elapsedSeconds: 0,
    allComplete: false,
    bestTimeSeconds: loadBestTime(),
  };
}

export function isDinnerUnlocked(state: QuestState): boolean {
  return state.mia.completed && state.gifts.every((g) => g.completed);
}

/** Find the nearest remaining objective to guide the player's directional indicator. */
export function getActiveTarget(
  state: QuestState,
  playerX: number,
  playerZ: number,
): ActiveTarget | null {
  if (state.allComplete) return null;

  const pool: QuestItem[] = state.gifts.filter((g) => !g.completed);
  if (!state.mia.completed) {
    pool.push(state.mia);
  }

  if (pool.length === 0) {
    const dx = state.dinner.x - playerX;
    const dz = state.dinner.z - playerZ;
    return {
      item: state.dinner,
      distanceMeters: Math.round(sceneUnitsToMeters(distance2D(playerX, playerZ, state.dinner.x, state.dinner.z))),
      worldAngleRad: Math.atan2(dx, dz),
      questId: 'dinner',
    };
  }

  let best = pool[0];
  let bestDist = Infinity;
  for (let i = 0; i < pool.length; i++) {
    const d = distance2D(playerX, playerZ, pool[i].x, pool[i].z);
    if (d < bestDist) {
      bestDist = d;
      best = pool[i];
    }
  }

  const dx = best.x - playerX;
  const dz = best.z - playerZ;
  return {
    item: best,
    distanceMeters: Math.round(sceneUnitsToMeters(bestDist)),
    worldAngleRad: Math.atan2(dx, dz),
    questId: best.questId,
  };
}

export interface QuestInteractionEvent {
  type: 'mia' | 'gift' | 'dinner';
  item: QuestItem;
  justUnlockedDinner: boolean;
  justCompletedAll: boolean;
}

/** Check proximity triggers for Mia, the 4 packages, and the Sámovka Christmas Eve dinner finale. */
export function stepQuestInteractions(
  state: QuestState,
  playerX: number,
  playerZ: number,
  pickupRadius = 3.2,
  dinnerRadius = 4.5,
): QuestInteractionEvent | null {
  if (state.allComplete) return null;

  if (!state.mia.completed && distance2D(playerX, playerZ, state.mia.x, state.mia.z) <= pickupRadius + 0.4) {
    state.mia.completed = true;
    const unlocked = isDinnerUnlocked(state);
    return { type: 'mia', item: state.mia, justUnlockedDinner: unlocked, justCompletedAll: false };
  }

  for (let i = 0; i < state.gifts.length; i++) {
    const g = state.gifts[i];
    if (!g.completed && distance2D(playerX, playerZ, g.x, g.z) <= pickupRadius) {
      g.completed = true;
      const unlocked = isDinnerUnlocked(state);
      return { type: 'gift', item: g, justUnlockedDinner: unlocked, justCompletedAll: false };
    }
  }

  if (!state.dinner.completed && isDinnerUnlocked(state) && distance2D(playerX, playerZ, state.dinner.x, state.dinner.z) <= dinnerRadius) {
    state.dinner.completed = true;
    state.allComplete = true;
    state.bestTimeSeconds = saveBestTime(state.elapsedSeconds);
    return { type: 'dinner', item: state.dinner, justUnlockedDinner: false, justCompletedAll: true };
  }

  return null;
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}
