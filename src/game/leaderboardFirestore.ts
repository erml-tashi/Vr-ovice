import {
  addDoc,
  collection,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { getCharacterById, type CharacterId } from './characters';

export const LEADERBOARD_COLLECTION = 'leaderboard';
export const MAX_PLAYER_NAME_LEN = 24;
export const MAX_LEADERBOARD_ENTRIES = 100;
export const MAX_TIME_SECONDS = 86400;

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

export function normalizePlayerName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_PLAYER_NAME_LEN);
}

export function clampTimeSeconds(seconds: number): number {
  if (!Number.isFinite(seconds)) return 1;
  return Math.max(1, Math.min(MAX_TIME_SECONDS, Math.round(seconds)));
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

function toIsoTimestamp(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  return new Date(0).toISOString();
}

export async function fetchSharedLeaderboard(): Promise<RankedLeaderboardEntry[]> {
  try {
    const q = query(
      collection(db, LEADERBOARD_COLLECTION),
      where('isPublic', '==', true),
      limit(MAX_LEADERBOARD_ENTRIES),
    );
    const snap = await getDocs(q);
    const items: LeaderboardEntry[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (
        typeof data.name === 'string' &&
        typeof data.timeSeconds === 'number' &&
        Number.isFinite(data.timeSeconds) &&
        data.timeSeconds >= 1
      ) {
        items.push({
          id: docSnap.id,
          name: normalizePlayerName(data.name) || 'Hráč',
          characterId: getCharacterById(data.characterId).id,
          timeSeconds: clampTimeSeconds(data.timeSeconds),
          createdAt: toIsoTimestamp(data.createdAt),
        });
      }
    });
    return sortAndRankLeaderboard(items);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, LEADERBOARD_COLLECTION);
  }
}

export async function submitSharedLeaderboardEntry(input: {
  name: string;
  characterId: CharacterId;
  timeSeconds: number;
}): Promise<{ id: string; rank: number; entries: RankedLeaderboardEntry[] } | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const name = normalizePlayerName(input.name);
  if (!name) return null;

  const timeSeconds = clampTimeSeconds(input.timeSeconds);
  const characterId = getCharacterById(input.characterId).id;

  let docId: string;
  try {
    const ref = await addDoc(collection(db, LEADERBOARD_COLLECTION), {
      name,
      characterId,
      timeSeconds,
      authorUid: user.uid,
      isPublic: true,
      createdAt: serverTimestamp(),
    });
    docId = ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, LEADERBOARD_COLLECTION);
  }

  const entries = await fetchSharedLeaderboard();
  const found = entries.find((e) => e.id === docId);
  return {
    id: docId,
    rank: found ? found.rank : entries.length,
    entries,
  };
}
