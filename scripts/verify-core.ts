import {
  DHRUPAD_RAGAS,
  type SwaraId,
  getSwaraCents,
  getSwaraFrequency,
  resolveNearestRagaShruti,
} from '../src/core/shruti.ts';
import { PAKHAWAJ_TAALS, expandPakhawajBol } from '../src/core/pakhawaj.ts';
import { estimateVocalPitchNSDF } from '../src/core/pitchTracker.ts';
import {
  CHHAND_11_LINES,
  extractBandishSwarasFromPCM,
} from '../src/core/practiceCurriculum.ts';

function expectTrue(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(`Verification failed: ${msg}`);
}

// 1. Verify featured curriculum Ragas & 11 16-beat Chhands
const featuredIds = DHRUPAD_RAGAS.filter((r) => r.featured).map((r) => r.id);
expectTrue(
  JSON.stringify(featuredIds) === JSON.stringify(['bhupali', 'charukeshi', 'adana', 'hamsadhwani']),
  `Expected featured ragas [bhupali, charukeshi, adana, hamsadhwani], got ${featuredIds.join(',')}`
);
expectTrue(CHHAND_11_LINES.length === 11, 'Expected 11 Chhands');
for (const line of CHHAND_11_LINES) {
  expectTrue(line.syllables16.length === 16, `Chhand #${line.number} must have 16 syllables`);
}

// 2. Verify 16-beat Taals & 22-Shruti ratios
const aditaal16 = PAKHAWAJ_TAALS.find((t) => t.id === 'aditaal16');
expectTrue(aditaal16?.matras === 16, 'Adi Taal 16 must have 16 matras');
expectTrue(Math.abs(getSwaraCents('G1', 'JI') - 386.3137) < 0.01, '5/4 Ga cents check');
const adana = DHRUPAD_RAGAS.find((r) => r.id === 'adana')!;
const match = resolveNearestRagaShruti(
  getSwaraFrequency('g1', 138.59, 0, 'JI') * 1.002,
  138.59,
  adana.swaras,
  'JI'
);
expectTrue(match.swara.id === 'g1' && match.inShruti, 'Adana g1 check');
expectTrue(expandPakhawajBol('GaDi', false).length === 2, 'GaDi split check');

/**
 * 3. TORTURE TEST: "Bhajo re Ram naam" (C#)
 * Ground-truth Sargam:
 *   dha - ni - sa - re - re - re
 *   ga - ma - re re - re - sa
 *
 * Includes:
 * - Default Raga left on Bhupali (which lacks ni & ma!)
 * - Continuous voiced singing on "re - re - re" & "re re - re" (only 45% consonant RMS dip, NO silence gap!)
 * - Phone-mic bass rolloff (2nd harmonic 2.2x louder than fundamental on Mandra dha & ni!)
 * - Continuous background C# + G# Tanpura drone throughout clip & inter-line breath pause
 * - Tested on BOTH Male C#3 (138.59 Hz) and Female C#4 (277.18 Hz) while user setting stays on C# (138.59 Hz)!
 */
function synthesizeBhajoReTorturePCM(actualVoiceSaHz: number, sr = 24000): Float32Array {
  const beatSec = 0.34;
  interface NoteSpec {
    sw: SwaraId;
    oct: -1 | 0 | 1;
    beats: number;
    pauseAfterSec?: number;
  }

  const score: NoteSpec[] = [
    // Line 1: dha - ni - sa - re - re - re
    { sw: 'D2', oct: -1, beats: 2 },
    { sw: 'N1', oct: -1, beats: 2 },
    { sw: 'Sa', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 2, pauseAfterSec: 0.42 },
    // Line 2: ga - ma - re re - re - sa
    { sw: 'G1', oct: 0, beats: 2 },
    { sw: 'M1', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 1 },
    { sw: 'R2', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 2 },
    { sw: 'Sa', oct: 0, beats: 2 },
  ];

  let totalSec = 0.25; // leading drone only
  for (const n of score) totalSec += n.beats * beatSec + (n.pauseAfterSec ?? 0);
  totalSec += 0.25; // trailing drone only

  const pcm = new Float32Array(Math.ceil(totalSec * sr));

  // Background C#3 + G#2 Tanpura drone audible across entire recording!
  const droneSa = 138.59;
  const dronePa = droneSa * 0.75;
  for (let i = 0; i < pcm.length; i++) {
    const t = i / sr;
    pcm[i] =
      0.018 * Math.sin(2 * Math.PI * droneSa * t) +
      0.014 * Math.sin(2 * Math.PI * droneSa * 2 * t) +
      0.012 * Math.sin(2 * Math.PI * dronePa * t);
  }

  let cursorSec = 0.25;
  let phase1 = 0;
  let phase2 = 0;
  let phase3 = 0;

  for (const n of score) {
    const durSec = n.beats * beatSec;
    const startIdx = Math.floor(cursorSec * sr);
    const len = Math.floor(durSec * sr);
    const f0 = getSwaraFrequency(n.sw, actualVoiceSaHz, n.oct, 'JI');

    // Simulate phone-mic attenuation on low Mandra notes: 2nd harmonic 2.2x stronger than f0!
    const h1Amp = f0 < 155 ? 0.16 : 0.34;
    const h2Amp = f0 < 155 ? 0.36 : 0.26;
    const h3Amp = 0.18;

    for (let i = 0; i < len && startIdx + i < pcm.length; i++) {
      const tLocal = i / sr;
      // Consonant dip at note start & end (drops to 0.42 at boundary, NEVER zero silence!)
      const attack = 0.42 + 0.58 * Math.min(1, tLocal / 0.035);
      const release = 0.42 + 0.58 * Math.min(1, (durSec - tLocal) / 0.035);
      const env = Math.min(attack, release);
      const vibrato = 1 + 0.003 * Math.sin(2 * Math.PI * 5.3 * tLocal);
      const instF = f0 * vibrato;

      phase1 += (2 * Math.PI * instF) / sr;
      phase2 += (2 * Math.PI * instF * 2) / sr;
      phase3 += (2 * Math.PI * instF * 3) / sr;

      // Add high-frequency 2.4 kHz vowel formant ripple
      const formantRipple = 0.07 * Math.sin(2 * Math.PI * 2420 * tLocal);

      pcm[startIdx + i] +=
        env * (h1Amp * Math.sin(phase1) + h2Amp * Math.sin(phase2) + h3Amp * Math.sin(phase3) + formantRipple);
    }
    cursorSec += durSec + (n.pauseAfterSec ?? 0);
  }

  return pcm;
}

const bhupali = DHRUPAD_RAGAS.find((r) => r.id === 'bhupali')!;
const expectedPlain = ['dha', 'ni', 'sa', 're', 're', 're', 'ga', 'ma', 're', 're', 're', 'sa'];

for (const [label, singerSa] of [
  ['Male C#3', 138.59],
  ['Female C#4', 277.18],
] as const) {
  const pcm = synthesizeBhajoReTorturePCM(singerSa, 24000);
  // Note: user passes C# = 138.59 Hz AND leaves dropdown on Bhupali!
  const result = extractBandishSwarasFromPCM(pcm, 24000, 138.59, bhupali, 'JI');
  const gotPlain = result.notes.map((n) => n.plainSargam);
  console.log(`[${label}] Calibrated Sa: ${result.calibratedSaHz.toFixed(2)} Hz`);
  console.log(`[${label}] Extracted Sargam:\n${result.formattedSargam}`);
  expectTrue(
    JSON.stringify(gotPlain) === JSON.stringify(expectedPlain),
    `[${label}] Expected ${JSON.stringify(expectedPlain)}, got ${JSON.stringify(gotPlain)}`
  );
  expectTrue(
    result.formattedSargam ===
      'dha - ni - sa - re - re - re -\nga - ma - re re - re - sa -' ||
      result.formattedSargam ===
        'dha - ni - sa - re - re - re\nga - ma - re re - re - sa',
    `[${label}] Unexpected rhythm formatting:\n${result.formattedSargam}`
  );
}

const testBuf = new Float32Array(2048);
for (let i = 0; i < testBuf.length; i++) {
  testBuf[i] = 0.5 * Math.sin((2 * Math.PI * 207.65 * i) / 48000);
}
const det = estimateVocalPitchNSDF(testBuf, 48000);
expectTrue(det !== null && Math.abs(det.frequencyHz - 207.65) < 0.25, 'MPM precision check');

console.log('PASS: Rebuilt offline DSP transcribed "Bhajo re Ram naam" accurately across Male C#3 and Female C#4!');
