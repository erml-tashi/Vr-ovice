/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, type User } from 'firebase/auth';
import { CharacterPortrait } from './components/CharacterPortrait';
import { DinnerCutscene } from './components/DinnerCutscene';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FullMapModal } from './components/FullMapModal';
import { Minimap } from './components/Minimap';
import { TouchJoystick } from './components/TouchJoystick';
import { auth, googleProvider } from './firebase';
import {
  DEFAULT_CHARACTER_ID,
  getCharacterById,
  PLAYABLE_CHARACTERS,
  type CharacterId,
} from './game/characters';
import {
  PragueChristmasEngine,
  type EngineDiagnostics,
  type EngineRecoverySnapshot,
} from './game/engine';
import {
  loadLeaderboard,
  MAX_PLAYER_NAME_LEN,
  normalizePlayerName,
  saveLeaderboardEntry,
  type RankedLeaderboardEntry,
} from './game/leaderboard';
import {
  fetchSharedLeaderboard,
  submitSharedLeaderboardEntry,
} from './game/leaderboardFirestore';
import { DETAILED_QUEST_DESCRIPTIONS, formatClock } from './game/quests';
import type { HudSnapshot, MinimapData } from './game/types';
import { resolveEndgameView } from './utils/endgame';
import { downloadResultScreenshot } from './utils/screenshotCard';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  mapOpen: false,
  mapSource: 'osm',
  osmLoading: false,
  miaDone: false,
  packagesDone: 0,
  packagesTotal: 4,
  dinnerUnlocked: false,
  dinnerDone: false,
  activeLabel: 'Mia v Grébovce',
  activeDistance: 0,
  activeBearingDeg: 0,
  elevationMeters: 245,
  elapsedSeconds: 0,
  bestTimeSeconds: null,
  muted: false,
  playerX: 0,
  playerZ: 0,
  playerYaw: 0,
  toastText: null,
  sprintPhase: 'ready',
  sprintChargeRatio: 1,
  sprintActiveSec: 0,
  sprintCooldownSec: 0,
  cookiesCollected: 0,
  selectedCharacterId: DEFAULT_CHARACTER_ID,
};

const GiftIcon: React.FC<{ done?: boolean }> = ({ done }) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <rect x="3" y="9" width="18" height="12" rx="2" fill={done ? '#3d6952' : '#c9383b'} stroke="#121c30" strokeWidth="1.5" />
    <rect x="2" y="6" width="20" height="4" rx="1" fill={done ? '#4d8266' : '#dc474a'} stroke="#121c30" strokeWidth="1.5" />
    <rect x="10.5" y="6" width="3" height="15" fill="#f2c65e" />
    <path d="M12 6C10.5 3.2 7.5 3.2 7.5 5C7.5 6 9.5 6 12 6ZM12 6C13.5 3.2 16.5 3.2 16.5 5C16.5 6 14.5 6 12 6Z" fill="#f2c65e" />
  </svg>
);

const DogIcon: React.FC<{ done?: boolean }> = ({ done }) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <circle cx="12" cy="13" r="6.5" fill={done ? '#4d8266' : '#d96e2c'} stroke="#121c30" strokeWidth="1.4" />
    <path d="M6.2 11.2 L4.5 5.5 L9.8 8.2 Z" fill={done ? '#3d6952' : '#b8501c'} stroke="#121c30" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M17.8 11.2 L19.5 5.5 L14.2 8.2 Z" fill={done ? '#3d6952' : '#b8501c'} stroke="#121c30" strokeWidth="1.2" strokeLinejoin="round" />
    <ellipse cx="12" cy="15.2" rx="3.2" ry="2.2" fill="#f7efe2" />
    <circle cx="9.6" cy="11.8" r="1.1" fill="#18181b" />
    <circle cx="14.4" cy="11.8" r="1.1" fill="#18181b" />
    <circle cx="12" cy="14.5" r="1.05" fill="#18181b" />
  </svg>
);

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PragueChristmasEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [minimapData, setMinimapData] = useState<MinimapData | null>(null);
  const [showDinnerCutscene, setShowDinnerCutscene] = useState(false);
  const [cutsceneDone, setCutsceneDone] = useState(false);
  const [cutsceneFailed, setCutsceneFailed] = useState(false);
  const [leaderboard, setLeaderboard] = useState<RankedLeaderboardEntry[]>(() => loadLeaderboard());
  const [leaderboardSource, setLeaderboardSource] = useState<'loading' | 'cloud' | 'local'>('loading');
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [playerNameInput, setPlayerNameInput] = useState('');
  const [savedEntryId, setSavedEntryId] = useState<string | null>(null);
  const [savedRank, setSavedRank] = useState<number | null>(null);
  const [saveBusy, setSaveBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [contextLostInfo, setContextLostInfo] = useState<{ count: number; safeMode: boolean } | null>(null);
  const [mountNonce, setMountNonce] = useState(0);
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);
  const [diagnostics, setDiagnostics] = useState<EngineDiagnostics | null>(null);
  const recoveryRef = useRef<EngineRecoverySnapshot | undefined>(undefined);
  const prevPhaseRef = useRef<HudSnapshot['phase']>('title');

  const remountEngine = useCallback((forceSafeMode = true) => {
    const existing = engineRef.current;
    if (existing) {
      const snap = existing.getRecoverySnapshot();
      recoveryRef.current = forceSafeMode ? { ...snap, lowMemoryMode: true } : snap;
    } else if (recoveryRef.current && forceSafeMode) {
      recoveryRef.current = { ...recoveryRef.current, lowMemoryMode: true };
    }
    setWebglError(null);
    setMountNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
    });
  }, []);

  const refreshSharedLeaderboard = useCallback(async () => {
    setLeaderboardSource('loading');
    try {
      const entries = await fetchSharedLeaderboard();
      setLeaderboard(entries);
      setLeaderboardSource('cloud');
    } catch {
      setLeaderboard(loadLeaderboard());
      setLeaderboardSource('local');
    }
  }, []);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const autostart = new URLSearchParams(window.location.search).get('autostart') === '1';
    const recovery = recoveryRef.current;
    recoveryRef.current = undefined;
    let engine: PragueChristmasEngine | null = null;
    try {
      engine = new PragueChristmasEngine(
        el,
        {
          onHudUpdate: (snap) => setHud(snap),
          onMinimapData: (data) => setMinimapData(data),
          onContextLost: (lost, info) => {
            if (lost) {
              const current = engineRef.current;
              if (current) {
                const snap = current.getRecoverySnapshot();
                recoveryRef.current = {
                  ...snap,
                  lowMemoryMode: true,
                  contextLostCount: info?.contextLostCount ?? snap.contextLostCount,
                };
              }
              const count = info?.contextLostCount ?? 1;
              const safeMode = info?.lowMemoryMode ?? true;
              setContextLostInfo({ count, safeMode });
              setWebglError(
                safeMode
                  ? 'Grafický kontext WebGL byl přerušen (pravděpodobně nedostatek paměti GPU). Aktivovali jsme úsporný režim Safe Mode.'
                  : 'Grafický kontext WebGL byl během hry přerušen.',
              );
            } else {
              setWebglError(null);
            }
          },
          onContextRestored: () => {
            const count = recoveryRef.current?.contextLostCount ?? 1;
            if (count <= 2) {
              remountEngine(true);
            }
          },
        },
        autostart,
        recovery,
      );
      engineRef.current = engine;
      setWebglError(null);
      if (recovery) {
        setContextLostInfo({
          count: recovery.contextLostCount,
          safeMode: recovery.lowMemoryMode,
        });
      }
    } catch (err) {
      setWebglError(
        err instanceof Error
          ? err.message
          : 'Prohlížeč dočasně zablokoval grafický režim WebGL. Obnovte prosím scénu nebo stránku.',
      );
    }

    return () => {
      engine?.dispose();
      engineRef.current = null;
    };
  }, [mountNonce, remountEngine]);

  useEffect(() => {
    if (!diagnosticsOpen) {
      setDiagnostics(null);
      return;
    }
    const update = () => {
      if (engineRef.current) {
        setDiagnostics(engineRef.current.getDiagnostics());
      }
    };
    update();
    const id = window.setInterval(update, 500);
    return () => window.clearInterval(id);
  }, [diagnosticsOpen]);

  useEffect(() => {
    const prev = prevPhaseRef.current;
    prevPhaseRef.current = hud.phase;
    try {
      if (prev !== 'gameover' && hud.phase === 'gameover') {
        setShowDinnerCutscene(true);
        setCutsceneDone(false);
        setCutsceneFailed(false);
        setPlayerNameInput('');
        setSavedEntryId(null);
        setSavedRank(null);
        setSaveBusy(false);
        setSaveError(null);
        void refreshSharedLeaderboard().catch(() => {
          setLeaderboard(loadLeaderboard());
          setLeaderboardSource('local');
        });
      } else if (hud.phase !== 'gameover' && (showDinnerCutscene || cutsceneDone || cutsceneFailed)) {
        setShowDinnerCutscene(false);
        setCutsceneDone(false);
        setCutsceneFailed(false);
      }
    } catch (err) {
      console.error('[App] Gameover transition failed:', err);
      setShowDinnerCutscene(false);
      setCutsceneDone(true);
      setCutsceneFailed(true);
    }
  }, [hud.phase, showDinnerCutscene, cutsceneDone, cutsceneFailed, refreshSharedLeaderboard]);

  const endgameView = resolveEndgameView({
    phase: hud.phase,
    showDinnerCutscene,
    cutsceneFailed,
  });

  useEffect(() => {
    engineRef.current?.setCutsceneActive(endgameView === 'cutscene');
    return () => {
      engineRef.current?.setCutsceneActive(false);
    };
  }, [endgameView]);

  const handleJoystick = useCallback((x: number, y: number) => {
    engineRef.current?.setJoystick(x, y);
  }, []);

  const handleSelectCharacter = useCallback((id: CharacterId) => {
    engineRef.current?.setCharacter(id);
    setHud((prev) => ({ ...prev, selectedCharacterId: id }));
  }, []);

  const handleSaveScore = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (savedEntryId || saveBusy) return;
      const cleanName = normalizePlayerName(playerNameInput);
      if (!cleanName) {
        setSaveError('Zadej prosím své jméno nebo přezdívku.');
        return;
      }
      setSaveError(null);
      setSaveBusy(true);
      try {
        if (!auth.currentUser) {
          await signInWithPopup(auth, googleProvider);
        }
        const result = await submitSharedLeaderboardEntry({
          name: cleanName,
          characterId: hud.selectedCharacterId,
          timeSeconds: hud.elapsedSeconds,
        });
        if (!result) {
          setSaveError('Nepodařilo se uložit výsledek. Zkus to znovu.');
          return;
        }
        setLeaderboard(result.entries);
        setLeaderboardSource('cloud');
        setSavedEntryId(result.id);
        setSavedRank(result.rank);
      } catch {
        // Fallback to localStorage only if cloud sign-in/write was cancelled or unreachable
        const fallback = saveLeaderboardEntry({
          name: cleanName,
          characterId: hud.selectedCharacterId,
          timeSeconds: hud.elapsedSeconds,
        });
        if (fallback) {
          setLeaderboard(fallback.entries);
          setLeaderboardSource('local');
          setSavedEntryId(fallback.entry.id);
          setSavedRank(fallback.rank);
          setSaveError('Uloženo jen lokálně (přihlášení k Firebase se nezdařilo).');
        } else {
          setSaveError('Nepodařilo se uložit výsledek.');
        }
      } finally {
        setSaveBusy(false);
      }
    },
    [savedEntryId, saveBusy, playerNameInput, hud.selectedCharacterId, hud.elapsedSeconds],
  );

  const handleDownloadScreenshot = useCallback(() => {
    try {
      downloadResultScreenshot({
        characterId: hud.selectedCharacterId,
        timeSeconds: hud.elapsedSeconds,
        playerName: playerNameInput.trim() || undefined,
        rank: savedRank ?? undefined,
      });
    } catch (err) {
      console.error('[App] Screenshot download failed:', err);
      setSaveError('Nepodařilo se vygenerovat obrázek s výsledkem.');
    }
  }, [hud.elapsedSeconds, hud.selectedCharacterId, playerNameInput, savedRank]);

  const mapSourceLabel =
    hud.mapSource === 'osm'
      ? 'OpenStreetMap'
      : hud.mapSource === 'osm-cache'
        ? 'OpenStreetMap (uloženo)'
        : hud.osmLoading
          ? 'Načítám OpenStreetMap...'
          : 'Procedurální mapa';

  const questPositions = useMemo(
    () => engineRef.current?.getQuestPositions() ?? [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hud.mapSource, hud.miaDone, hud.packagesDone, hud.dinnerUnlocked, hud.dinnerDone, hud.phase],
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#162238] text-[#f7f0e2]">
      {/* Dedicated isolated WebGL canvas mount (never re-rendered by React state updates) */}
      <div
        ref={mountRef}
        data-testid="game-canvas-mount"
        className="absolute inset-0 w-full h-full"
      />

      {/* WEBGL UNAVAILABLE / CONTEXT LOST RECOVERY */}
      {webglError && (
        <div
          role="alertdialog"
          aria-modal="true"
          data-testid="webgl-error-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#162238]/95 text-[#f7f0e2]"
        >
          <div className="max-w-md w-full rounded-xl border border-[#e9b956]/45 bg-[#1e2d49] p-6 text-center shadow-2xl">
            <h1 className="text-xl font-bold mb-2" style={{ fontFamily: 'Fraunces, Georgia, serif' }}>
              Grafika byla dočasně přerušena
            </h1>
            <p className="text-sm text-[#dce4f0] mb-3">{webglError}</p>
            {contextLostInfo && (
              <p className="text-xs text-[#f1cc78] mb-5 tabular-nums">
                {contextLostInfo.safeMode ? 'Úsporný režim (Safe Mode) připraven · ' : ''}
                Ztrát kontextu: {contextLostInfo.count}
              </p>
            )}
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                data-testid="recover-scene-btn"
                onClick={() => remountEngine(true)}
                className="w-full rounded-lg bg-[#e9b956] px-5 py-2.5 text-sm font-semibold text-[#162238] hover:bg-[#f2cb73] cursor-pointer"
              >
                Obnovit scénu
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="text-xs text-[#b8c6de] underline-offset-2 hover:text-[#f7f0e2] hover:underline cursor-pointer"
              >
                Načíst stránku znovu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TITLE SCREEN */}
      {hud.phase === 'title' && !webglError && (
        <div className="fixed inset-0 z-20 flex flex-col items-center justify-between p-3 sm:p-6 overflow-y-auto pointer-events-none">
          {/* Upper calm twilight sky area for bespoke emblem */}
          <div className="flex flex-col items-center text-center mt-0.5 sm:mt-2 shrink-0">
            <svg
              viewBox="0 0 420 118"
              className="w-[260px] sm:w-[370px] h-auto"
              role="img"
              aria-label="Vánoční Sámovka"
            >
              {/* Delicate Bethlehem star accent above lockup */}
              <path
                d="M210 6 L213.8 16.5 L224.5 19.5 L213.8 22.5 L210 33 L206.2 22.5 L195.5 19.5 L206.2 16.5 Z"
                fill="#ffd86e"
              />
              <line x1="128" y1="19.5" x2="184" y2="19.5" stroke="#e9b956" strokeWidth="1" strokeOpacity="0.65" />
              <line x1="236" y1="19.5" x2="292" y2="19.5" stroke="#e9b956" strokeWidth="1" strokeOpacity="0.65" />
              <text
                x="210"
                y="76"
                textAnchor="middle"
                fill="#f8f1e1"
                stroke="#0f1829"
                strokeWidth="4"
                paintOrder="stroke fill"
                style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: '42px', fontWeight: 700, letterSpacing: '-0.02em' }}
              >
                Vánoční Sámovka
              </text>
              <text
                x="210"
                y="104"
                textAnchor="middle"
                fill="#f1cc78"
                stroke="#0f1829"
                strokeWidth="3"
                paintOrder="stroke fill"
                style={{ fontFamily: 'Plus Jakarta Sans, system-ui, sans-serif', fontSize: '15px', fontWeight: 600, letterSpacing: '0.16em' }}
              >
                GRÉBOVKA · VRŠOVICE
              </text>
            </svg>
          </div>

          {/* Lower action zone: 7-character selector + detailed 5-task briefing list + Start */}
          <div className="flex flex-col items-center gap-2.5 sm:gap-3 mb-1 sm:mb-2 pointer-events-auto w-full max-w-2xl shrink-0">
            {/* Character selector (exact order: Jirka, Henrieta, Audrey, Kuba, Bára, Tashi, Kristí) */}
            <section
              aria-label="Výběr postavy"
              data-testid="character-selector"
              className="w-full rounded-xl px-3 py-2.5 sm:px-4 sm:py-3"
              style={{
                backgroundColor: 'rgba(15, 24, 42, 0.86)',
                border: '1px solid rgba(233, 185, 86, 0.48)',
                boxShadow: '0 14px 36px rgba(5, 10, 20, 0.56)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#f1cc78]">
                  Vyber postavu
                </span>
                <span className="text-xs font-medium text-[#dce6f5]" data-testid="selected-character-name">
                  {getCharacterById(hud.selectedCharacterId).name}
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 sm:gap-2">
                {PLAYABLE_CHARACTERS.map((char) => {
                  const active = hud.selectedCharacterId === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      data-testid={`char-card-${char.id}`}
                      aria-pressed={active}
                      onClick={() => handleSelectCharacter(char.id)}
                      className="group flex flex-col items-center rounded-lg p-1 cursor-pointer transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd86e]"
                      style={{
                        backgroundColor: active ? 'rgba(181, 50, 53, 0.42)' : 'rgba(12, 20, 36, 0.72)',
                        border: active ? '2px solid #ffd86e' : '1.5px solid rgba(233, 185, 86, 0.28)',
                        boxShadow: active ? '0 0 16px rgba(255, 216, 110, 0.38)' : 'none',
                      }}
                    >
                      <div className="w-full aspect-square rounded-md overflow-hidden">
                        <CharacterPortrait characterId={char.id} />
                      </div>
                      <span
                        className={`mt-1 text-[11px] sm:text-xs font-semibold leading-tight truncate w-full text-center ${
                          active ? 'text-[#ffe699]' : 'text-[#f2eadc]'
                        }`}
                      >
                        {char.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section
              aria-label="Seznam úkolů před startem"
              data-testid="pregame-quest-list"
              className="w-full max-w-md rounded-xl px-4 py-2.5 sm:py-3 text-left"
              style={{
                backgroundColor: 'rgba(15, 24, 42, 0.86)',
                border: '1px solid rgba(233, 185, 86, 0.42)',
                boxShadow: '0 14px 36px rgba(5, 10, 20, 0.56)',
              }}
            >
              <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#f1cc78] mb-1.5">
                Úkoly před štědrovečerní večeří
              </div>
              <ul className="space-y-1 text-xs sm:text-sm text-[#f7f0e2]">
                {DETAILED_QUEST_DESCRIPTIONS.map((desc, idx) => (
                  <li key={desc} className="flex items-center gap-2 leading-snug">
                    {idx === 0 ? <DogIcon /> : <GiftIcon />}
                    <span>{desc}</span>
                  </li>
                ))}
              </ul>
            </section>

            <button
              type="button"
              data-start="true"
              onClick={() => engineRef.current?.startGame()}
              className="px-10 py-3 text-base font-semibold tracking-wide rounded-lg cursor-pointer transition-transform active:scale-95 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd86e] whitespace-nowrap shrink-0"
              style={{
                backgroundColor: '#b53235',
                color: '#fff8ea',
                border: '1.5px solid #f0c66c',
                boxShadow: '0 10px 28px rgba(7, 12, 24, 0.55)',
              }}
            >
              Hrát
            </button>

            <div
              className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 px-3.5 py-1 rounded-lg text-[11px] sm:text-xs text-[#f4ecda] pointer-events-none"
              style={{ backgroundColor: 'rgba(12, 20, 36, 0.72)' }}
            >
              <span>WASD pohyb</span>
              <span aria-hidden="true">·</span>
              <span>Shift běh</span>
              <span aria-hidden="true">·</span>
              <span>Mezerník skok</span>
              <span aria-hidden="true">·</span>
              <span>{mapSourceLabel}</span>
            </div>
          </div>
        </div>
      )}

      {/* PLAYING HUD */}
      {hud.phase === 'playing' && (
        <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-4">
          {/* Top perimeter bar: Left quests | Center compass | Right utility + minimap */}
          <div className="flex items-start justify-between gap-2">
            {/* Top-left: compact 2-line task status + subtle hidden diagnostics toggle */}
            <div className="flex flex-col items-start gap-1.5 shrink-0">
              <section
                aria-label="Vánoční úkoly"
                data-testid="hud-quest-card"
                className="rounded-lg px-3 py-2 text-xs sm:text-sm min-w-[138px] shrink-0"
                style={{
                  backgroundColor: 'rgba(18, 28, 48, 0.84)',
                  border: '1px solid rgba(233, 185, 86, 0.36)',
                  boxShadow: '0 8px 22px rgba(6, 10, 20, 0.4)',
                }}
              >
                <ul className="space-y-1">
                  <li className={`flex items-center justify-between gap-2.5 ${hud.miaDone ? 'text-[#9bd4b1] line-through opacity-80' : 'text-[#f7f0e2]'}`}>
                    <span className="flex items-center gap-1.5 whitespace-nowrap">
                      <DogIcon done={hud.miaDone} />
                      <span data-testid="hud-mia">Najdi Miu</span>
                    </span>
                    {hud.miaDone && <span className="text-[11px] font-bold">✓</span>}
                  </li>
                  <li className={`flex items-center justify-between gap-2.5 ${hud.packagesDone === hud.packagesTotal ? 'text-[#9bd4b1] line-through opacity-80' : 'text-[#f7f0e2]'}`}>
                    <span className="flex items-center gap-1.5 whitespace-nowrap">
                      <GiftIcon done={hud.packagesDone === hud.packagesTotal} />
                      <span data-testid="hud-packages">
                        Balíčky {hud.packagesDone}/{hud.packagesTotal}
                      </span>
                    </span>
                  </li>
                </ul>
              </section>

              <div className="relative pointer-events-auto">
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="toggle-diagnostics"
                  aria-expanded={diagnosticsOpen}
                  aria-label="Diagnostika GPU"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setDiagnosticsOpen((prev) => !prev);
                  }}
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase cursor-pointer transition-opacity focus-visible:outline-2 focus-visible:outline-[#ffd86e] ${
                    diagnosticsOpen ? 'opacity-100 text-[#ffe699]' : 'opacity-45 hover:opacity-85 text-[#cfd9e8]'
                  }`}
                  style={{
                    backgroundColor: 'rgba(18, 28, 48, 0.72)',
                    border: diagnosticsOpen
                      ? '1px solid rgba(233, 185, 86, 0.5)'
                      : '1px solid rgba(255, 255, 255, 0.14)',
                  }}
                >
                  GPU
                </button>
                {diagnosticsOpen && diagnostics && (
                  <div
                    data-testid="diagnostics-bar"
                    className="absolute left-0 top-full mt-1 z-20 rounded px-2 py-1 text-[10px] tabular-nums text-[#e6edf7] flex flex-col sm:flex-row sm:items-center gap-x-2.5 gap-y-0.5 whitespace-nowrap"
                    style={{
                      backgroundColor: 'rgba(12, 20, 36, 0.88)',
                      border: '1px solid rgba(233, 185, 86, 0.35)',
                    }}
                  >
                    <span>FPS {diagnostics.fps}/{diagnostics.targetFps}</span>
                    <span>DC {diagnostics.drawCalls}</span>
                    <span>Meshe {diagnostics.meshes}</span>
                    <span>Ztráty GL {diagnostics.contextLostCount}</span>
                    {diagnostics.lowMemoryMode && (
                      <span className="text-[#ffd86e] font-semibold">Safe Mode</span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Top-center: Direction indicator */}
            <div
              className="hidden sm:flex items-center gap-2.5 px-4 py-2 rounded-lg"
              style={{
                backgroundColor: 'rgba(18, 28, 48, 0.84)',
                border: '1px solid rgba(233, 185, 86, 0.42)',
                boxShadow: '0 8px 22px rgba(6, 10, 20, 0.4)',
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 shrink-0"
                style={{
                  transform: `rotate(${Math.round(hud.activeBearingDeg)}deg)`,
                  transition: 'transform 80ms linear',
                }}
                aria-hidden="true"
              >
                <path
                  d="M12 2L19 20L12 15.5L5 20L12 2Z"
                  fill="#ffd86e"
                  stroke="#121c30"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-sm font-medium text-[#f7f0e2] whitespace-nowrap truncate max-w-[210px]">
                {hud.activeLabel}
              </span>
              <span className="text-sm font-semibold tabular-nums text-[#f1cc78] whitespace-nowrap">
                {hud.activeDistance} m
              </span>
            </div>

            {/* Top-right: Utility buttons + Minimap */}
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-1.5 pointer-events-auto">
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Otevřít mapu"
                  title="Mapa (Tab)"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    engineRef.current?.openMap();
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-lg cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-[#ffd86e]"
                  style={{
                    backgroundColor: 'rgba(18, 28, 48, 0.84)',
                    border: '1px solid rgba(233, 185, 86, 0.45)',
                  }}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#ffd86e]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                    <line x1="9" y1="3" x2="9" y2="18" />
                    <line x1="15" y1="6" x2="15" y2="21" />
                  </svg>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={hud.muted ? 'Zapnout zvuk' : 'Ztlumit zvuk'}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    engineRef.current?.toggleMute();
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-lg cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-[#ffd86e]"
                  style={{
                    backgroundColor: 'rgba(18, 28, 48, 0.84)',
                    border: '1px solid rgba(233, 185, 86, 0.36)',
                  }}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#f7f0e2]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    {hud.muted ? (
                      <>
                        <line x1="23" y1="9" x2="17" y2="15" />
                        <line x1="17" y1="9" x2="23" y2="15" />
                      </>
                    ) : (
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    )}
                  </svg>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Restartovat hru"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    engineRef.current?.restartGame();
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-lg cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-[#ffd86e]"
                  style={{
                    backgroundColor: 'rgba(18, 28, 48, 0.84)',
                    border: '1px solid rgba(233, 185, 86, 0.36)',
                  }}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#f7f0e2]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Pozastavit hru"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    engineRef.current?.pauseGame();
                  }}
                  className="w-9 h-9 flex items-center justify-center rounded-lg cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-[#ffd86e]"
                  style={{
                    backgroundColor: 'rgba(18, 28, 48, 0.84)',
                    border: '1px solid rgba(233, 185, 86, 0.36)',
                  }}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#f7f0e2]" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                </button>
              </div>
              <div
                className="rounded-lg px-2.5 py-1 text-xs tabular-nums font-semibold text-[#f1cc78] whitespace-nowrap"
                style={{
                  backgroundColor: 'rgba(18, 28, 48, 0.84)',
                  border: '1px solid rgba(233, 185, 86, 0.3)',
                }}
                data-testid="hud-clock"
              >
                {formatClock(hud.elapsedSeconds)}
              </div>
              <div className="hidden sm:block">
                <Minimap
                  data={minimapData}
                  playerX={hud.playerX}
                  playerZ={hud.playerZ}
                  playerYaw={hud.playerYaw}
                  quests={questPositions}
                  onOpenMap={() => engineRef.current?.openMap()}
                />
              </div>
            </div>
          </div>

          {/* Mobile compact compass strip directly below top row */}
          <div className={`flex sm:hidden justify-center ${diagnosticsOpen ? 'mt-7' : 'mt-1.5'}`}>
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs"
              style={{
                backgroundColor: 'rgba(18, 28, 48, 0.84)',
                border: '1px solid rgba(233, 185, 86, 0.36)',
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 shrink-0"
                style={{ transform: `rotate(${Math.round(hud.activeBearingDeg)}deg)` }}
                aria-hidden="true"
              >
                <path d="M12 2L19 20L12 15.5L5 20L12 2Z" fill="#ffd86e" />
              </svg>
              <span className="font-medium truncate max-w-[160px]">{hud.activeLabel}</span>
              <span className="tabular-nums font-semibold text-[#f1cc78]">{hud.activeDistance} m</span>
            </div>
          </div>

          {/* Discrete event notification */}
          <div className="flex-1 flex items-end justify-center pb-3">
            {hud.toastText && (
              <div
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#fff6e0]"
                style={{
                  backgroundColor: 'rgba(18, 28, 48, 0.9)',
                  border: '1px solid rgba(233, 185, 86, 0.5)',
                  boxShadow: '0 8px 20px rgba(6, 10, 20, 0.45)',
                }}
              >
                {hud.toastText}
              </div>
            )}
          </div>

          {/* Bottom touch controls (visible on mobile/touch or small screens) */}
          <div className="flex items-end justify-between pb-1 px-1">
            <div className="sm:opacity-80">
              <TouchJoystick onChange={handleJoystick} />
            </div>

            <div className="flex flex-col items-center gap-3">
              {/* Sprint button (Běh): 5s burst, 30s clockwise recharge filling up to active gold */}
              {(() => {
                const chargePct = Math.round(Math.max(0, Math.min(1, hud.sprintChargeRatio)) * 100);
                const isReady = hud.sprintPhase === 'ready';
                const isActive = hud.sprintPhase === 'active';
                const ringBg = isActive
                  ? '#ffd86e'
                  : isReady
                    ? '#f0c250'
                    : `conic-gradient(#f0c250 ${chargePct}%, rgba(30, 44, 68, 0.72) ${chargePct}%)`;
                return (
                  <button
                    type="button"
                    aria-label="Běh"
                    data-testid="sprint-button"
                    disabled={!isReady && !isActive}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      engineRef.current?.triggerSprint();
                    }}
                    className={`pointer-events-auto relative w-16 h-16 rounded-full flex items-center justify-center p-[3px] transition-transform ${
                      isReady || isActive ? 'cursor-pointer active:scale-95' : 'cursor-not-allowed opacity-90'
                    } ${isActive ? 'scale-105' : ''}`}
                    style={{
                      background: ringBg,
                      boxShadow: isActive
                        ? '0 0 22px rgba(255, 216, 110, 0.78)'
                        : isReady
                          ? '0 8px 24px rgba(240, 194, 80, 0.42)'
                          : '0 8px 20px rgba(6, 10, 20, 0.45)',
                    }}
                  >
                    <span
                      className="w-full h-full rounded-full flex flex-col items-center justify-center text-[11px] font-bold leading-none"
                      style={{
                        backgroundColor: isActive
                          ? '#ffe082'
                          : isReady
                            ? '#e5b342'
                            : `rgba(18, 28, 48, ${0.88 - hud.sprintChargeRatio * 0.2})`,
                        color: isReady || isActive ? '#1b2230' : '#d6dfec',
                      }}
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4 mb-0.5" fill="currentColor" aria-hidden="true">
                        <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
                      </svg>
                      <span className="tabular-nums">
                        {isActive
                          ? `${hud.sprintActiveSec}s`
                          : isReady
                            ? 'Běh'
                            : `${hud.sprintCooldownSec}s`}
                      </span>
                    </span>
                  </button>
                );
              })()}

              <button
                type="button"
                aria-label="Skok"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  engineRef.current?.triggerJump();
                }}
                className="pointer-events-auto w-16 h-16 rounded-full flex items-center justify-center text-xs font-semibold tracking-wide cursor-pointer active:scale-95"
                style={{
                  backgroundColor: 'rgba(18, 28, 48, 0.68)',
                  color: '#f7f0e2',
                  border: '1.5px solid rgba(233, 185, 86, 0.52)',
                  boxShadow: '0 8px 24px rgba(6, 10, 20, 0.45)',
                }}
              >
                Skok
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL-GAME MAP MODAL (pauses game while open) */}
      {hud.phase === 'paused' && hud.mapOpen && (
        <FullMapModal
          data={minimapData}
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          playerYaw={hud.playerYaw}
          elevationMeters={hud.elevationMeters}
          mapSource={hud.mapSource}
          quests={questPositions}
          onClose={() => engineRef.current?.closeMap()}
        />
      )}

      {/* PAUSE MODAL */}
      {hud.phase === 'paused' && !hud.mapOpen && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(10, 16, 28, 0.68)' }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pauza"
            className="w-full max-w-xs rounded-xl p-6 text-center"
            style={{
              backgroundColor: '#192640',
              border: '1.5px solid rgba(233, 185, 86, 0.5)',
              boxShadow: '0 18px 44px rgba(5, 8, 16, 0.6)',
            }}
          >
            <h2 className="font-display text-2xl font-bold text-[#f8f1e1] mb-4">Pauza</h2>
            <div className="flex justify-center gap-6 mb-5 text-sm tabular-nums text-[#d8e3f2]">
              <div>
                <div className="text-xs text-[#f1cc78]">Mia</div>
                <div className="font-semibold text-base">{hud.miaDone ? '1/1' : '0/1'}</div>
              </div>
              <div>
                <div className="text-xs text-[#f1cc78]">Balíčky</div>
                <div className="font-semibold text-base">{hud.packagesDone}/{hud.packagesTotal}</div>
              </div>
              <div>
                <div className="text-xs text-[#f1cc78]">Čas</div>
                <div className="font-semibold text-base">{formatClock(hud.elapsedSeconds)}</div>
              </div>
            </div>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.resumeGame()}
                className="w-full py-2.5 rounded-lg font-semibold cursor-pointer hover:brightness-110"
                style={{ backgroundColor: '#b53235', color: '#fff8ea', border: '1px solid #f0c66c' }}
              >
                Pokračovat
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.restartGame()}
                className="w-full py-2.5 rounded-lg font-medium cursor-pointer hover:bg-white/10"
                style={{ backgroundColor: 'rgba(255,255,255,0.06)', color: '#f7f0e2', border: '1px solid rgba(255,255,255,0.16)' }}
              >
                Restartovat
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
                className="w-full py-2 rounded-lg text-sm font-medium text-[#c9d6e8] cursor-pointer hover:text-white"
              >
                Titulní obrazovka
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5-SECOND CHRISTMAS EVE DINNER CUTSCENE (isolated with ErrorBoundary & safe fallback) */}
      {endgameView === 'cutscene' && (
        <ErrorBoundary
          resetKey={`cutscene-${hud.elapsedSeconds}`}
          title="Veselé Vánoce!"
          message="Všechny úkoly jsou splněny! Závěrečnou 3D animaci se nepodařilo spustit, můžete pokračovat do nové hry."
          elapsedSeconds={hud.elapsedSeconds}
          characterName={getCharacterById(hud.selectedCharacterId).name}
          onPlayAgain={() => {
            setShowDinnerCutscene(false);
            setCutsceneDone(false);
            setCutsceneFailed(false);
            engineRef.current?.returnToTitle();
          }}
        >
          <DinnerCutscene
            durationMs={5000}
            lowMemoryMode={diagnostics?.lowMemoryMode ?? contextLostInfo?.safeMode ?? false}
            onError={() => setCutsceneFailed(false)}
            onComplete={() => {
              setShowDinnerCutscene(false);
              setCutsceneDone(true);
            }}
          />
        </ErrorBoundary>
      )}

      {/* VICTORY RESULTS MODAL (always rendered above canvas at z-[70], even if 3D animation fails) */}
      {endgameView === 'results' && (() => {
        const finalTime = hud.elapsedSeconds;
        const selectedChar = getCharacterById(hud.selectedCharacterId);
        return (
          <ErrorBoundary
            resetKey={`results-${hud.elapsedSeconds}`}
            title="Veselé Vánoce!"
            message="Výsledkovou tabulku se nepodařilo načíst, ale všechny úkoly byly splněny."
            elapsedSeconds={finalTime}
            characterName={selectedChar.name}
            onPlayAgain={() => {
              setShowDinnerCutscene(false);
              setCutsceneDone(false);
              setCutsceneFailed(false);
              engineRef.current?.returnToTitle();
            }}
          >
            <div
              className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
              style={{ backgroundColor: 'rgba(10, 16, 28, 0.78)' }}
            >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Vánoční úkoly splněny"
              data-testid="victory-modal"
              className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-xl p-5 sm:p-6 text-center"
              style={{
                backgroundColor: 'rgba(22, 34, 58, 0.96)',
                border: '1.5px solid rgba(240, 198, 108, 0.72)',
                boxShadow: '0 20px 52px rgba(5, 8, 16, 0.72)',
              }}
            >
              <div className="flex items-center justify-center gap-3.5 mb-3">
                <div
                  className="w-16 h-16 rounded-xl overflow-hidden shrink-0"
                  style={{ border: '2px solid #ffd86e', boxShadow: '0 0 18px rgba(255, 216, 110, 0.32)' }}
                >
                  <CharacterPortrait characterId={selectedChar.id} />
                </div>
                <div className="text-left">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#ffe699] leading-tight">
                    Veselé Vánoce!
                  </h2>
                  <div className="text-xs sm:text-sm text-[#dce6f5]">
                    {selectedChar.name} {selectedChar.gender === 'female' ? 'dorazila' : 'dorazil'} do Sámovky
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 mb-4 tabular-nums">
                <div className="rounded-lg py-2 bg-white/5 border border-white/10">
                  <div className="text-[11px] text-[#f1cc78]">Čas</div>
                  <div className="text-lg font-bold text-[#f7f0e2]" data-testid="victory-time">
                    {formatClock(finalTime)}
                  </div>
                </div>
                <div className="rounded-lg py-2 bg-white/5 border border-white/10">
                  <div className="text-[11px] text-[#f1cc78]">Nejlepší</div>
                  <div className="text-lg font-bold text-[#f7f0e2]">
                    {hud.bestTimeSeconds !== null ? formatClock(hud.bestTimeSeconds) : formatClock(finalTime)}
                  </div>
                </div>
                <div className="rounded-lg py-2 bg-white/5 border border-white/10">
                  <div className="text-[11px] text-[#f1cc78]">Úkoly</div>
                  <div className="text-lg font-bold text-[#9bd4b1]">6/6</div>
                </div>
              </div>

              {/* Screenshot download action */}
              <button
                type="button"
                data-testid="download-screenshot-btn"
                onClick={handleDownloadScreenshot}
                className="w-full py-2.5 mb-4 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors hover:brightness-110"
                style={{
                  backgroundColor: 'rgba(233, 185, 86, 0.16)',
                  color: '#ffe699',
                  border: '1px solid rgba(240, 198, 108, 0.6)',
                }}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Uložit čas jako obrázek</span>
              </button>

              {/* Save score to leaderboard form */}
              <form onSubmit={handleSaveScore} className="mb-4 text-left">
                <label
                  htmlFor="leaderboard-name-input"
                  className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#f1cc78] mb-1.5"
                >
                  Zapsat výsledek do žebříčku
                </label>
                {savedEntryId ? (
                  <div
                    data-testid="score-saved-banner"
                    className="rounded-lg px-3 py-2 text-sm text-[#c7f0d6] font-medium text-center"
                    style={{ backgroundColor: 'rgba(46, 110, 82, 0.35)', border: '1px solid rgba(155, 212, 177, 0.5)' }}
                  >
                    Uloženo! Tvé pořadí v žebříčku: #{savedRank}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      id="leaderboard-name-input"
                      data-testid="leaderboard-name-input"
                      type="text"
                      value={playerNameInput}
                      maxLength={MAX_PLAYER_NAME_LEN}
                      onChange={(e) => {
                        setPlayerNameInput(e.target.value);
                        if (saveError) setSaveError(null);
                      }}
                      placeholder="Tvoje jméno nebo přezdívka"
                      className="flex-1 min-w-0 rounded-lg px-3 py-2 text-sm text-[#fff8ea] placeholder:text-[#98a9c4] focus-visible:outline-2 focus-visible:outline-[#ffd86e]"
                      style={{
                        backgroundColor: 'rgba(10, 18, 32, 0.78)',
                        border: '1px solid rgba(233, 185, 86, 0.38)',
                      }}
                    />
                    <button
                      type="submit"
                      data-testid="save-score-btn"
                      disabled={saveBusy}
                      className="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer hover:brightness-110 disabled:opacity-60"
                      style={{ backgroundColor: '#b53235', color: '#fff8ea', border: '1px solid #f0c66c' }}
                    >
                      {saveBusy ? 'Ukládám...' : authUser ? 'Uložit' : 'Přihlásit a uložit'}
                    </button>
                  </div>
                )}
                {saveError && <p className="mt-1 text-xs text-[#ffcf9f]">{saveError}</p>}
              </form>

              {/* Ranked leaderboard */}
              <section
                aria-label="Žebříček výsledků"
                data-testid="leaderboard-section"
                className="mb-4 rounded-xl p-3 text-left"
                style={{
                  backgroundColor: 'rgba(12, 20, 36, 0.72)',
                  border: '1px solid rgba(233, 185, 86, 0.28)',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#f1cc78]">
                    Žebříček výsledků
                  </span>
                  <span className="text-[10px] text-[#9eb0cc]">
                    {leaderboardSource === 'cloud'
                      ? 'Sdílený žebříček'
                      : leaderboardSource === 'loading'
                        ? 'Načítám...'
                        : 'Lokální záloha'}
                  </span>
                </div>
                {leaderboard.length === 0 ? (
                  <p className="text-xs text-[#b5c4dc] text-center py-2">
                    Zatím tu nejsou žádné záznamy. Buď první!
                  </p>
                ) : (
                  <ul className="space-y-1 max-h-40 overflow-y-auto pr-0.5">
                    {leaderboard.map((row) => {
                      const rowChar = getCharacterById(row.characterId);
                      const isMine = row.id === savedEntryId;
                      return (
                        <li
                          key={row.id}
                          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs tabular-nums"
                          style={{
                            backgroundColor: isMine ? 'rgba(240, 198, 108, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                            border: isMine ? '1px solid rgba(255, 216, 110, 0.65)' : '1px solid transparent',
                          }}
                        >
                          <span className="w-6 font-bold text-[#f1cc78] shrink-0">#{row.rank}</span>
                          <span className="w-6 h-6 rounded-md overflow-hidden shrink-0">
                            <CharacterPortrait characterId={row.characterId} />
                          </span>
                          <span className="flex-1 min-w-0 truncate text-[#f7f0e2]">
                            <span className="font-semibold">{row.name}</span>
                            <span className="text-[#a8b8d0] ml-1.5">({rowChar.name})</span>
                          </span>
                          <span className="font-bold text-[#ffe699] shrink-0">{formatClock(row.timeSeconds)}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  data-testid="new-game-select-char-btn"
                  onClick={() => {
                    setShowDinnerCutscene(false);
                    setCutsceneDone(false);
                    setCutsceneFailed(false);
                    engineRef.current?.returnToTitle();
                  }}
                  className="w-full py-2.5 rounded-lg font-semibold cursor-pointer hover:brightness-110"
                  style={{ backgroundColor: '#b53235', color: '#fff8ea', border: '1.5px solid #f0c66c' }}
                >
                  Hrát znovu s výběrem postavy
                </button>
              </div>
            </div>
          </div>
          </ErrorBoundary>
        );
      })()}
    </div>
  );
}
