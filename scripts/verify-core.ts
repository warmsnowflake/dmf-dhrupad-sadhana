import {
  DHRUPAD_RAGAS,
  getSwaraCents,
  getSwaraFrequency,
  resolveNearestRagaShruti,
} from '../src/core/shruti.ts';
import { PAKHAWAJ_TAALS, expandPakhawajBol } from '../src/core/pakhawaj.ts';
import { estimateVocalPitchNSDF } from '../src/core/pitchTracker.ts';

function expectTrue(cond: boolean, msg: string): asserts cond {
  if (!cond) throw new Error(`Verification failed: ${msg}`);
}

// 1. Verify primary featured curriculum Ragas: Bhupali, Charukeshi, Adana, Hamsadhwani
const featuredIds = DHRUPAD_RAGAS.filter((r) => r.featured).map((r) => r.id);
expectTrue(
  JSON.stringify(featuredIds) === JSON.stringify(['bhupali', 'charukeshi', 'adana', 'hamsadhwani']),
  `Expected featured ragas [bhupali, charukeshi, adana, hamsadhwani], got ${featuredIds.join(',')}`
);

// Verify all Raga pedagogy references honor Padma Shri Gundecha Brothers
for (const raga of DHRUPAD_RAGAS) {
  expectTrue(
    raga.pedagogyNote.includes('Gundecha Brothers'),
    `Expected Gundecha Brothers reference in ${raga.name}`
  );
}

// 2. Verify 22-Shruti Just Intonation vs 12-TET precision
const pureGaCents = getSwaraCents('G1', 'JI');
const tetGaCents = getSwaraCents('G1', 'TET');
expectTrue(
  Math.abs(pureGaCents - 386.3137) < 0.01,
  `Expected 5/4 Ga ~386.31c, got ${pureGaCents}`
);
expectTrue(tetGaCents === 400, `Expected 12-TET Ga 400c, got ${tetGaCents}`);

// 3. Verify Shruti resolution across Bhupali, Charukeshi, Adana, and Hamsadhwani
const saCSharp3 = 138.59;
const adana = DHRUPAD_RAGAS.find((r) => r.id === 'adana');
expectTrue(adana !== undefined, 'Missing Raga Adana preset');
const atiKomalGaHz = getSwaraFrequency('g1', saCSharp3, 0, 'JI'); // 32/27 Kanada Gandhar
const match = resolveNearestRagaShruti(atiKomalGaHz * 1.002, saCSharp3, adana.swaras, 'JI');
expectTrue(match.swara.id === 'g1', `Expected g1 match in Adana, got ${match.swara.id}`);
expectTrue(match.inShruti === true, 'Expected +3.4c deviation to register inShruti');

// 4. Verify Pakhawaj Taal structures & compound split-matra Bol expansion
const chautaal = PAKHAWAJ_TAALS.find((t) => t.id === 'chautaal');
const sooltaal = PAKHAWAJ_TAALS.find((t) => t.id === 'sooltaal');
expectTrue(chautaal?.matras === 12 && chautaal.bols.length === 12, 'Chautaal must have 12 matras');
expectTrue(sooltaal?.matras === 10 && sooltaal.bols.length === 10, 'Sooltaal must have 10 matras');

const gadiEvents = expandPakhawajBol('GaDi', false);
expectTrue(
  gadiEvents.length === 2 &&
    gadiEvents[0].offsetFraction === 0 &&
    gadiEvents[1].offsetFraction === 0.5,
  'GaDi must split cleanly across 0.0 and 0.5 matra'
);

// 5. Verify NSDF Vocal Pitch Estimator sub-cent accuracy across Male & Female Dhrupad registers
const sampleRate = 48000;
for (const testHz of [110.0, 138.59, 207.65, 277.18]) {
  const buf = new Float32Array(2048);
  for (let i = 0; i < buf.length; i++) {
    const t = i / sampleRate;
    buf[i] =
      0.55 * Math.sin(2 * Math.PI * testHz * t) +
      0.25 * Math.sin(2 * Math.PI * testHz * 2 * t) +
      0.12 * Math.sin(2 * Math.PI * testHz * 3 * t);
  }
  const detected = estimateVocalPitchNSDF(buf, sampleRate);
  expectTrue(detected !== null, `Failed to detect vocal pitch at ${testHz} Hz`);
  const centErr = Math.abs(1200 * Math.log2(detected.frequencyHz / testHz));
  expectTrue(centErr < 0.8, `Pitch error ${centErr.toFixed(3)}c exceeded 0.8c at ${testHz} Hz`);
}

console.log(
  'PASS: All DMF Gundecha Brothers Ragas (Bhupali, Charukeshi, Adana, Hamsadhwani), 22-Shruti, Pakhawaj, and NSDF checks passed.'
);
