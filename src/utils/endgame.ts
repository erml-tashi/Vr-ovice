import type { GamePhase } from '../game/types';

export type EndgameView = 'none' | 'cutscene' | 'results';

/**
 * Guarantees that whenever phase === 'gameover', the UI always renders either
 * the dinner cutscene or the HTML/CSS results overlay — never an empty screen.
 */
export function resolveEndgameView(params: {
  phase: GamePhase;
  showDinnerCutscene: boolean;
  cutsceneFailed: boolean;
}): EndgameView {
  if (params.phase !== 'gameover') return 'none';
  if (params.showDinnerCutscene && !params.cutsceneFailed) return 'cutscene';
  return 'results';
}

/**
 * Decides whether DinnerCutscene should attempt creating a secondary WebGL
 * context or immediately render the lightweight animated HTML/CSS dinner scene.
 */
export function shouldUseCutsceneWebGL(params: {
  isMobile: boolean;
  lowMemoryMode: boolean;
}): boolean {
  return !params.isMobile && !params.lowMemoryMode;
}
