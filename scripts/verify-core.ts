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
 * 3. TORTURE TEST: "Bhajo re Ram naam" in RAGA CHARUKESHI (Sa = C#, 48 kHz mobile sample rate)
 * Ground-truth Sargam:
 *   dha - ni - sa - re - re - re
 *   ga - ma - re re - re - sa
 *
 * In Raga Charukeshi, Mandra dha & ni are Komal (d1 = 128/81 -> 109.50 Hz at C#3; n1 = 16/9 -> 123.19 Hz at C#3),
 * while Poorvang is Shuddha (R2 = 9/8, G1 = 5/4, M1 = 4/3).
 */
function synthesizeBhajoReCharukeshiPCM(actualVoiceSaHz: number, sr = 48000): Float32Array {
  const beatSec = 0.34;
  interface NoteSpec {
    sw: SwaraId;
    oct: -1 | 0 | 1;
    beats: number;
    pauseAfterSec?: number;
  }

  const score: NoteSpec[] = [
    // Line 1 (Raga Charukeshi): komal dhạ - komal nị - sa - re - re - re
    { sw: 'd1', oct: -1, beats: 2 },
    { sw: 'n1', oct: -1, beats: 2 },
    { sw: 'Sa', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 2, pauseAfterSec: 0.42 },
    // Line 2 (Raga Charukeshi): shuddha ga - shuddha ma - re re - re - sa
    { sw: 'G1', oct: 0, beats: 2 },
    { sw: 'M1', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 1 },
    { sw: 'R2', oct: 0, beats: 2 },
    { sw: 'R2', oct: 0, beats: 2 },
    { sw: 'Sa', oct: 0, beats: 2 },
  ];

  let totalSec = 0.25;
  for (const n of score) totalSec += n.beats * beatSec + (n.pauseAfterSec ?? 0);
  totalSec += 0.25;

  const pcm = new Float32Array(Math.ceil(totalSec * sr));

  // Continuous background C#3 + G#2 Tanpura drone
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

    // Phone-mic bass rolloff on Mandra Komal dha (109.5 Hz) & Komal ni (123.2 Hz): 2nd harmonic 2.2x louder than f0!
    const h1Amp = f0 < 155 ? 0.16 : 0.34;
    const h2Amp = f0 < 155 ? 0.36 : 0.26;
    const h3Amp = 0.18;

    for (let i = 0; i < len && startIdx + i < pcm.length; i++) {
      const tLocal = i / sr;
      const attack = 0.42 + 0.58 * Math.min(1, tLocal / 0.035);
      const release = 0.42 + 0.58 * Math.min(1, (durSec - tLocal) / 0.035);
      const env = Math.min(attack, release);
      const vibrato = 1 + 0.003 * Math.sin(2 * Math.PI * 5.3 * tLocal);
      const instF = f0 * vibrato;

      phase1 += (2 * Math.PI * instF) / sr;
      phase2 += (2 * Math.PI * instF * 2) / sr;
      phase3 += (2 * Math.PI * instF * 3) / sr;

      const formantRipple = 0.07 * Math.sin(2 * Math.PI * 2420 * tLocal);
      pcm[startIdx + i] +=
        env * (h1Amp * Math.sin(phase1) + h2Amp * Math.sin(phase2) + h3Amp * Math.sin(phase3) + formantRipple);
    }
    cursorSec += durSec + (n.pauseAfterSec ?? 0);
  }

  return pcm;
}

const charukeshi = DHRUPAD_RAGAS.find((r) => r.id === 'charukeshi')!;
const bhupali = DHRUPAD_RAGAS.find((r) => r.id === 'bhupali')!;
const expectedPlain = ['dha', 'ni', 'sa', 're', 're', 're', 'ga', 'ma', 're', 're', 're', 'sa'];
const expectedSwaraIds: SwaraId[] = ['d1', 'n1', 'Sa', 'R2', 'R2', 'R2', 'G1', 'M1', 'R2', 'R2', 'R2', 'Sa'];

for (const [label, singerSa] of [
  ['Male C#3 (48kHz Charukeshi)', 138.59],
  ['Female C#4 (48kHz Charukeshi)', 277.18],
] as const) {
  const pcm = synthesizeBhajoReCharukeshiPCM(singerSa, 48000);

  // Test A: Raga Charukeshi selected -> must match exact Komal d1/n1 + Shuddha R2/G1/M1 AND exact Sargam
  const resCharukeshi = extractBandishSwarasFromPCM(pcm, 48000, 138.59, charukeshi, 'JI');
  console.log(`[${label}] Calibrated Sa: ${resCharukeshi.calibratedSaHz.toFixed(2)} Hz`);
  console.log(`[${label}] Extracted Sargam:\n${resCharukeshi.formattedSargam}`);
  expectTrue(
    JSON.stringify(resCharukeshi.notes.map((n) => n.swaraId)) === JSON.stringify(expectedSwaraIds),
    `[${label}] Expected Charukeshi swaraIds ${JSON.stringify(expectedSwaraIds)}, got ${JSON.stringify(resCharukeshi.notes.map((n) => n.swaraId))}`
  );
  expectTrue(
    JSON.stringify(resCharukeshi.notes.map((n) => n.plainSargam)) === JSON.stringify(expectedPlain),
    `[${label}] Expected plain ${JSON.stringify(expectedPlain)}`
  );

  // Test B: Even if user forgot to switch dropdown from Bhupali, plain Sargam still recovers dha - ni - sa - re - re - re / ga - ma - re re - re - sa!
  const resFallback = extractBandishSwarasFromPCM(pcm, 48000, 138.59, bhupali, 'JI');
  expectTrue(
    JSON.stringify(resFallback.notes.map((n) => n.plainSargam)) === JSON.stringify(expectedPlain),
    `[${label} fallback] Expected plain ${JSON.stringify(expectedPlain)}, got ${JSON.stringify(resFallback.notes.map((n) => n.plainSargam))}`
  );
}

const testBuf = new Float32Array(2048);
for (let i = 0; i < testBuf.length; i++) {
  testBuf[i] = 0.5 * Math.sin((2 * Math.PI * 207.65 * i) / 48000);
}
const det = estimateVocalPitchNSDF(testBuf, 48000);
expectTrue(det !== null && Math.abs(det.frequencyHz - 207.65) < 0.25, 'MPM precision check');

console.log('PASS: Rebuilt offline DSP transcribed "Bhajo re Ram naam" accurately across Male C#3 and Female C#4!');
