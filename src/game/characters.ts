export type CharacterId = 'jirka' | 'henrieta' | 'audrey' | 'kuba' | 'bara' | 'tashi' | 'kristi';

export type CharacterGender = 'male' | 'female';

export interface CharacterSpec {
  id: CharacterId;
  name: string;
  gender: CharacterGender;
  skin: number;
  skinCss: string;
  cheekCss: string;
  hairColor: number;
  hairColorCss: string;
  hairHighlightCss: string;
  hairStyle:
    | 'jirka-receding'
    | 'henrieta-blonde-bob'
    | 'audrey-dark-layered'
    | 'kuba-tousled-dark'
    | 'bara-auburn-long'
    | 'tashi-short-dark'
    | 'kristi-long-chestnut';
  glasses: 'none' | 'rect-dark' | 'round-wire' | 'cateye-clear';
  mustache: boolean;
  beard: boolean;
  stubble: boolean;
  smileStyle: 'wide-teeth' | 'warm-soft' | 'calm' | 'bright-teeth';
  coatColor: number;
  coatColorCss: string;
  scarfColor: number;
  scarfColorCss: string;
}

/**
 * Exact 7 playable characters in the required order:
 * 1 Jirka (M), 2 Henrieta (F), 3 Audrey (F), 4 Kuba (M), 5 Bára (F), 6 Tashi (M), 7 Kristí (F).
 * All characters share identical height and body scale.
 */
export const PLAYABLE_CHARACTERS: ReadonlyArray<CharacterSpec> = [
  {
    id: 'jirka',
    name: 'Jirka',
    gender: 'male',
    skin: 0xf1cab0,
    skinCss: '#f1cab0',
    cheekCss: '#e49d90',
    hairColor: 0x6f5542,
    hairColorCss: '#6f5542',
    hairHighlightCss: '#8c6d56',
    hairStyle: 'jirka-receding',
    glasses: 'rect-dark',
    mustache: false,
    beard: false,
    stubble: false,
    smileStyle: 'wide-teeth',
    coatColor: 0xa42a2e,
    coatColorCss: '#a42a2e',
    scarfColor: 0x1e5642,
    scarfColorCss: '#1e5642',
  },
  {
    id: 'henrieta',
    name: 'Henrieta',
    gender: 'female',
    skin: 0xf2ccb2,
    skinCss: '#f2ccb2',
    cheekCss: '#e49b91',
    hairColor: 0xe6d3a3,
    hairColorCss: '#e6d3a3',
    hairHighlightCss: '#f5e8c2',
    hairStyle: 'henrieta-blonde-bob',
    glasses: 'none',
    mustache: false,
    beard: false,
    stubble: false,
    smileStyle: 'warm-soft',
    coatColor: 0x8f2839,
    coatColorCss: '#8f2839',
    scarfColor: 0xd9b25f,
    scarfColorCss: '#d9b25f',
  },
  {
    id: 'audrey',
    name: 'Audrey',
    gender: 'female',
    skin: 0xf4cfb7,
    skinCss: '#f4cfb7',
    cheekCss: '#e59d94',
    hairColor: 0x3b2a22,
    hairColorCss: '#3b2a22',
    hairHighlightCss: '#563f33',
    hairStyle: 'audrey-dark-layered',
    glasses: 'none',
    mustache: false,
    beard: false,
    stubble: false,
    smileStyle: 'warm-soft',
    coatColor: 0x245640,
    coatColorCss: '#245640',
    scarfColor: 0xb6363a,
    scarfColorCss: '#b6363a',
  },
  {
    id: 'kuba',
    name: 'Kuba',
    gender: 'male',
    skin: 0xf0c7ab,
    skinCss: '#f0c7ab',
    cheekCss: '#e09589',
    hairColor: 0x3b2c25,
    hairColorCss: '#3b2c25',
    hairHighlightCss: '#574339',
    hairStyle: 'kuba-tousled-dark',
    glasses: 'round-wire',
    mustache: true,
    beard: false,
    stubble: true,
    smileStyle: 'wide-teeth',
    coatColor: 0x8d2b2e,
    coatColorCss: '#8d2b2e',
    scarfColor: 0xcf9b38,
    scarfColorCss: '#cf9b38',
  },
  {
    id: 'bara',
    name: 'Bára',
    gender: 'female',
    skin: 0xf5d2ba,
    skinCss: '#f5d2ba',
    cheekCss: '#e6988f',
    hairColor: 0x7c3620,
    hairColorCss: '#7c3620',
    hairHighlightCss: '#a64d2d',
    hairStyle: 'bara-auburn-long',
    glasses: 'cateye-clear',
    mustache: false,
    beard: false,
    stubble: false,
    smileStyle: 'warm-soft',
    coatColor: 0x9e2932,
    coatColorCss: '#9e2932',
    scarfColor: 0xe6d6b8,
    scarfColorCss: '#e6d6b8',
  },
  {
    id: 'tashi',
    name: 'Tashi',
    gender: 'male',
    skin: 0xecc3a7,
    skinCss: '#ecc3a7',
    cheekCss: '#db9386',
    hairColor: 0x26211e,
    hairColorCss: '#26211e',
    hairHighlightCss: '#3e3631',
    hairStyle: 'tashi-short-dark',
    glasses: 'none',
    mustache: true,
    beard: true,
    stubble: false,
    smileStyle: 'calm',
    coatColor: 0x96272b,
    coatColorCss: '#96272b',
    scarfColor: 0x275d45,
    scarfColorCss: '#275d45',
  },
  {
    id: 'kristi',
    name: 'Kristí',
    gender: 'female',
    skin: 0xf6d4c2,
    skinCss: '#f6d4c2',
    cheekCss: '#e79a96',
    hairColor: 0x493326,
    hairColorCss: '#493326',
    hairHighlightCss: '#835a3c',
    hairStyle: 'kristi-long-chestnut',
    glasses: 'none',
    mustache: false,
    beard: false,
    stubble: false,
    smileStyle: 'warm-soft',
    coatColor: 0x1f5946,
    coatColorCss: '#1f5946',
    scarfColor: 0xc2353b,
    scarfColorCss: '#c2353b',
  },
];

export const CHARACTER_IDS: ReadonlyArray<CharacterId> = PLAYABLE_CHARACTERS.map((c) => c.id);

export const DEFAULT_CHARACTER_ID: CharacterId = 'jirka';

export function getCharacterById(id: CharacterId | string | undefined): CharacterSpec {
  return PLAYABLE_CHARACTERS.find((c) => c.id === id) ?? PLAYABLE_CHARACTERS[0];
}
