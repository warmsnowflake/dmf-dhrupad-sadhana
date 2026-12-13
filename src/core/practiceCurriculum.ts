/**
 * Dhrupad Student Sadhana Curriculum Core:
 * 1. Kharaj (Morning Mandra Saptak practice)
 * 2. Gamak (Long Pa-Sa endurance -> Gamak-style Chhand transition)
 * 3. 11 Unique 16-Beat Narayan/Hari Chhands (synchronized to 16-matra Taals)
 * 4. Bandish Fragment Auto-Swara Extractor (offline NSDF pitch -> Raga Sargam Lipi)
 *
 * Rooted in the Padma Shri Gundecha Brothers Dhrupad Parampara,
 * taught by Guru Shri Mukund Dev Sahoo (Dhrupad Music Foundation).
 */

import {
  type RagaPreset,
  type SwaraId,
  type Temperament,
  resolveNearestRagaShruti,
} from './shruti.ts';
import { estimateVocalPitchNSDF } from './pitchTracker.ts';

export type ChhandWord = 'Narayan' | 'Hari';

export interface ChhandWordBlock {
  word: ChhandWord;
  startMatra: number; // 0-indexed (0..15)
  beats: 4 | 2;
  syllables: string[];
}

export interface ChhandLineDefinition {
  number: number; // 1..11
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
    blocks.push({
      word: w,
      startMatra: cursor,
      beats,
      syllables: syls,
    });
    syls.forEach((s, idx) => {
      syllables16.push({
        syllable: s,
        isWordHead: idx === 0,
        word: w,
      });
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

/**
 * The 11 unique 16-beat Narayan (4-beat) / Hari (2-beat) Chhand permutations.
 */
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
    label: 'ṇ₁ (Mandra Komal)',
    swaraId: 'n1',
    octaveOffset: -1,
    guidance: 'Used in Charukeshi, Adana, Malkauns, and Bairagi Mandra sadhana (16/9 below Sa).',
  },
  {
    id: 'mandra_dha',
    label: 'Dhạ (Mandra)',
    swaraId: 'D2',
    octaveOffset: -1,
    guidance: 'Hold steady chest resonance on Mandra Dhaivat (essential for Bhupali morning/evening expansion).',
  },
  {
    id: 'mandra_pa',
    label: 'Pạ (Mandra)',
    swaraId: 'Pa',
    octaveOffset: -1,
    guidance: 'Anchor deeply on the Pancham fifth in Mandra Saptak; listen for upper harmonics locking with Sa.',
  },
  {
    id: 'mandra_ma',
    label: 'Mạ (Ati-Mandra)',
    swaraId: 'M1',
    octaveOffset: -1,
    guidance: 'Touch only with complete throat relaxation — never force volume at the bottom of your range.',
  },
];

export interface ExtractedSwaraNote {
  swaraId: SwaraId;
  displayToken: string; // e.g. 'Sa', 'Re', 'Ga', 'Pạ', 'Sȧ'
  startSec: number;
  durationSec: number;
  avgHz: number;
}

export interface AutoSwaraTranscription {
  formattedSargam: string;
  notes: ExtractedSwaraNote[];
  estimatedDurationSec: number;
}

const SARGAM_TOKEN: Record<SwaraId, string> = {
  Sa: 'Sa',
  r1: 'ṟe',
  r2: 're',
  R1: 'Re',
  R2: 'Re',
  g1: 'g̱a',
  g2: 'ga',
  G1: 'Ga',
  G2: 'Ga',
  M1: 'Ma',
  M2: 'Ma तीव्र',
  M3: 'Ma तीव्र',
  Pa: 'Pa',
  d1: 'ḏha',
  d2: 'dha',
  D1: 'Dha',
  D2: 'Dha',
  n1: 'ni',
  n2: 'ni',
  N1: 'Ni',
  N2: 'Ni',
};

function formatTokenWithOctave(swaraId: SwaraId, octave: -1 | 0 | 1): string {
  const base = swaraId === 'M2' || swaraId === 'M3' ? 'M⁺' : SARGAM_TOKEN[swaraId];
  if (octave === -1) return `${base}̣`;
  if (octave === 1) return `${base}̇`;
  return base;
}

/**
 * Automatically extracts a Raga-aware Sargam (Swara Lipi) sequence from a mono PCM
 * recording (e.g. a WhatsApp Bandish fragment from Guruji) calibrated to Guruji's Sa.
 */
export function extractBandishSwarasFromPCM(
  pcm: Float32Array,
  sampleRate: number,
  guruSaHz: number,
  raga: RagaPreset,
  temperament: Temperament = 'JI'
): AutoSwaraTranscription {
  const frameSize = Math.min(2048, Math.max(1024, Math.floor(sampleRate * 0.045)));
  const hopSize = Math.max(512, Math.floor(sampleRate * 0.03)); // ~30ms hop
  const minNoteDurationSec = 0.11; // filter transient consonant/meend passes <110ms

  interface FrameMatch {
    timeSec: number;
    swaraId: SwaraId;
    octave: -1 | 0 | 1;
    token: string;
    hz: number;
  }

  const rawFrames: Array<FrameMatch | null> = [];
  for (let offset = 0; offset + frameSize <= pcm.length; offset += hopSize) {
    const slice = pcm.subarray(offset, offset + frameSize);
    const pitch = estimateVocalPitchNSDF(slice, sampleRate, {
      minHz: 75,
      maxHz: 850,
      rmsGate: 0.014,
      clarityThreshold: 0.76,
    });
    if (!pitch) {
      rawFrames.push(null);
      continue;
    }
    const resolved = resolveNearestRagaShruti(
      pitch.frequencyHz,
      guruSaHz,
      raga.swaras,
      temperament,
      35
    );
    rawFrames.push({
      timeSec: offset / sampleRate,
      swaraId: resolved.swara.id,
      octave: resolved.octave,
      token: formatTokenWithOctave(resolved.swara.id, resolved.octave),
      hz: pitch.frequencyHz,
    });
  }

  // Segment contiguous stable swaras
  const hopSec = hopSize / sampleRate;
  const notes: ExtractedSwaraNote[] = [];
  let cur: {
    swaraId: SwaraId;
    token: string;
    startSec: number;
    frames: number;
    hzSum: number;
  } | null = null;

  const flush = () => {
    if (!cur) return;
    const dur = cur.frames * hopSec;
    if (dur >= minNoteDurationSec) {
      // Merge with previous note if separated only by a tiny 1-frame breath/consonant
      const prev = notes[notes.length - 1];
      if (
        prev &&
        prev.displayToken === cur.token &&
        cur.startSec - (prev.startSec + prev.durationSec) <= hopSec * 2.1
      ) {
        const totalDur = cur.startSec + dur - prev.startSec;
        prev.avgHz = (prev.avgHz * prev.durationSec + (cur.hzSum / cur.frames) * dur) / totalDur;
        prev.durationSec = totalDur;
      } else {
        notes.push({
          swaraId: cur.swaraId,
          displayToken: cur.token,
          startSec: cur.startSec,
          durationSec: dur,
          avgHz: cur.hzSum / cur.frames,
        });
      }
    }
    cur = null;
  };

  for (const f of rawFrames) {
    if (!f) {
      flush();
      continue;
    }
    if (cur && cur.token === f.token) {
      cur.frames += 1;
      cur.hzSum += f.hz;
    } else {
      flush();
      cur = {
        swaraId: f.swaraId,
        token: f.token,
        startSec: f.timeSec,
        frames: 1,
        hzSum: f.hz,
      };
    }
  }
  flush();

  // Format readable Dhrupad Sargam Lipi with sustain markers ('—') for long notes (>0.45s)
  const tokens: string[] = [];
  notes.forEach((n, idx) => {
    tokens.push(n.displayToken);
    const extraBeats = Math.min(3, Math.floor(n.durationSec / 0.42));
    for (let b = 0; b < extraBeats; b++) tokens.push('—');
    if ((idx + 1) % 4 === 0 && idx < notes.length - 1) tokens.push('|');
  });

  return {
    formattedSargam: tokens.join(' '),
    notes,
    estimatedDurationSec: pcm.length / sampleRate,
  };
}
