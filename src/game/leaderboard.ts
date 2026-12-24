import { getCharacterById, type CharacterId } from './characters';

export const LEADERBOARD_STORAGE_KEY = 'vanocni_samovka_leaderboard_v1';
export const MAX_PLAYER_NAME_LEN = 24;
export const MAX_LEADERBOARD_ENTRIES = 50;

export interface LeaderboardEntry {
  id: string;
  name: string;
  characterId: CharacterId;
  timeSeconds: number;
  createdAt: string;
}

export interface RankedLeaderboardEntry extends LeaderboardEntry {
  rank: number;
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function normalizePlayerName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_PLAYER_NAME_LEN);
}

export function sortAndRankLeaderboard(entries: ReadonlyArray<LeaderboardEntry>): RankedLeaderboardEntry[] {
  const sorted = [...entries].sort((a, b) => {
    if (a.timeSeconds !== b.timeSeconds) return a.timeSeconds - b.timeSeconds;
    return a.createdAt.localeCompare(b.createdAt);
  });
  return sorted.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}

export function loadLeaderboard(storage: StorageLike | null = getDefaultStorage()): RankedLeaderboardEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: LeaderboardEntry[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.timeSeconds === 'number' &&
        Number.isFinite(item.timeSeconds) &&
        item.timeSeconds >= 0 &&
        typeof item.createdAt === 'string'
      ) {
        valid.push({
          id: item.id,
          name: normalizePlayerName(item.name) || 'Hráč',
          characterId: getCharacterById(item.characterId).id,
          timeSeconds: item.timeSeconds,
          createdAt: item.createdAt,
        });
      }
    }
    return sortAndRankLeaderboard(valid);
  } catch {
    return [];
  }
}

export function saveLeaderboardEntry(
  input: { name: string; characterId: CharacterId; timeSeconds: number },
  storage: StorageLike | null = getDefaultStorage(),
): { entry: LeaderboardEntry; rank: number; entries: RankedLeaderboardEntry[] } | null {
  const name = normalizePlayerName(input.name);
  if (!name) return null;
  const entry: LeaderboardEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    characterId: getCharacterById(input.characterId).id,
    timeSeconds: Math.max(0, Math.round(input.timeSeconds)),
    createdAt: new Date().toISOString(),
  };
  const existing = loadLeaderboard(storage);
  const next = sortAndRankLeaderboard([...existing, entry]).slice(0, MAX_LEADERBOARD_ENTRIES);
  if (storage) {
    try {
      storage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(next.map(({ rank: _rank, ...rest }) => rest)));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }
  const found = next.find((e) => e.id === entry.id);
  return {
    entry,
    rank: found ? found.rank : next.length,
    entries: next,
  };
}
