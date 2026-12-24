/**
 * Resolves static/optional asset paths relative to the current document so they
 * work reliably with Vite `base: './'`, nested preview URLs, and offline builds.
 */
export function resolveAssetUrl(rawPath: string, baseUrl?: string): string {
  const trimmed = rawPath.trim();
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;

  const base = (
    baseUrl ??
    (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : './')
  ).trim();

  const cleanPath = trimmed.replace(/^(\.\/+|\/+)/, '');
  if (!base || base === './' || base === '.') {
    return `./${cleanPath}`;
  }
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}

/**
 * Safely attempts to load an optional audio file via relative URL and returns
 * null (without throwing) if the browser cannot load or play it.
 */
export async function loadOptionalAudioAsset(rawPath: string): Promise<HTMLAudioElement | null> {
  if (typeof Audio === 'undefined') return null;
  const url = resolveAssetUrl(rawPath);
  if (!url) return null;

  return new Promise((resolve) => {
    try {
      const audio = new Audio();
      audio.preload = 'auto';
      let settled = false;
      const done = (result: HTMLAudioElement | null) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        audio.oncanplaythrough = null;
        audio.onerror = null;
        resolve(result);
      };
      const timer = window.setTimeout(() => done(null), 2500);
      audio.oncanplaythrough = () => done(audio);
      audio.onerror = () => done(null);
      audio.src = url;
      audio.load();
    } catch {
      resolve(null);
    }
  });
}
