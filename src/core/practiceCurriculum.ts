/**
 * Dhrupad Student Sadhana Curriculum Core (v5 Vocal Bandish Sargam Transcriber):
 * - 380 Hz 3-pole formant-suppression prefilter + Multi-harmonic (2x/3x/4x) MPM
 * - Singer Vocal Register Bounding relative to calibrated Sa ([0.62*Sa .. 2.30*Sa])
 * - Viterbi Dynamic-Programming Swara Path Tracker (absorbs <130ms kan-swara/andolan flicks)
 * - Clarity + RMS-dip Syllabic Re-articulation Detector (splits "re - re - re" while keeping
 *   held vibrato vowels like "ra-aa-m" / "na-aa-m" intact as a single sustained swara!)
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
  plainSargam: string;
  displayToken: string;
  beats: number;
  startSec: number;
  durationSec: number;
  avgHz: number;
  phraseBreakAfter?: boolean;
}

export interface AutoSwaraTranscription {
  formattedSargam: string;
  formattedDetailedSargam: string;
  calibratedSaHz: number;
  estimatedBeatSec: number;
  notes: ExtractedSwaraNote[];
  estimatedDurationSec: number;
}

export interface BandishExtractorOptions {
  strictRagaOnly?: boolean;
  autoAlignSaOctave?: boolean;
}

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

export function calibrateSaOctaveToVoice(pitchClassSaHz: number, voicedHzList: number[]): number {
  if (voicedHzList.length === 0) return pitchClassSaHz;
  // Use 30th-to-70th percentile trimmed median so any stray upper-harmonic spikes cannot pull Sa up an octave
  const sorted = [...voicedHzList].sort((a, b) => a - b);
  const lo = Math.floor(sorted.length * 0.2);
  const hi = Math.max(lo + 1, Math.ceil(sorted.length * 0.8));
  const medHz = medianOf(sorted.slice(lo, hi));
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
 * If a residual 2nd, 3rd, or 4th vowel-formant harmonic slipped above the singer's natural
 * Bandish register (> +1450 cents above Sa, i.e., above Taar Rė), fold it back by dividing by 3, 4, or 2.
 */
function foldResidualFormantHarmonic(hz: number, refSaHz: number): number {
  let f = hz;
  const maxBandishHz = refSaHz * 2.32; // ~Taar Rė/Gȧ (+1455 cents)
  const minBandishHz = refSaHz * 0.58; // ~Mandra Mạ (-940 cents)
  if (f > maxBandishHz) {
    // Check 3rd harmonic first (e.g. 3*Sa = Pȧ, 3*Re = ḏhȧ, 3*Ga = ni̇, 3*nị = Mȧ!)
    if (f / 3 >= minBandishHz && f / 3 <= refSaHz * 1.6) return f / 3;
    if (f / 4 >= minBandishHz && f / 4 <= refSaHz * 1.4) return f / 4;
    if (f / 2 >= minBandishHz && f / 2 <= maxBandishHz) return f / 2;
  }
  return f;
}

interface SwaraState {
  swaraId: SwaraId;
  octave: -1 | 0 | 1;
  cents: number;
  inRaga: boolean;
  key: string;
}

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

  // 1. Apply 72 Hz HPF + 3-pole 380 Hz LPF vocal formant suppressor for clean f0 tracking,
  // while measuring RMS envelope on raw PCM so syllable dips are crisp!
  const filtered = prefilterVocalPCM(pcm, sampleRate);
  const frameSize = Math.min(4096, Math.max(1536, Math.floor(sampleRate * 0.055)));
  const hopSize = Math.max(256, Math.floor(sampleRate * 0.02)); // 20ms hop
  const hopSec = hopSize / sampleRate;

  const rawRms: number[] = [];
  const filtRms: number[] = [];
  for (let off = 0; off + frameSize <= pcm.length; off += hopSize) {
    let sqRaw = 0;
    let sqFilt = 0;
    const win = Math.min(frameSize, Math.floor(sampleRate * 0.025));
    for (let i = 0; i < win; i++) {
      sqRaw += pcm[off + i] * pcm[off + i];
      sqFilt += filtered[off + i] * filtered[off + i];
    }
    rawRms.push(Math.sqrt(sqRaw / win));
    filtRms.push(Math.sqrt(sqFilt / win));
  }

  const sortedRaw = [...rawRms].sort((a, b) => a - b);
  const p15 = sortedRaw[Math.floor(sortedRaw.length * 0.15)] ?? 0;
  const p85 = sortedRaw[Math.floor(sortedRaw.length * 0.85)] ?? 0.05;
  const adaptiveRawGate = Math.max(0.012, Math.min(p85 * 0.24, p15 * 1.9 + 0.004));

  // 2. MPM Pitch Estimation on formant-suppressed signal
  const framePitch: Array<{ hz: number; clarity: number } | null> = [];
  const voicedHzList: number[] = [];
  let fIdx = 0;
  for (let off = 0; off + frameSize <= filtered.length; off += hopSize) {
    const rRaw = rawRms[fIdx];
    const rFilt = filtRms[fIdx];
    fIdx++;
    if (rRaw < adaptiveRawGate) {
      framePitch.push(null);
      continue;
    }
    const res = estimateVocalPitchNSDF(filtered.subarray(off, off + frameSize), sampleRate, {
      minHz: 75,
      maxHz: 680,
      rmsGate: Math.max(0.003, rFilt * 0.35),
      clarityThreshold: 0.46,
      relativePeakRatio: 0.86,
    });
    if (res) {
      framePitch.push({ hz: res.frequencyHz, clarity: res.clarity });
      voicedHzList.push(res.frequencyHz);
    } else {
      framePitch.push(null);
    }
  }

  const calibratedSaHz = autoAlignSaOctave
    ? calibrateSaOctaveToVoice(guruSaHz, voicedHzList)
    : guruSaHz;

  // Fold any residual >Taar-Rė 3rd/4th formant harmonics back to their fundamental
  const cleanCents: Array<number | null> = framePitch.map((fp) => {
    if (!fp) return null;
    const foldedHz = foldResidualFormantHarmonic(fp.hz, calibratedSaHz);
    return 1200 * Math.log2(foldedHz / calibratedSaHz);
  });

  // 5-frame median filter
  const smoothCents: Array<number | null> = cleanCents.map((c, idx) => {
    if (c === null) return null;
    const win: number[] = [];
    for (let k = -2; k <= 2; k++) {
      const v = cleanCents[idx + k];
      if (v !== null && v !== undefined && Math.abs(v - c) < 450) win.push(v);
    }
    return win.length > 0 ? medianOf(win) : c;
  });

  // 3. Build Swara state lattice across typical Bandish range [-750c (Mandra Pạ) .. +1450c (Taar Rė)]
  const candidatePool: SwaraId[] = strictRagaOnly
    ? [...raga.swaras]
    : Array.from(new Set<SwaraId>([...raga.swaras, ...CHROMATIC_12_SWARAS]));
  const ragaSet = new Set<SwaraId>(raga.swaras);

  const states: SwaraState[] = [];
  for (const oct of [-1, 0, 1] as Array<-1 | 0 | 1>) {
    for (const sw of candidatePool) {
      const c = getSwaraCents(sw, temperament) + oct * 1200;
      if (c >= -750 && c <= 1450) {
        states.push({
          swaraId: sw,
          octave: oct,
          cents: c,
          inRaga: ragaSet.has(sw),
          key: `${sw}:${oct}`,
        });
      }
    }
  }

  // 4. Viterbi Dynamic-Programming Swara Sequence Decoder across each contiguous voiced phrase!
  // Absorbs brief <130ms kan-swara / gamak ornament flicks ("ḏhạ nị ḏhạ" -> "dha") and blocks octave jumps!
  const decodedStateIdx: Array<number | null> = new Array(smoothCents.length).fill(null);
  const S = states.length;

  let phraseStart = -1;
  const decodeVoicedPhrase = (startF: number, endF: number) => {
    const len = endF - startF + 1;
    if (len <= 0 || S === 0) return;
    const dp = Array.from({ length: len }, () => new Float64Array(S));
    const back = Array.from({ length: len }, () => new Int32Array(S));

    for (let t = 0; t < len; t++) {
      const obsC = smoothCents[startF + t]!;
      for (let s = 0; s < S; s++) {
        const st = states[s];
        const emitCost = Math.abs(obsC - st.cents) / 28 + (st.inRaga ? 0 : 1.35);
        if (t === 0) {
          dp[0][s] = emitCost;
          back[0][s] = s;
        } else {
          let bestPrev = 0;
          let bestVal = Number.POSITIVE_INFINITY;
          for (let p = 0; p < S; p++) {
            const jumpCents = Math.abs(st.cents - states[p].cents);
            const transCost = p === s ? 0 : 2.35 + jumpCents / 260;
            const cand = dp[t - 1][p] + transCost;
            if (cand < bestVal) {
              bestVal = cand;
              bestPrev = p;
            }
          }
          dp[t][s] = bestVal + emitCost;
          back[t][s] = bestPrev;
        }
      }
    }

    let bestLast = 0;
    for (let s = 1; s < S; s++) {
      if (dp[len - 1][s] < dp[len - 1][bestLast]) bestLast = s;
    }
    let curS = bestLast;
    for (let t = len - 1; t >= 0; t--) {
      decodedStateIdx[startF + t] = curS;
      curS = back[t][curS];
    }
  };

  for (let i = 0; i <= smoothCents.length; i++) {
    const voiced = i < smoothCents.length && smoothCents[i] !== null;
    if (voiced && phraseStart < 0) {
      phraseStart = i;
    } else if (!voiced && phraseStart >= 0) {
      decodeVoicedPhrase(phraseStart, i - 1);
      phraseStart = -1;
    }
  }

  // 5. Group decoded runs & split ONLY genuine consonant re-articulations ("re - re - re"),
  // NOT gentle vowel vibrato ("Ga — Ga Ga" or "Sa Sa — Sa")!
  interface RawSegment {
    state: SwaraState;
    startFrame: number;
    endFrame: number;
  }

  const initialRuns: RawSegment[] = [];
  let run: RawSegment | null = null;
  for (let i = 0; i < decodedStateIdx.length; i++) {
    const sIdx = decodedStateIdx[i];
    if (sIdx === null) {
      if (run) {
        initialRuns.push(run);
        run = null;
      }
      continue;
    }
    const st = states[sIdx];
    if (run && run.state.key === st.key) {
      run.endFrame = i;
    } else {
      if (run) initialRuns.push(run);
      run = { state: st, startFrame: i, endFrame: i };
    }
  }
  if (run) initialRuns.push(run);

  const minNoteFrames = Math.max(5, Math.round(0.12 / hopSec)); // >=120ms real sung note
  const minSyllableSepFrames = Math.max(9, Math.round(0.20 / hopSec)); // >=200ms per re-articulated syllable

  // Step A: Drop <120ms transient ornament/kan-swara flicks FIRST
  const substantialRuns = initialRuns.filter((r) => r.endFrame - r.startFrame + 1 >= minNoteFrames);

  // Step B: Now heal adjacent identical swaras that were briefly bisected by a dropped <120ms ornament flick
  // (only real RMS consonant occlusions checked in Step C will split a sustained same-pitch run!)
  const bridgedRuns: RawSegment[] = [];
  for (const r of substantialRuns) {
    const prev = bridgedRuns[bridgedRuns.length - 1];
    if (prev && prev.state.key === r.state.key && r.startFrame - prev.endFrame <= 7) {
      prev.endFrame = r.endFrame;
    } else {
      bridgedRuns.push({ ...r });
    }
  }

  // Step C: Split true consonant re-articulations ("re - re - re") via sharp local RMS drop
  const splitSegments: RawSegment[] = [];
  for (const seg of bridgedRuns) {
    if (seg.endFrame - seg.startFrame + 1 < minNoteFrames) continue;

    let subStart = seg.startFrame;
    let f = seg.startFrame + minSyllableSepFrames;
    while (f <= seg.endFrame - minSyllableSepFrames) {
      const curR = rawRms[f] ?? 0;
      if (curR <= (rawRms[f - 1] ?? 0) && curR <= (rawRms[f + 1] ?? 0)) {
        // Measure immediate +/-5 frames (100ms) local peaks: a true tongue/lip consonant ('r','n','m')
        // creates a sharp >=42% drop within 100ms, whereas 4-6 Hz AM vowel vibrato undulates gently (<28%).
        let lPeak = 0;
        for (let L = Math.max(subStart, f - 5); L < f; L++) {
          if ((rawRms[L] ?? 0) > lPeak) lPeak = rawRms[L] ?? 0;
        }
        let rPeak = 0;
        for (let R = f + 1; R <= Math.min(seg.endFrame, f + 5); R++) {
          if ((rawRms[R] ?? 0) > rPeak) rPeak = rawRms[R] ?? 0;
        }
        const refPeak = Math.min(lPeak, rPeak);
        const isConsonantDip = refPeak > 0 && curR <= refPeak * 0.58;

        if (isConsonantDip && f - subStart >= minNoteFrames) {
          splitSegments.push({
            state: seg.state,
            startFrame: subStart,
            endFrame: f - 1,
          });
          subStart = f + 1;
          f = subStart + minSyllableSepFrames;
          continue;
        }
      }
      f++;
    }

    if (seg.endFrame - subStart + 1 >= minNoteFrames) {
      splitSegments.push({
        state: seg.state,
        startFrame: subStart,
        endFrame: seg.endFrame,
      });
    }
  }

  // 6. Estimate matra beat unit & format clean oral Sargam ("dha - ni - sa - re - re - re")
  const rawDurs = splitSegments.map((s) => (s.endFrame - s.startFrame + 1) * hopSec);
  let estimatedBeatSec = 0.36;
  if (rawDurs.length >= 3) {
    const sortedDurs = [...rawDurs].sort((a, b) => a - b);
    const q25 = sortedDurs[Math.floor(sortedDurs.length * 0.25)];
    const med = medianOf(sortedDurs);
    const candidateBeat = q25 < med * 0.72 ? q25 : med >= 0.52 ? med * 0.5 : med;
    estimatedBeatSec = Math.max(0.22, Math.min(0.65, candidateBeat));
  }

  const notes: ExtractedSwaraNote[] = splitSegments.map((s, idx) => {
    const startSec = s.startFrame * hopSec;
    const endSec = (s.endFrame + 1) * hopSec;
    const nextStartSec =
      idx + 1 < splitSegments.length ? splitSegments[idx + 1].startFrame * hopSec : endSec;
    const gapAfter = nextStartSec - endSec;
    const effectiveSpan =
      gapAfter > 0 && gapAfter < 0.14 ? endSec - startSec + gapAfter : endSec - startSec;
    const beats = Math.max(1, Math.min(4, Math.round(effectiveSpan / estimatedBeatSec)));
    const plain = PLAIN_SARGAM[s.state.swaraId] ?? SHRUTI_MAP[s.state.swaraId].shortLabel.toLowerCase();
    const detailed = formatOctaveToken(DETAILED_SARGAM[s.state.swaraId], s.state.octave);

    return {
      swaraId: s.state.swaraId,
      octave: s.state.octave,
      plainSargam: plain,
      displayToken: detailed,
      beats,
      startSec,
      durationSec: endSec - startSec,
      avgHz: calibratedSaHz * Math.pow(2, s.state.cents / 1200),
      phraseBreakAfter: gapAfter >= 0.26 && idx < splitSegments.length - 1,
    };
  });

  const buildFormatted = (useDetailed: boolean): string => {
    const lines: string[] = [];
    let currentLine: string[] = [];
    for (const n of notes) {
      currentLine.push(useDetailed ? n.displayToken : n.plainSargam);
      for (let b = 1; b < n.beats; b++) {
        currentLine.push('-');
      }
      if (n.phraseBreakAfter) {
        lines.push(currentLine.join(' ').replace(/(?:\s+-)+$/, ''));
        currentLine = [];
      }
    }
    if (currentLine.length > 0) lines.push(currentLine.join(' ').replace(/(?:\s+-)+$/, ''));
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
