import React from 'react';
import { getCharacterById, type CharacterId } from '../game/characters';

interface CharacterPortraitProps {
  characterId: CharacterId;
  className?: string;
}

/**
 * Stylized game-art portrait matching the warm twilight 3D aesthetic of Vánoční Sámovka.
 * Each face faithfully reflects the distinct hairstyle, bangs, glasses, mustache, beard,
 * and smile of the 7 reference photographs, dressed in festive Christmas coat, scarf & Santa hat.
 */
export const CharacterPortrait: React.FC<CharacterPortraitProps> = ({ characterId, className = 'w-full h-full' }) => {
  const c = getCharacterById(characterId);
  const gid = `char-${c.id}`;

  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={c.name}>
      <defs>
        <linearGradient id={`${gid}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1c2c4a" />
          <stop offset="100%" stopColor="#2e4166" />
        </linearGradient>
        <radialGradient id={`${gid}-skin`} cx="45%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#fae0cc" />
          <stop offset="68%" stopColor={c.skinCss} />
          <stop offset="100%" stopColor="#d9aa8e" />
        </radialGradient>
        <linearGradient id={`${gid}-hat`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d43d41" />
          <stop offset="100%" stopColor="#942024" />
        </linearGradient>
      </defs>

      {/* Cozy twilight frame background + tiny falling snow specks */}
      <rect width="120" height="120" rx="14" fill={`url(#${gid}-bg)`} />
      <circle cx="20" cy="24" r="2.2" fill="#f3f6ff" opacity="0.45" />
      <circle cx="100" cy="18" r="1.8" fill="#ffe29a" opacity="0.55" />
      <circle cx="96" cy="48" r="1.5" fill="#f3f6ff" opacity="0.35" />
      <circle cx="18" cy="60" r="1.4" fill="#ffe29a" opacity="0.35" />

      {/* Back hair volumes (behind face/shoulders for recognizable silhouettes) */}
      {c.hairStyle === 'henrieta-blonde-bob' && (
        <path
          d="M27 52 C22 72, 22 92, 32 100 L88 100 C98 92, 98 72, 93 52 Z"
          fill={c.hairColorCss}
        />
      )}
      {c.hairStyle === 'audrey-dark-layered' && (
        <path
          d="M25 50 C20 74, 21 96, 30 104 L90 104 C99 96, 100 74, 95 50 Z"
          fill={c.hairColorCss}
        />
      )}
      {c.hairStyle === 'bara-auburn-long' && (
        <path
          d="M23 48 C18 76, 18 104, 28 118 L92 118 C102 104, 102 76, 97 48 Z"
          fill={c.hairColorCss}
        />
      )}
      {c.hairStyle === 'kristi-long-chestnut' && (
        <path
          d="M21 46 C15 74, 15 102, 22 120 L98 120 C105 102, 105 74, 99 46 Z"
          fill={c.hairColorCss}
        />
      )}

      {/* Festive Christmas coat shoulders + white fur trim + scarf */}
      <path d="M16 120 C18 96, 36 86, 60 86 C84 86, 102 96, 104 120 Z" fill={c.coatColorCss} />
      <path d="M36 90 Q60 102 84 90" fill="none" stroke="#f2eadc" strokeWidth="5" strokeLinecap="round" />
      <rect x="40" y="84" width="40" height="14" rx="7" fill={c.scarfColorCss} />
      <rect x="45" y="96" width="11" height="18" rx="4" fill={c.scarfColorCss} />

      {/* Neck */}
      <rect x="51" y="75" width="18" height="14" rx="6" fill="#dfb193" />

      {/* Ears */}
      <ellipse cx="32" cy="59" rx="5.5" ry="7.5" fill={c.skinCss} />
      <ellipse cx="88" cy="59" rx="5.5" ry="7.5" fill={c.skinCss} />

      {/* Face base */}
      <ellipse cx="60" cy="57" rx="28" ry="31" fill={`url(#${gid}-skin)`} />

      {/* Subtle rosy cheeks */}
      <ellipse cx="42" cy="64" rx="6.5" ry="4" fill={c.cheekCss} opacity={c.id === 'kristi' ? 0.56 : 0.36} />
      <ellipse cx="78" cy="64" rx="6.5" ry="4" fill={c.cheekCss} opacity={c.id === 'kristi' ? 0.56 : 0.36} />

      {/* Light stubble for Kuba */}
      {c.stubble && (
        <path
          d="M35 66 C36 82, 47 89, 60 89 C73 89, 84 82, 85 66 C79 75, 70 78, 60 78 C50 78, 41 75, 35 66 Z"
          fill="#4a3d35"
          opacity="0.2"
        />
      )}

      {/* Full beard for Tashi */}
      {c.beard && (
        <path
          d="M33 60 C31 80, 44 92, 60 92 C76 92, 89 80, 87 60 C83 68, 79 73, 73 75 C69 69, 65 68, 60 68 C55 68, 51 69, 47 75 C41 73, 37 68, 33 60 Z"
          fill={c.hairColorCss}
        />
      )}

      {/* Front hair framing & signature bangs matching the real photos */}
      {c.hairStyle === 'jirka-receding' && (
        <g>
          {/* Short sandy-brown side temples & slight swept center peak */}
          <path d="M32 54 C30 39, 36 30, 44 30 L42 48 Z" fill={c.hairColorCss} />
          <path d="M88 54 C90 39, 84 30, 76 30 L78 48 Z" fill={c.hairColorCss} />
          <path d="M40 31 Q60 27 80 31 Q74 37 60 35 Q46 37 40 31 Z" fill={c.hairHighlightCss} opacity="0.72" />
        </g>
      )}
      {c.hairStyle === 'henrieta-blonde-bob' && (
        <g>
          <path d="M29 52 C27 32, 42 26, 58 28 C52 38, 43 44, 34 62 C31 60, 29 56, 29 52 Z" fill={c.hairColorCss} />
          <path d="M91 52 C93 32, 78 26, 58 28 C67 36, 77 44, 86 64 C89 60, 91 56, 91 52 Z" fill={c.hairHighlightCss} />
          <path d="M34 40 Q48 33 58 34 Q46 43 34 56 Z" fill={c.hairHighlightCss} opacity="0.85" />
          <path d="M62 34 Q78 36 86 56 Q78 45 62 34 Z" fill={c.hairColorCss} />
          {/* Wavy lower side locks framing jaw */}
          <path d="M27 56 C25 74, 29 88, 37 94 C35 80, 35 66, 36 58 Z" fill={c.hairHighlightCss} />
          <path d="M93 56 C95 74, 91 88, 83 94 C85 80, 85 66, 84 58 Z" fill={c.hairColorCss} />
        </g>
      )}
      {c.hairStyle === 'audrey-dark-layered' && (
        <g>
          {/* Layered dark chocolate hair + wispy parted curtain bangs */}
          <path d="M28 56 C26 30, 44 25, 60 28 C52 40, 42 46, 32 76 C28 70, 27 62, 28 56 Z" fill={c.hairColorCss} />
          <path d="M92 56 C94 30, 76 25, 60 28 C68 40, 78 46, 88 76 C92 70, 93 62, 92 56 Z" fill={c.hairColorCss} />
          <path d="M40 33 Q52 38 56 49 Q47 46 39 42 Z" fill={c.hairHighlightCss} />
          <path d="M80 33 Q68 38 64 49 Q73 46 81 42 Z" fill={c.hairHighlightCss} />
        </g>
      )}
      {c.hairStyle === 'kuba-tousled-dark' && (
        <g>
          {/* Thick tousled dark-brown curls across forehead */}
          <path
            d="M30 50 C28 32, 38 24, 52 26 C57 22, 69 22, 76 27 C86 27, 92 36, 90 50 C84 44, 78 41, 72 42 C67 37, 60 44, 54 41 C47 38, 41 44, 34 49 Z"
            fill={c.hairColorCss}
          />
          <path d="M42 36 Q52 29 63 36 Q54 40 42 36 Z" fill={c.hairHighlightCss} opacity="0.7" />
        </g>
      )}
      {c.hairStyle === 'bara-auburn-long' && (
        <g>
          {/* Rich copper-auburn waves + soft parted bangs */}
          <path d="M26 52 C24 30, 42 25, 60 27 C52 40, 40 48, 30 98 C24 84, 24 66, 26 52 Z" fill={c.hairColorCss} />
          <path d="M94 52 C96 30, 78 25, 60 27 C68 40, 80 48, 90 98 C96 84, 96 66, 94 52 Z" fill={c.hairColorCss} />
          <path d="M36 33 Q52 37 56 48 Q45 47 34 46 Z" fill={c.hairHighlightCss} />
          <path d="M84 33 Q68 37 64 48 Q75 47 86 46 Z" fill={c.hairHighlightCss} />
        </g>
      )}
      {c.hairStyle === 'tashi-short-dark' && (
        <g>
          {/* Short dark styled-up crown & neat sides */}
          <path d="M32 52 C30 34, 42 26, 60 26 C78 26, 90 34, 88 52 L83 45 C75 37, 45 37, 37 45 Z" fill={c.hairColorCss} />
          <path d="M48 31 Q60 27 72 32 Q62 35 48 31 Z" fill={c.hairHighlightCss} opacity="0.65" />
        </g>
      )}
      {c.hairStyle === 'kristi-long-chestnut' && (
        <g>
          {/* Long flowing chestnut-brown hair parted slightly off-center, softly pinned near temples & draping over both shoulders */}
          <path d="M25 50 C23 30, 41 24, 58 26 C49 36, 39 46, 36 74 L34 118 L18 118 C16 92, 19 68, 25 50 Z" fill={c.hairColorCss} />
          <path d="M95 50 C97 30, 79 24, 58 26 C69 36, 80 46, 83 74 L86 118 L102 118 C104 92, 101 68, 95 50 Z" fill={c.hairColorCss} />
          {/* Warm sunlit chestnut strands flowing down in front of shoulders */}
          <path d="M35 66 C32 82, 31 100, 33 118 L43 118 C40 100, 40 82, 41 68 Z" fill={c.hairHighlightCss} opacity="0.62" />
          <path d="M85 66 C88 82, 89 100, 87 118 L75 118 C78 100, 78 82, 79 68 Z" fill={c.hairHighlightCss} opacity="0.72" />
          {/* Subtle side-tucked crown highlights framing forehead */}
          <path d="M55 27 Q43 34 32 49" fill="none" stroke={c.hairHighlightCss} strokeWidth="3.2" strokeLinecap="round" opacity="0.65" />
          <path d="M58 27 Q72 34 88 49" fill="none" stroke={c.hairHighlightCss} strokeWidth="3.2" strokeLinecap="round" opacity="0.65" />
        </g>
      )}

      {/* Eyebrows (softer light-brown for Kristí matching the photo) */}
      <path
        d="M41 49 Q47 46 53 49"
        fill="none"
        stroke={c.id === 'kristi' ? '#8e6c5a' : c.hairColorCss}
        strokeWidth={c.id === 'kristi' ? '1.8' : '2.4'}
        strokeLinecap="round"
        opacity={c.id === 'kristi' ? 0.72 : 1}
      />
      <path
        d="M67 49 Q73 46 79 49"
        fill="none"
        stroke={c.id === 'kristi' ? '#8e6c5a' : c.hairColorCss}
        strokeWidth={c.id === 'kristi' ? '1.8' : '2.4'}
        strokeLinecap="round"
        opacity={c.id === 'kristi' ? 0.72 : 1}
      />

      {/* Eyes */}
      <circle cx="48" cy="56" r="3.4" fill="#1e2028" />
      <circle cx="72" cy="56" r="3.4" fill="#1e2028" />
      <circle cx="49.2" cy="54.8" r="1.1" fill="#ffffff" />
      <circle cx="73.2" cy="54.8" r="1.1" fill="#ffffff" />

      {/* Glasses */}
      {c.glasses === 'rect-dark' && (
        <g stroke="#2a2826" strokeWidth="2.7" fill="rgba(220,238,255,0.14)">
          <rect x="37" y="49.5" width="19" height="13" rx="3" />
          <rect x="64" y="49.5" width="19" height="13" rx="3" />
          <line x1="56" y1="54.5" x2="64" y2="54.5" />
          <line x1="37" y1="53" x2="32" y2="54" />
          <line x1="83" y1="53" x2="88" y2="54" />
        </g>
      )}
      {c.glasses === 'round-wire' && (
        <g stroke="#272a32" strokeWidth="2.2" fill="rgba(205,222,255,0.18)">
          <circle cx="47.5" cy="56" r="10.2" />
          <circle cx="72.5" cy="56" r="10.2" />
          <line x1="57.7" y1="55" x2="62.3" y2="55" />
        </g>
      )}
      {c.glasses === 'cateye-clear' && (
        <g stroke="#dfe4ec" strokeWidth="2.1" fill="rgba(255,255,255,0.18)">
          <path d="M36 51.5 Q47 48.5 56.5 52 L55.5 62.5 Q46.5 65.5 38.5 61 Z" />
          <path d="M84 51.5 Q73 48.5 63.5 52 L64.5 62.5 Q73.5 65.5 81.5 61 Z" />
          <line x1="56.5" y1="54" x2="63.5" y2="54" />
        </g>
      )}

      {/* Button nose */}
      <path d="M59 59 Q56.5 65 60 66 Q63.5 65 61 59" fill="#e1ab8f" opacity="0.85" />

      {/* Mustache */}
      {c.mustache && (
        <path
          d={
            c.beard
              ? 'M47 71 Q54 66.5 60 69 Q66 66.5 73 71 Q67 74.5 60 72.5 Q53 74.5 47 71 Z'
              : 'M46 70.5 Q53 65 60 68 Q67 65 74 70.5 Q67 74 60 72 Q53 74 46 70.5 Z'
          }
          fill={c.hairColorCss}
        />
      )}

      {/* Signature smiles */}
      {(c.smileStyle === 'wide-teeth' || c.smileStyle === 'bright-teeth') && (
        <g>
          <path
            d={c.id === 'kristi' ? 'M47 72 Q60 85 73 72 Z' : 'M49 72.5 Q60 83.5 71 72.5 Z'}
            fill="#8c3b36"
          />
          <path
            d={c.id === 'kristi' ? 'M49.5 73 Q60 76.5 70.5 73 L69.5 76.5 Q60 79 50.5 76.5 Z' : 'M51.5 73.5 Q60 76 68.5 73.5 L67.5 76.5 Q60 78.5 52.5 76.5 Z'}
            fill="#fbf8f2"
          />
        </g>
      )}
      {c.smileStyle === 'warm-soft' && (
        <path
          d={c.id === 'kristi' ? 'M50 74.5 Q60 79.5 70 74' : 'M50 74 Q60 81.5 70 74'}
          fill="none"
          stroke={c.id === 'bara' ? '#b8464b' : c.id === 'kristi' ? '#c86f72' : '#964b42'}
          strokeWidth={c.id === 'kristi' ? '3.1' : '2.8'}
          strokeLinecap="round"
        />
      )}
      {c.smileStyle === 'calm' && (
        <path d="M52 75 Q60 79 68 75" fill="none" stroke="#85453d" strokeWidth="2.4" strokeLinecap="round" />
      )}

      {/* Festive red Santa hat perched neatly above hairline so every face/bangs stay recognizable */}
      <path d="M29 33 Q42 5 69 9 Q85 11 94 28 L89 34 Q60 22 31 34 Z" fill={`url(#${gid}-hat)`} />
      <rect x="27" y="25" width="66" height="12" rx="6" fill="#f5efe4" />
      <circle cx="94" cy="24" r="7.5" fill="#f5efe4" />
    </svg>
  );
};
