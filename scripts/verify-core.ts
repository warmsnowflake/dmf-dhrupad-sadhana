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

// 1. Verify primary featured curriculum Ragas: Bhupali, Charukeshi, Adana, Hamsadhwani
const featuredIds = DHRUPAD_RAGAS.filter((r) => r.featured).map((r) => r.id);
expectTrue(
  JSON.stringify(featuredIds) === JSON.stringify(['bhupali', 'charukeshi', 'adana', 'hamsadhwani']),
  `Expected featured ragas [bhupali, charukeshi, adana, hamsadhwani], got ${featuredIds.join(',')}`
);

for (const raga of DHRUPAD_RAGAS) {
  expectTrue(
    raga.pedagogyNote.includes('Gundecha Brothers'),
    `Expected Gundecha Brothers reference in ${raga.name}`
  );
}

// 2. Verify all 11 Narayan/Hari Chhands are unique and sum to exactly 16 beats
expectTrue(CHHAND_11_LINES.length === 11, `Expected 11 Chhands, got ${CHHAND_11_LINES.length}`);
const uniqueTexts = new Set(CHHAND_11_LINES.map((c) => c.text));
expectTrue(uniqueTexts.size === 11, 'All 11 Chhand lines must be unique');
for (const line of CHHAND_11_LINES) {
  const sumBeats = line.blocks.reduce((acc, b) => acc + b.beats, 0);
  expectTrue(sumBeats === 16, `Chhand #${line.number} must sum to 16 beats, got ${sumBeats}`);
  expectTrue(
    line.syllables16.length === 16,
    `Chhand #${line.number} must have 16 syllables, got ${line.syllables16.length}`
  );
}

// 3. Verify 16-beat Taals (Pakhawaj Adi Taal 16 & Teentaal 16)
const aditaal16 = PAKHAWAJ_TAALS.find((t) => t.id === 'aditaal16');
const teentaal16 = PAKHAWAJ_TAALS.find((t) => t.id === 'teentaal16');
expectTrue(aditaal16?.matras === 16 && aditaal16.bols.length === 16, 'Adi Taal 16 must have 16 matras');
expectTrue(teentaal16?.matras === 16 && teentaal16.bols.length === 16, 'Teentaal 16 must have 16 matras');

// 4. Verify 22-Shruti Just Intonation vs 12-TET & NSDF Vocal Pitch
const pureGaCents = getSwaraCents('G1', 'JI');
expectTrue(Math.abs(pureGaCents - 386.3137) < 0.01, `Expected 5/4 Ga ~386.31c, got ${pureGaCents}`);

const saCSharp3 = 138.59;
const adana = DHRUPAD_RAGAS.find((r) => r.id === 'adana')!;
const atiKomalGaHz = getSwaraFrequency('g1', saCSharp3, 0, 'JI');
const match = resolveNearestRagaShruti(atiKomalGaHz * 1.002, saCSharp3, adana.swaras, 'JI');
expectTrue(match.swara.id === 'g1' && match.inShruti, 'Expected g1 match in Adana');

const gadiEvents = expandPakhawajBol('GaDi', false);
expectTrue(gadiEvents.length === 2 && gadiEvents[1].offsetFraction === 0.5, 'GaDi split check');

// 5. Verify Bandish Auto-Swara DSP Extractor on synthesized Raga Bhupali vocal melody
const sr = 24000;
const bhupali = DHRUPAD_RAGAS.find((r) => r.id === 'bhupali')!;
const melodySwaras: Array<{ sw: SwaraId; oct: number }> = [
  { sw: 'Sa', oct: 0 },
  { sw: 'R2', oct: 0 },
  { sw: 'G1', oct: 0 },
  { sw: 'Pa', oct: 0 },
  { sw: 'D2', oct: 0 },
  { sw: 'Sa', oct: 1 },
];
const noteSamples = Math.floor(sr * 0.3);
const silenceSamples = Math.floor(sr * 0.08);
const pcm = new Float32Array(melodySwaras.length * (noteSamples + silenceSamples));

melodySwaras.forEach((item, idx) => {
  const f0 = getSwaraFrequency(item.sw, saCSharp3, item.oct, 'JI');
  const baseIdx = idx * (noteSamples + silenceSamples);
  for (let i = 0; i < noteSamples; i++) {
    const t = i / sr;
    pcm[baseIdx + i] =
      0.5 * Math.sin(2 * Math.PI * f0 * t) + 0.2 * Math.sin(2 * Math.PI * f0 * 2 * t);
  }
});

const extracted = extractBandishSwarasFromPCM(pcm, sr, saCSharp3, bhupali, 'JI');
const extractedTokens = extracted.notes.map((n) => n.displayToken);
expectTrue(
  JSON.stringify(extractedTokens) === JSON.stringify(['Sa', 'Re', 'Ga', 'Pa', 'Dha', 'Sȧ']),
  `Expected ['Sa','Re','Ga','Pa','Dha','Sȧ'], got ${JSON.stringify(extractedTokens)}`
);

const testBuf = new Float32Array(2048);
for (let i = 0; i < testBuf.length; i++) {
  testBuf[i] = 0.5 * Math.sin((2 * Math.PI * 207.65 * i) / 48000);
}
const det = estimateVocalPitchNSDF(testBuf, 48000);
expectTrue(det !== null && Math.abs(det.frequencyHz - 207.65) < 0.2, 'NSDF precision check');

console.log(
  'PASS: Verified 11 16-beat Chhands, 16-matra Taals, Bandish Auto-Swara DSP, and Gundecha Brothers Ragas.'
);
