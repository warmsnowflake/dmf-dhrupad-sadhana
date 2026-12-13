import {
  DHRUPAD_RAGAS,
  getSwaraCents,
  getSwaraFrequency,
  resolveNearestRagaShruti,
} from '../src/core/shruti.ts';
import { PAKHAWAJ_TAALS, expandPakhawajBol } from '../src/core/pakhawaj.ts';
import { estimateVocalPitchNSDF, prefilterVocalPCM } from '../src/core/pitchTracker.ts';
import {
  DEFAULT_ENGINE_STATE,
  MUKUND_DEV_TANPURA_RECORDINGS,
  parseYouTubeVideoId,
} from '../src/core/audioEngine.ts';
import {
  CHHAND_11_LINES,
  GAMAK_MAX_BPM,
  GAMAK_MIN_BPM,
  KHARAJ_MANDRA_LADDER,
  clampGamakBpm,
  computeGamakHalfCycleMs,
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

// 3. Verify Kharaj ladder expands all the way down to Lower Sa (Mandra Shadja, octaveOffset = -1)
const firstKharaj = KHARAJ_MANDRA_LADDER[0];
const lastKharaj = KHARAJ_MANDRA_LADDER[KHARAJ_MANDRA_LADDER.length - 1];
expectTrue(
  firstKharaj.swaraId === 'Sa' && firstKharaj.octaveOffset === 0,
  'Kharaj ladder must start at Madhya Sa'
);
expectTrue(
  lastKharaj.swaraId === 'Sa' && lastKharaj.octaveOffset === -1,
  `Kharaj ladder must descend all the way to Lower Sa (Sa, -1), got ${lastKharaj.swaraId}:${lastKharaj.octaveOffset}`
);
const lowerSaHz = getSwaraFrequency(lastKharaj.swaraId, 138.59, lastKharaj.octaveOffset, 'JI');
expectTrue(Math.abs(lowerSaHz - 69.295) < 0.01, `Expected Lower Sa ~69.295 Hz at C#3, got ${lowerSaHz}`);

// 4. Verify Gamak oscillation speed bounds (0.2 BPM to 40 BPM)
expectTrue(GAMAK_MIN_BPM === 0.2 && GAMAK_MAX_BPM === 40, 'Gamak BPM bounds must be 0.2 to 40 BPM');
expectTrue(clampGamakBpm(0.05) === 0.2 && clampGamakBpm(95) === 40, 'clampGamakBpm bounds check');
expectTrue(Math.abs(computeGamakHalfCycleMs(0.2) - 150000) < 0.1, '0.2 BPM = 150s per half-cycle');
expectTrue(Math.abs(computeGamakHalfCycleMs(40) - 750) < 0.1, '40 BPM = 0.75s per half-cycle');

// 5. Verify MPM vocal pitch detector tracks Lower Sa (69.30 Hz) cleanly at 48 kHz
const lowerSaBuf = new Float32Array(4096);
for (let i = 0; i < lowerSaBuf.length; i++) {
  lowerSaBuf[i] =
    0.45 * Math.sin((2 * Math.PI * 69.3 * i) / 48000) +
    0.35 * Math.sin((2 * Math.PI * 138.6 * i) / 48000);
}
const detLowerSa = estimateVocalPitchNSDF(prefilterVocalPCM(lowerSaBuf, 48000), 48000);
expectTrue(
  detLowerSa !== null && Math.abs(detLowerSa.frequencyHz - 69.3) < 0.35,
  `Lower Sa (69.3 Hz) pitch detection failed: got ${detLowerSa?.frequencyHz}`
);

// 6. Verify Mukund Dev Manual Tanpura C (SA-PA) YouTube preset & URL parser
expectTrue(
  parseYouTubeVideoId('https://youtu.be/YGBl-cuPQB4?is=amNt6Ul6NZF8ZOT8') === 'YGBl-cuPQB4',
  'YouTube share URL parser must extract YGBl-cuPQB4'
);
expectTrue(
  DEFAULT_ENGINE_STATE.tanpuraSourceMode === 'youtube_mukund_dev' &&
    DEFAULT_ENGINE_STATE.tanpuraYoutubeId === 'YGBl-cuPQB4' &&
    Math.abs(DEFAULT_ENGINE_STATE.baseSaHz - 130.81) < 0.02,
  'Default Tanpura must be Mukund Dev Manual Tanpura C (SA-PA) YGBl-cuPQB4 at 130.81 Hz'
);
expectTrue(MUKUND_DEV_TANPURA_RECORDINGS.length >= 3, 'Expected 3 Mukund Dev Manual Tanpura presets');

console.log('PASS: Verified Mukund Dev Manual Tanpura (YGBl-cuPQB4), Kharaj Lower Sa, Gamak 0.2–40 BPM, and 11 Chhands!');
