/**
 * Dhrupad Student Sadhana Curriculum Core:
 * 1. Kharaj (Morning Mandra Saptak practice)
 * 2. Gamak (Long Pa-Sa endurance -> Gamak-style Chhand transition)
 * 3. 11 Unique 16-Beat Narayan/Hari Chhands (synchronized to 16-matra Taals)
 * 4. Bandish Fragment Auto-Swara Extractor (MPM + Auto-Octave Sa + Syllabic Onset Splitting)
 *
 * Rooted in the Padma Shri Gundecha Brothers Dhrupad Parampara,
 * taught by Guru Shri Mukund Dev Sahoo (Dhrupad Music Foundation).
 */

import {
  SHRUTI_MAP,
  type RagaPreset,
  type SwaraId,
  type Temperament,
  getSwaraCents,
} from './shruti.ts';
import { estimateVocalPitchNSDF, prefilterVocalPCM } from './pitchTracker.ts';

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
  octave: -1 | 0 | 1;
  plainSargam: string;   // e.g. 'dha', 'ni', 'sa', 're', 'ga', 'ma'
  displayToken: string;  // e.g. 'dhạ', 'nị', 'sa', 're', 'ga', 'ma', 'sȧ'
  beats: number;
  startSec: number;
  durationSec: number;
  avgHz: number;
  phraseBreakAfter?: boolean;
}

export interface AutoSwaraTranscription {
  formattedSargam: string;        // Clean oral Sargam e.g. "dha - ni - sa - re - re - re\nga - ma - re re - re - sa"
  formattedDetailedSargam: string; // With octave dots & komal/teevra markers
  calibratedSaHz: number;
  estimatedBeatSec: number;
  notes: ExtractedSwaraNote[];
  estimatedDurationSec: number;
}

export interface BandishExtractorOptions {
  strictRagaOnly?: boolean; // Default false: allow all 12 swaras so ni/ma are never dropped!
  autoAlignSaOctave?: boolean; // Default true: align C#3 vs C#4 automatically to singer's voice!
}

// Representative 12-swara Hindustani pool so out-of-dropdown notes (like ni or ma when Bhupali is selected) are NEVER dropped
const CHROMATIC_12_SWARAS: SwaraId[] = [
  'Sa', 'r2', 'R2', 'g2', 'G1', 'M1', 'M2', 'Pa', 'd2', 'D2', 'n1', 'N1',
];

const PLAIN_SARGAM: Record<SwaraId, string> = {
  Sa: 'sa',
  r1: 're', r2: 're', R1: 're', R2: 're',
  g1: 'ga', g2: 'ga', G1: 'ga', G2: 'ga',
  M1: 'ma', M2: 'ma', M3: 'ma',
  Pa: 'pa',
  d1: 'dha', d2: 'dha', D1: 'dha', D2: 'dha',
  n1: 'ni', n2: 'ni', N1: 'ni', N2: 'ni',
};

const DETAILED_SARGAM: Record<SwaraId, string> = {
  Sa: 'Sa',
  r1: 'ṟe', r2: 'ṟe', R1: 'Re', R2: 'Re',
  g1: 'g̱a', g2: 'g̱a', G1: 'Ga', G2: 'Ga',
  M1: 'Ma', M2: 'M⁺', M3: 'M⁺',
  Pa: 'Pa',
  d1: 'ḏha', d2: 'ḏha', D1: 'Dha', D2: 'Dha',
  n1: 'ṉi', n2: 'ṉi', N1: 'Ni', N2: 'Ni',
};

function formatOctaveToken(base: string, octave: -1 | 0 | 1): string {
  if (octave === -1) return `${base}̣`;
  if (octave === 1) return `${base}̇`;
  return base;
}

function medianOf(arr: number[]): number {
  if (arr.length === 0) return 0;
  const copy = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(copy.length / 2);
  return copy.length % 2 !== 0 ? copy[mid] : 0.5 * (copy[mid - 1] + copy[mid]);
}

/**
 * Automatically aligns a pitch-class reference Sa (e.g. C# = 138.59 Hz) into the singer's
 * actual vocal octave (e.g. C#3 = 138.59 Hz for male voice vs C#4 = 277.18 Hz for female voice).
 */
export function calibrateSaOctaveToVoice(pitchClassSaHz: number, voicedHzList: number[]): number {
  if (voicedHzList.length === 0) return pitchClassSaHz;
  const medHz = medianOf(voicedHzList);
  // Typical Bandish melody centers slightly above Madhya Sa (~1.05x to 1.25x Sa)
  const idealSa = medHz / 1.12;
  let bestSa = pitchClassSaHz;
  let bestRatioDist = Number.POSITIVE_INFINITY;
  for (const mult of [0.5, 1, 2, 4]) {
    const candidate = pitchClassSaHz * mult;
    if (candidate < 75 || candidate > 440) continue;
    const dist = Math.abs(Math.log2(candidate / idealSa));
    if (dist < bestRatioDist) {
      bestRatioDist = dist;
      bestSa = candidate;
    }
  }
  return bestSa;
}

/**
 * Robust offline vocal Bandish Auto-Swara DSP extractor:
 * - Vocal band-pass prefiltering (70–1150 Hz)
 * - Adaptive background-Tanpura noise floor gate
 * - True McLeod Pitch Method (MPM) positive-lobe tracking
 * - Automatic octave-register calibration for Sa (handles both C#3 male & C#4 female voices)
 * - 12-swara recognition (with soft Raga tie-break) so notes like ni & ma are never dropped
 * - 5-frame median pitch smoothing + syllabic RMS-valley onset splitting (preserves "re - re - re")
 * - Automatic matra/beat duration estimation & hyphen ('-') rhythm formatting
 */
export function extractBandishSwarasFromPCM(
  pcm: Float32Array,
  sampleRate: number,
  guruSaHz: number,
  raga: RagaPreset,
  temperament: Temperament = 'JI',
  options: BandishExtractorOptions = {}
): AutoSwaraTranscription {
  const strictRagaOnly = options.strictRagaOnly ?? false;
  const autoAlignSaOctave = options.autoAlignSaOctave ?? true;

  const filtered = prefilterVocalPCM(pcm, sampleRate);
  const frameSize = Math.min(2048, Math.max(1024, Math.floor(sampleRate * 0.042)));
  const hopSize = Math.max(256, Math.floor(sampleRate * 0.02)); // 20ms hop for consonant dip precision
  const hopSec = hopSize / sampleRate;

  // 1. Measure frame RMS profile to gate out background Tanpura drone during vocal pauses
  const frameRms: number[] = [];
  for (let off = 0; off + frameSize <= pcm.length; off += hopSize) {
    let sq = 0;
    const win = Math.min(frameSize, Math.floor(sampleRate * 0.025));
    for (let i = 0; i < win; i++) sq += filtered[off + i] * filtered[off + i];
    frameRms.push(Math.sqrt(sq / win));
  }

  const sortedRms = [...frameRms].sort((a, b) => a - b);
  const p15 = sortedRms[Math.floor(sortedRms.length * 0.15)] ?? 0;
  const p85 = sortedRms[Math.floor(sortedRms.length * 0.85)] ?? 0.05;
  // Adaptive gate sits safely above background Tanpura drone floor while keeping softer Mandra notes
  const adaptiveRmsGate = Math.max(0.011, Math.min(p85 * 0.25, p15 * 1.85 + 0.004));

  // 2. Run MPM Pitch Estimation across frames
  const rawHz: Array<number | null> = [];
  const voicedHzList: number[] = [];
  let fIdx = 0;
  for (let off = 0; off + frameSize <= filtered.length; off += hopSize) {
    const rmsNow = frameRms[fIdx++];
    if (rmsNow < adaptiveRmsGate) {
      rawHz.push(null);
      continue;
    }
    const res = estimateVocalPitchNSDF(filtered.subarray(off, off + frameSize), sampleRate, {
      minHz: 75,
      maxHz: 850,
      rmsGate: adaptiveRmsGate * 0.85,
      clarityThreshold: 0.46,
      relativePeakRatio: 0.86,
    });
    if (res) {
      rawHz.push(res.frequencyHz);
      voicedHzList.push(res.frequencyHz);
    } else {
      rawHz.push(null);
    }
  }

  const calibratedSaHz = autoAlignSaOctave
    ? calibrateSaOctaveToVoice(guruSaHz, voicedHzList)
    : guruSaHz;

  // 3. Build active candidate swara set: 12-swara pool merged with active Raga's exact Shrutis
  const candidatePool: SwaraId[] = strictRagaOnly
    ? [...raga.swaras]
    : Array.from(new Set<SwaraId>([...raga.swaras, ...CHROMATIC_12_SWARAS]));
  const ragaSet = new Set<SwaraId>(raga.swaras);

  // 4. Convert to cents relative to calibratedSaHz & apply 5-frame median filter to remove consonant spikes
  const rawCents: Array<number | null> = rawHz.map((hz) =>
    hz !== null ? 1200 * Math.log2(hz / calibratedSaHz) : null
  );
  const smoothCents: Array<number | null> = rawCents.map((c, idx) => {
    if (c === null) return null;
    const win: number[] = [];
    for (let k = -2; k <= 2; k++) {
      const v = rawCents[idx + k];
      if (v !== null && Math.abs(v - c) < 550) win.push(v);
    }
    return win.length > 0 ? medianOf(win) : c;
  });

  // 5. Quantize each voiced frame to nearest Swara (with gentle 8c Raga preference tie-break)
  interface QuantizedFrame {
    frameIndex: number;
    timeSec: number;
    rms: number;
    hz: number;
    swaraId: SwaraId;
    octave: -1 | 0 | 1;
    key: string;
  }

  const qFrames: Array<QuantizedFrame | null> = smoothCents.map((cents, idx) => {
    if (cents === null || rawHz[idx] === null) return null;
    let bestSwara: SwaraId = 'Sa';
    let bestOct: -1 | 0 | 1 = 0;
    let bestScore = Number.POSITIVE_INFINITY;

    for (const oct of [-1, 0, 1] as Array<-1 | 0 | 1>) {
      for (const sw of candidatePool) {
        const target = getSwaraCents(sw, temperament) + oct * 1200;
        const dist = Math.abs(cents - target);
        // Gentle 8-cent preference for Raga swaras ONLY when competing Komal/Shuddha variants are both close
        const score = dist - (ragaSet.has(sw) ? 8 : 0);
        if (score < bestScore) {
          bestScore = score;
          bestSwara = sw;
          bestOct = oct;
        }
      }
    }

    return {
      frameIndex: idx,
      timeSec: idx * hopSec,
      rms: frameRms[idx] ?? 0,
      hz: calibratedSaHz * Math.pow(2, cents / 1200),
      swaraId: bestSwara,
      octave: bestOct,
      key: `${bestSwara}:${bestOct}`,
    };
  });

  // 6. Group contiguous same-swara runs AND split re-articulated syllables ("re - re - re") via RMS valleys!
  interface RawSegment {
    swaraId: SwaraId;
    octave: -1 | 0 | 1;
    key: string;
    startFrame: number;
    endFrame: number; // inclusive
    hzSum: number;
    count: number;
  }

  const initialRuns: RawSegment[] = [];
  let activeRun: RawSegment | null = null;
  for (let i = 0; i < qFrames.length; i++) {
    const f = qFrames[i];
    if (!f) {
      if (activeRun) {
        initialRuns.push(activeRun);
        activeRun = null;
      }
      continue;
    }
    if (activeRun && activeRun.key === f.key) {
      activeRun.endFrame = i;
      activeRun.hzSum += f.hz;
      activeRun.count += 1;
    } else {
      if (activeRun) initialRuns.push(activeRun);
      activeRun = {
        swaraId: f.swaraId,
        octave: f.octave,
        key: f.key,
        startFrame: i,
        endFrame: i,
        hzSum: f.hz,
        count: 1,
      };
    }
  }
  if (activeRun) initialRuns.push(activeRun);

  // Merge micro-glitches (< 3 frames = 60ms) ONLY if there was NO silence/energy dip, then split syllabic RMS dips!
  const minNoteFrames = Math.max(4, Math.round(0.095 / hopSec)); // ~100ms minimum note
  const minSplitSeparationFrames = Math.max(6, Math.round(0.14 / hopSec)); // >=140ms per articulated syllable

  const splitSegments: RawSegment[] = [];
  for (const seg of initialRuns) {
    if (seg.endFrame - seg.startFrame + 1 < minNoteFrames) continue;

    // Scan RMS inside this sustained same-swara segment for consonant/syllabic articulation valleys (e.g. "re - re - re")
    let subStart = seg.startFrame;
    let f = seg.startFrame + minSplitSeparationFrames;
    while (f <= seg.endFrame - minSplitSeparationFrames) {
      const curRms = frameRms[f] ?? 0;
      if (curRms <= (frameRms[f - 1] ?? 0) && curRms <= (frameRms[f + 1] ?? 0)) {
        // Measure peak RMS in left [subStart..f-1] and right [f+1..min(end, f+14)] windows
        let leftPeak = 0;
        for (let L = Math.max(subStart, f - 14); L < f; L++) {
          if ((frameRms[L] ?? 0) > leftPeak) leftPeak = frameRms[L] ?? 0;
        }
        let rightPeak = 0;
        for (let R = f + 1; R <= Math.min(seg.endFrame, f + 14); R++) {
          if ((frameRms[R] ?? 0) > rightPeak) rightPeak = frameRms[R] ?? 0;
        }
        const refPeak = Math.min(leftPeak, rightPeak);
        // A >= 24% amplitude dip inside a sustained pitch marks a consonant/breath re-articulation!
        if (refPeak > 0 && curRms <= refPeak * 0.76) {
          let sumHz = 0;
          let cnt = 0;
          for (let k = subStart; k < f; k++) {
            sumHz += qFrames[k]?.hz ?? 0;
            cnt++;
          }
          if (cnt >= minNoteFrames) {
            splitSegments.push({
              swaraId: seg.swaraId,
              octave: seg.octave,
              key: seg.key,
              startFrame: subStart,
              endFrame: f - 1,
              hzSum: sumHz,
              count: cnt,
            });
            subStart = f + 1;
            f = subStart + minSplitSeparationFrames;
            continue;
          }
        }
      }
      f++;
    }

    let remSum = 0;
    let remCnt = 0;
    for (let k = subStart; k <= seg.endFrame; k++) {
      remSum += qFrames[k]?.hz ?? 0;
      remCnt++;
    }
    if (remCnt >= minNoteFrames) {
      splitSegments.push({
        swaraId: seg.swaraId,
        octave: seg.octave,
        key: seg.key,
        startFrame: subStart,
        endFrame: seg.endFrame,
        hzSum: remSum,
        count: remCnt,
      });
    }
  }

  // 7. Estimate Beat / Matra Unit Duration from note durations & IOIs for '- ' sustain formatting
  const rawDurs = splitSegments.map((s) => (s.endFrame - s.startFrame + 1) * hopSec);
  let estimatedBeatSec = 0.36;
  if (rawDurs.length >= 3) {
    const sortedDurs = [...rawDurs].sort((a, b) => a - b);
    // 25th-percentile note length approximates 1 single matra (short note), while 2x is 'swara -'
    const q25 = sortedDurs[Math.floor(sortedDurs.length * 0.25)];
    const med = medianOf(sortedDurs);
    // If most notes are uniform 2-beat notes except a few 1-beat notes, q25 captures 1 beat; if all equal, med/2 or med
    const candidateBeat = q25 < med * 0.72 ? q25 : med >= 0.52 ? med * 0.5 : med;
    estimatedBeatSec = Math.max(0.2, Math.min(0.62, candidateBeat));
  }

  const notes: ExtractedSwaraNote[] = splitSegments.map((s, idx) => {
    const startSec = s.startFrame * hopSec;
    const endSec = (s.endFrame + 1) * hopSec;
    const nextStartSec =
      idx + 1 < splitSegments.length ? splitSegments[idx + 1].startFrame * hopSec : endSec;
    const gapAfter = nextStartSec - endSec;
    // Include light inter-syllable breath tail (<120ms) when rounding matra span, while >260ms marks a line/phrase break
    const effectiveSpan = gapAfter > 0 && gapAfter < 0.14 ? endSec - startSec + gapAfter : endSec - startSec;
    const beats = Math.max(1, Math.min(4, Math.round(effectiveSpan / estimatedBeatSec)));
    const plain = PLAIN_SARGAM[s.swaraId] ?? SHRUTI_MAP[s.swaraId].shortLabel.toLowerCase();
    const detailed = formatOctaveToken(DETAILED_SARGAM[s.swaraId], s.octave);

    return {
      swaraId: s.swaraId,
      octave: s.octave,
      plainSargam: plain,
      displayToken: detailed,
      beats,
      startSec,
      durationSec: endSec - startSec,
      avgHz: s.hzSum / s.count,
      phraseBreakAfter: gapAfter >= 0.26 && idx < splitSegments.length - 1,
    };
  });

  // 8. Render clean Hindustani oral Sargam ("dha - ni - sa - re - re - re\nga - ma - re re - re - sa")
  const buildFormatted = (useDetailed: boolean): string => {
    const lines: string[] = [];
    let currentLine: string[] = [];
    for (const n of notes) {
      currentLine.push(useDetailed ? n.displayToken : n.plainSargam);
      for (let b = 1; b < n.beats; b++) {
        currentLine.push('-');
      }
      if (n.phraseBreakAfter) {
        lines.push(currentLine.join(' '));
        currentLine = [];
      }
    }
    if (currentLine.length > 0) lines.push(currentLine.join(' '));
    return lines.join('\n');
  };

  return {
    formattedSargam: buildFormatted(false),
    formattedDetailedSargam: buildFormatted(true),
    calibratedSaHz,
    estimatedBeatSec,
    notes,
    estimatedDurationSec: pcm.length / sampleRate,
  };
}
