/**
 * Dhrupad Student Sadhana Curriculum Core:
 * - 11 x 16-Beat Narayan / Hari Chhand permutations
 * - Full descending Morning Kharaj Mandra Saptak ladder down to Lower Sa (Mandra Shadja)
 * - Gamak Pa–Sa oscillation speed model (0.2 BPM ultra-long breath holds up to 40 BPM)
 */

import { type SwaraId } from './shruti.ts';

export type ChhandWord = 'Narayan' | 'Hari';

export interface ChhandWordBlock {
  word: ChhandWord;
  startMatra: number;
  beats: 4 | 2;
  syllables: string[];
}

export interface ChhandLineDefinition {
  number: number;
  text: string;
  words: ChhandWord[];
  blocks: ChhandWordBlock[];
  syllables16: Array<{ syllable: string; isWordHead: boolean; word: ChhandWord }>;
  groupingFormula: string;
}

const RAW_CHHAND_LINES: string[] = [
  'Narayan Narayan Narayan Narayan',
  'Hari Hari Narayan Narayan Narayan',
  'Hari Narayan Hari Narayan Narayan',
  'Narayan Hari Hari Narayan Narayan',
  'Narayan Hari Narayan Hari Narayan',
  'Narayan Narayan Hari Hari Narayan',
  'Narayan Narayan Hari Narayan Hari',
  'Narayan Narayan Narayan Hari Hari',
  'Hari Narayan Narayan Hari Narayan',
  'Narayan Hari Narayan Narayan Hari',
  'Hari Narayan Narayan Narayan Hari',
];

function buildChhandDefinition(lineText: string, index: number): ChhandLineDefinition {
  const words = lineText.trim().split(/\s+/) as ChhandWord[];
  const blocks: ChhandWordBlock[] = [];
  const syllables16: Array<{ syllable: string; isWordHead: boolean; word: ChhandWord }> = [];
  let cursor = 0;

  for (const w of words) {
    const syls = w === 'Narayan' ? ['Na', 'ra', 'ya', 'na'] : ['Ha', 'ri'];
    const beats: 4 | 2 = w === 'Narayan' ? 4 : 2;
    blocks.push({ word: w, startMatra: cursor, beats, syllables: syls });
    syls.forEach((s, idx) => {
      syllables16.push({ syllable: s, isWordHead: idx === 0, word: w });
    });
    cursor += beats;
  }

  return {
    number: index + 1,
    text: lineText,
    words,
    blocks,
    syllables16,
    groupingFormula: blocks.map((b) => b.beats).join('+'),
  };
}

export const CHHAND_11_LINES: ChhandLineDefinition[] = RAW_CHHAND_LINES.map(buildChhandDefinition);

export interface KharajNoteStep {
  id: string;
  label: string;
  swaraId: SwaraId;
  octaveOffset: -1 | 0;
  guidance: string;
}

export const KHARAJ_MANDRA_LADDER: KharajNoteStep[] = [
  {
    id: 'madhya_sa',
    label: 'Sa (Madhya)',
    swaraId: 'Sa',
    octaveOffset: 0,
    guidance: 'Center breath at the navel; match open Aakar or Om seamlessly with Madhya Sa.',
  },
  {
    id: 'mandra_ni',
    label: 'Nị (Mandra)',
    swaraId: 'N1',
    octaveOffset: -1,
    guidance: 'Descend a pure semitone below Sa without pressing the larynx; let resonance drop into the chest.',
  },
  {
    id: 'mandra_ni_komal',
    label: 'ṇ₁ (Komal Nị)',
    swaraId: 'n1',
    octaveOffset: -1,
    guidance: 'Pure 16/9 Mandra Komal Nishad for Charukeshi, Adana, Malkauns, and Bairagi.',
  },
  {
    id: 'mandra_dha',
    label: 'Dhạ (Mandra)',
    swaraId: 'D2',
    octaveOffset: -1,
    guidance: 'Hold steady chest resonance on Mandra Dhaivat (essential for Bhupali Mandra Aalap).',
  },
  {
    id: 'mandra_dha_komal',
    label: 'ḍ₁ (Komal Dhạ)',
    swaraId: 'd1',
    octaveOffset: -1,
    guidance: 'Deep 128/81 Mandra Komal Dhaivat for Bhairav, Charukeshi, Adana, and Malkauns.',
  },
  {
    id: 'mandra_pa',
    label: 'Pạ (Mandra)',
    swaraId: 'Pa',
    octaveOffset: -1,
    guidance: 'Anchor deeply on Mandra Pancham; listen for upper harmonics locking with your Kharaj string.',
  },
  {
    id: 'mandra_ma',
    label: 'Mạ (Mandra)',
    swaraId: 'M1',
    octaveOffset: -1,
    guidance: 'Relax the larynx completely into Mandra Madhyam; keep breath warm and unforced.',
  },
  {
    id: 'mandra_ga',
    label: 'Gạ (Mandra)',
    swaraId: 'G1',
    octaveOffset: -1,
    guidance: 'Deep chest resonance on Mandra Gandhar (Mandra pillar for Bhupali, Charukeshi & Hamsadhwani).',
  },
  {
    id: 'mandra_ga_komal',
    label: 'g̣₁ (Komal Gạ)',
    swaraId: 'g1',
    octaveOffset: -1,
    guidance: 'Mandra Komal Gandhar for Adana and Malkauns lower-octave stillness.',
  },
  {
    id: 'mandra_re',
    label: 'Rẹ (Mandra)',
    swaraId: 'R2',
    octaveOffset: -1,
    guidance: 'Approach Lower Sa calmly through Mandra Rishabh without pressing throat volume.',
  },
  {
    id: 'mandra_re_komal',
    label: 'ṛ₁ (Komal Rẹ)',
    swaraId: 'r1',
    octaveOffset: -1,
    guidance: 'Morning Bhairav & Bairagi Ati-Komal Rishabh settling effortlessly toward Lower Sa.',
  },
  {
    id: 'mandra_sa',
    label: 'Sạ (Lower Sa)',
    swaraId: 'Sa',
    octaveOffset: -1,
    guidance: 'Full lower-octave Kharaj Shadja (Lower Sa): effortless cavernous breath merging with the Kharaj string.',
  },
];

export const GAMAK_MIN_BPM = 0.2;
export const GAMAK_MAX_BPM = 40;
export const GAMAK_DEFAULT_BPM = 6;

export function clampGamakBpm(bpm: number): number {
  const clamped = Math.min(GAMAK_MAX_BPM, Math.max(GAMAK_MIN_BPM, Number.isFinite(bpm) ? bpm : GAMAK_DEFAULT_BPM));
  return Math.round(clamped * 10) / 10;
}

export function computeGamakHalfCycleMs(bpm: number): number {
  const safeBpm = clampGamakBpm(bpm);
  return (60 / safeBpm) * 500;
}
