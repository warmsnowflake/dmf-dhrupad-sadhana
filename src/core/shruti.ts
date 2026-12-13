/**
 * 22-Shruti Just Intonation & Raga Musicology Core
 * Rooted in the Dhrupad tradition of Padma Shri Gundecha Brothers (Dhrupad Sansthan, Bhopal),
 * Gurus of Shri Mukund Dev Sahoo (Dhrupad Music Foundation, Bhubaneswar).
 */

export type Temperament = 'JI' | 'TET';

export type SwaraId =
  | 'Sa'
  | 'r1' | 'r2'
  | 'R1' | 'R2'
  | 'g1' | 'g2'
  | 'G1' | 'G2'
  | 'M1' | 'M2' | 'M3'
  | 'Pa'
  | 'd1' | 'd2'
  | 'D1' | 'D2'
  | 'n1' | 'n2'
  | 'N1' | 'N2';

export interface ShrutiDefinition {
  id: SwaraId;
  shortLabel: string;
  name: string;
  num: number;
  den: number;
  tetCents: number;
}

export const SHRUTI_MAP: Record<SwaraId, ShrutiDefinition> = {
  Sa: { id: 'Sa', shortLabel: 'Sa', name: 'Shadja', num: 1, den: 1, tetCents: 0 },
  r1: { id: 'r1', shortLabel: 'r₁', name: 'Ati Komal Rishabh', num: 256, den: 243, tetCents: 100 },
  r2: { id: 'r2', shortLabel: 'r₂', name: 'Komal Rishabh', num: 16, den: 15, tetCents: 100 },
  R1: { id: 'R1', shortLabel: 'R₁', name: 'Trisruti Rishabh', num: 10, den: 9, tetCents: 200 },
  R2: { id: 'R2', shortLabel: 'R₂', name: 'Chatushruti Rishabh', num: 9, den: 8, tetCents: 200 },
  g1: { id: 'g1', shortLabel: 'g₁', name: 'Ati Komal Gandhar', num: 32, den: 27, tetCents: 300 },
  g2: { id: 'g2', shortLabel: 'g₂', name: 'Komal Gandhar', num: 6, den: 5, tetCents: 300 },
  G1: { id: 'G1', shortLabel: 'G₁', name: 'Shuddha Gandhar', num: 5, den: 4, tetCents: 400 },
  G2: { id: 'G2', shortLabel: 'G₂', name: 'Teevra Gandhar', num: 81, den: 64, tetCents: 400 },
  M1: { id: 'M1', shortLabel: 'M₁', name: 'Shuddha Madhyam', num: 4, den: 3, tetCents: 500 },
  M2: { id: 'M2', shortLabel: 'M⁺₁', name: 'Teevra Madhyam', num: 45, den: 32, tetCents: 600 },
  M3: { id: 'M3', shortLabel: 'M⁺₂', name: 'Ati Teevra Madhyam', num: 64, den: 45, tetCents: 600 },
  Pa: { id: 'Pa', shortLabel: 'Pa', name: 'Pancham', num: 3, den: 2, tetCents: 700 },
  d1: { id: 'd1', shortLabel: 'd₁', name: 'Ati Komal Dhaivat', num: 128, den: 81, tetCents: 800 },
  d2: { id: 'd2', shortLabel: 'd₂', name: 'Komal Dhaivat', num: 8, den: 5, tetCents: 800 },
  D1: { id: 'D1', shortLabel: 'D₁', name: 'Shuddha Dhaivat', num: 5, den: 3, tetCents: 900 },
  D2: { id: 'D2', shortLabel: 'D₂', name: 'Chatushruti Dhaivat', num: 27, den: 16, tetCents: 900 },
  n1: { id: 'n1', shortLabel: 'n₁', name: 'Komal Nishad (16/9)', num: 16, den: 9, tetCents: 1000 },
  n2: { id: 'n2', shortLabel: 'n₂', name: 'Komal Nishad (9/5)', num: 9, den: 5, tetCents: 1000 },
  N1: { id: 'N1', shortLabel: 'N₁', name: 'Shuddha Nishad', num: 15, den: 8, tetCents: 1100 },
  N2: { id: 'N2', shortLabel: 'N₂', name: 'Teevra Nishad', num: 243, den: 128, tetCents: 1100 },
};

export type TanpuraFirstString = 'Pa' | 'Ma' | 'Ni' | 'ni' | 'Dha' | 'Sa';

export interface RagaPreset {
  id: string;
  name: string;
  featured: boolean;
  prahar: string;
  tanpuraString1: TanpuraFirstString;
  swaras: SwaraId[];
  pedagogyNote: string;
}

/**
 * Curriculum Ragas led by Bhupali, Charukeshi, Adana, and Hamsadhwani,
 * taught in the Dhrupad parampara of Padma Shri Gundecha Brothers.
 */
export const DHRUPAD_RAGAS: RagaPreset[] = [
  {
    id: 'bhupali',
    name: 'Raga Bhupali',
    featured: true,
    prahar: 'Evening (1st Night Prahar)',
    tanpuraString1: 'Pa',
    swaras: ['Sa', 'R2', 'G1', 'Pa', 'D2'],
    pedagogyNote:
      'Foundational Audav raga in the Gundecha Brothers Dhrupad curriculum (e.g. "Tu Hi Surya Tu Hi Chandra" in Chautaal/Sooltaal). Establish pure 5/4 Gandhar and 27/16 Dhaivat via smooth meend.',
  },
  {
    id: 'charukeshi',
    name: 'Raga Charukeshi',
    featured: true,
    prahar: 'Late Evening / Concert Raga',
    tanpuraString1: 'Pa',
    swaras: ['Sa', 'R2', 'G1', 'M1', 'Pa', 'd1', 'n1'],
    pedagogyNote:
      'Sampoorna raga pairing luminous Shuddha Poorvang (Sa Re Ga Ma) with contemplative Komal Uttarang (Pa dha ni), celebrated in the Gundecha Brothers repertoire (such as "Jhini Jhini Bini Chadariya").',
  },
  {
    id: 'adana',
    name: 'Raga Adana',
    featured: true,
    prahar: 'Late Night (3rd Night Prahar)',
    tanpuraString1: 'Pa',
    swaras: ['Sa', 'R2', 'g1', 'M1', 'Pa', 'd1', 'n1', 'N1'],
    pedagogyNote:
      'Spirited Kanada-ang Dhrupad raga famous in the Gundecha Brothers tradition (e.g. "Shiva Shiva Shiva Shambhu" in Sooltaal), emphasizing Taar Shadja brilliance, gamak, and vakra g₁–M₁–R₂–Sa.',
  },
  {
    id: 'hamsadhwani',
    name: 'Raga Hamsadhwani',
    featured: true,
    prahar: 'Evening (Auspicious Opening)',
    tanpuraString1: 'Pa',
    swaras: ['Sa', 'R2', 'G1', 'Pa', 'N1'],
    pedagogyNote:
      'Radiant Audav raga (Ma & Dha omitted) taught in the Gundecha Brothers Dhrupad lineage (e.g. "Mahadeva Shiva Shambhu"), focusing on pure 5/4 Gandhar and crisp 15/8 Shuddha Nishad.',
  },
  {
    id: 'bhairav',
    name: 'Raga Bhairav',
    featured: false,
    prahar: 'Dawn Sandhiprakash',
    tanpuraString1: 'Pa',
    swaras: ['Sa', 'r1', 'G1', 'M1', 'Pa', 'd1', 'N1'],
    pedagogyNote:
      'Morning Kharaj and Aalap discipline as taught by Padma Shri Gundecha Brothers, using deep Ati-Komal Rishabh (256/243) and Ati-Komal Dhaivat (128/81).',
  },
  {
    id: 'yaman',
    name: 'Raga Yaman',
    featured: false,
    prahar: 'Evening',
    tanpuraString1: 'Ni',
    swaras: ['Sa', 'R2', 'G1', 'M2', 'Pa', 'D2', 'N1'],
    pedagogyNote:
      'Evening Kalyan-thaat pillar in the Gundecha Brothers gurukul curriculum; pure 5/4 Gandhar and 45/32 Teevra Madhyam.',
  },
  {
    id: 'malkauns',
    name: 'Raga Malkauns',
    featured: false,
    prahar: 'Midnight',
    tanpuraString1: 'Ma',
    swaras: ['Sa', 'g1', 'M1', 'd1', 'n1'],
    pedagogyNote:
      'Classic Pa-varjit Dhrupad Audav raga in the Gundecha Brothers lineage; Tanpura String 1 tunes to pure Shuddha Madhyam (4/3).',
  },
  {
    id: 'bairagi',
    name: 'Raga Bairagi',
    featured: false,
    prahar: 'Early Morning',
    tanpuraString1: 'Pa',
    swaras: ['Sa', 'r2', 'M1', 'Pa', 'n1'],
    pedagogyNote:
      'Meditative morning pentatonic raga in the Gundecha Brothers tradition using pure 16/15 Komal Re and 16/9 Komal Ni.',
  },
];

export interface SaPreset {
  label: string;
  note: string;
  hz: number;
  register: 'Male' | 'Female' | 'Instrumental';
}

export const SA_PRESETS: SaPreset[] = [
  { label: 'G2 (Low Male Kharaj)', note: 'G2', hz: 98.00, register: 'Male' },
  { label: 'G#2 (Low Male Kali 4)', note: 'G#2', hz: 103.83, register: 'Male' },
  { label: 'A2 (Male Bass • Safed 6)', note: 'A2', hz: 110.00, register: 'Male' },
  { label: 'A#2 (Male Bass • Kali 5)', note: 'A#2', hz: 116.54, register: 'Male' },
  { label: 'B2 (Male Low • Safed 7)', note: 'B2', hz: 123.47, register: 'Male' },
  { label: 'C3 (Safed 1 • Male)', note: 'C3', hz: 130.81, register: 'Male' },
  { label: 'C#3 (Kali 1 • Male Standard)', note: 'C#3', hz: 138.59, register: 'Male' },
  { label: 'D3 (Safed 2 • Male Dhrupad)', note: 'D3', hz: 146.83, register: 'Male' },
  { label: 'D#3 (Kali 2 • Male)', note: 'D#3', hz: 155.56, register: 'Male' },
  { label: 'E3 (Safed 3 • Male / Inst)', note: 'E3', hz: 164.81, register: 'Instrumental' },
  { label: 'F3 (Safed 4 • High Male / Low Female)', note: 'F3', hz: 174.61, register: 'Instrumental' },
  { label: 'F#3 (Kali 3 • Low Female)', note: 'F#3', hz: 185.00, register: 'Female' },
  { label: 'G3 (Safed 5 • Female)', note: 'G3', hz: 196.00, register: 'Female' },
  { label: 'G#3 (Kali 4 • Female Standard)', note: 'G#3', hz: 207.65, register: 'Female' },
  { label: 'A3 (Safed 6 • Female Dhrupad)', note: 'A3', hz: 220.00, register: 'Female' },
  { label: 'A#3 (Kali 5 • Female)', note: 'A#3', hz: 233.08, register: 'Female' },
  { label: 'B3 (Safed 7 • Female)', note: 'B3', hz: 246.94, register: 'Female' },
  { label: 'C4 (Safed 1 • High Female)', note: 'C4', hz: 261.63, register: 'Female' },
];

export function computeEffectiveSaHz(baseSaHz: number, fineCents: number): number {
  return baseSaHz * Math.pow(2, fineCents / 1200);
}

export function getSwaraCents(swaraId: SwaraId, temperament: Temperament = 'JI'): number {
  const def = SHRUTI_MAP[swaraId];
  if (temperament === 'TET') return def.tetCents;
  return 1200 * Math.log2(def.num / def.den);
}

export function getSwaraFrequency(
  swaraId: SwaraId,
  effectiveSaHz: number,
  octaveOffset = 0,
  temperament: Temperament = 'JI'
): number {
  const cents = getSwaraCents(swaraId, temperament);
  return effectiveSaHz * Math.pow(2, cents / 1200 + octaveOffset);
}

export interface ShrutiMatchResult {
  swara: ShrutiDefinition;
  octave: -1 | 0 | 1;
  targetHz: number;
  centsFromSa: number;
  centError: number;
  inShruti: boolean;
}

export function resolveNearestRagaShruti(
  vocalHz: number,
  effectiveSaHz: number,
  allowedSwaras: SwaraId[],
  temperament: Temperament = 'JI',
  toleranceCents = 9
): ShrutiMatchResult {
  const centsFromSa = 1200 * Math.log2(vocalHz / effectiveSaHz);
  let bestSwara: SwaraId = 'Sa';
  let bestOct: -1 | 0 | 1 = 0;
  let bestError = Number.POSITIVE_INFINITY;

  const octaves: Array<-1 | 0 | 1> = [-1, 0, 1];
  for (const oct of octaves) {
    for (const sw of allowedSwaras) {
      const targetCents = getSwaraCents(sw, temperament) + oct * 1200;
      const err = centsFromSa - targetCents;
      if (Math.abs(err) < Math.abs(bestError)) {
        bestError = err;
        bestSwara = sw;
        bestOct = oct;
      }
    }
  }

  return {
    swara: SHRUTI_MAP[bestSwara],
    octave: bestOct,
    targetHz: getSwaraFrequency(bestSwara, effectiveSaHz, bestOct, temperament),
    centsFromSa,
    centError: bestError,
    inShruti: Math.abs(bestError) <= toleranceCents,
  };
}
