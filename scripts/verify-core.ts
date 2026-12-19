import {
  DHRUPAD_RAGAS,
  SA_PRESETS,
  getSwaraCents,
  getSwaraFrequency,
  resolveNearestRagaShruti,
} from '../src/core/shruti.ts';
import { PAKHAWAJ_TAALS, expandPakhawajBol } from '../src/core/pakhawaj.ts';
import { estimateVocalPitchNSDF, prefilterVocalPCM } from '../src/core/pitchTracker.ts';
import { DEFAULT_ENGINE_STATE, DhrupadAudioEngine, MIRAJ_VOICING_PRESETS } from '../src/core/audioEngine.ts';
import {
  MIRAJ_LOOP_SAMPLE_RATE,
  MIRAJ_RENDER_SAMPLE_RATE,
  buildMirajRoomImpulseChannels,
  buildTiledSeamlessWavDataUri,
  encodeStereoInt16WAV,
  encodeWavBytesToDataUri,
  renderCircularMirajLoop,
  synthesizeMirajStringPCM,
} from '../src/core/mirajTanpura.ts';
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

// 1. Verify featured curriculum Ragas & all 12 chromatic Sa scales (G2..C4)
const featuredIds = DHRUPAD_RAGAS.filter((r) => r.featured).map((r) => r.id);
expectTrue(
  JSON.stringify(featuredIds) === JSON.stringify(['bhupali', 'charukeshi', 'adana', 'hamsadhwani']),
  `Expected featured ragas [bhupali, charukeshi, adana, hamsadhwani], got ${featuredIds.join(',')}`
);
expectTrue(SA_PRESETS.length === 18, `Expected 18 chromatic Sa presets G2..C4, got ${SA_PRESETS.length}`);

// 2. Verify 11 Chhands & 16-beat Taals
expectTrue(CHHAND_11_LINES.length === 11, 'Expected 11 Chhands');
for (const line of CHHAND_11_LINES) {
  expectTrue(line.syllables16.length === 16, `Chhand #${line.number} must have 16 syllables`);
}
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

// 3. Verify Kharaj ladder expands all the way down to Lower Sa (Mandra Shadja)
const lastKharaj = KHARAJ_MANDRA_LADDER[KHARAJ_MANDRA_LADDER.length - 1];
expectTrue(
  lastKharaj.swaraId === 'Sa' && lastKharaj.octaveOffset === -1,
  'Kharaj ladder must descend all the way to Lower Sa (Sa, -1)'
);

// 4. Verify Gamak oscillation speed bounds (0.2 BPM to 40 BPM)
expectTrue(GAMAK_MIN_BPM === 0.2 && GAMAK_MAX_BPM === 40, 'Gamak BPM bounds must be 0.2 to 40 BPM');
expectTrue(clampGamakBpm(0.05) === 0.2 && clampGamakBpm(95) === 40, 'clampGamakBpm bounds check');
expectTrue(Math.abs(computeGamakHalfCycleMs(0.2) - 150000) < 0.1, '0.2 BPM = 150s per half-cycle');

// 5. Verify Physical Miraj Manual Tanpura across scales (C3, C#3, G#3) + render latency + Jiva harmonic bloom
const t0 = performance.now();
const c3Sa1 = synthesizeMirajStringPCM({
  freqHz: 130.81,
  sampleRate: MIRAJ_RENDER_SAMPLE_RATE,
  stringRole: 'sa1',
  jawari: 0.62,
  voicing: 'meditative',
});
const c3Kharaj = synthesizeMirajStringPCM({
  freqHz: 65.41,
  sampleRate: MIRAJ_RENDER_SAMPLE_RATE,
  stringRole: 'kharaj',
  jawari: 0.62,
  voicing: 'meditative',
});
const gSharpFemale = synthesizeMirajStringPCM({
  freqHz: 207.65,
  sampleRate: MIRAJ_RENDER_SAMPLE_RATE,
  stringRole: 'sa1',
  jawari: 0.62,
  voicing: 'meditative',
});
const elapsedMs = performance.now() - t0;
console.log(`Rendered 3 full 9–10.4s Miraj acoustic strings in ${elapsedMs.toFixed(1)} ms`);
expectTrue(elapsedMs < 350, `Miraj synthesis too slow: ${elapsedMs.toFixed(1)} ms`);

for (const [name, buf, targetHz] of [
  ['C3 Madhya Sa', c3Sa1, 130.81],
  ['C2 Kharaj Brass Sạ', c3Kharaj, 65.41],
  ['G#3 Female Sa', gSharpFemale, 207.65],
] as const) {
  let maxAbs = 0;
  for (let i = 0; i < buf.length; i++) {
    expectTrue(Number.isFinite(buf[i]), `${name} produced NaN/Inf at sample ${i}`);
    if (Math.abs(buf[i]) > maxAbs) maxAbs = Math.abs(buf[i]);
  }
  expectTrue(maxAbs > 0.2 && maxAbs <= 0.45, `${name} peak ${maxAbs} out of expected acoustic range`);

  // Verify pitch accuracy at t = 1.0s (during full Jiva harmonic bloom!)
  const slice = buf.subarray(MIRAJ_RENDER_SAMPLE_RATE, MIRAJ_RENDER_SAMPLE_RATE + 4096);
  const det = estimateVocalPitchNSDF(prefilterVocalPCM(slice, MIRAJ_RENDER_SAMPLE_RATE), MIRAJ_RENDER_SAMPLE_RATE);
  expectTrue(
    det !== null && Math.abs(1200 * Math.log2(det.frequencyHz / targetHz)) < 6,
    `${name} fundamental pitch error: expected ${targetHz} Hz, got ${det?.frequencyHz}`
  );
}

const [irL, irR] = buildMirajRoomImpulseChannels(44100);
expectTrue(irL.length > 44100 && irR.length === irL.length, 'Room IR check');
expectTrue(MIRAJ_VOICING_PRESETS.length === 3 && DEFAULT_ENGINE_STATE.mirajVoicing === 'meditative', 'Miraj presets check');

// 6. Kharaj tone toggle must NEVER auto-start Tanpura
const testEngine = new DhrupadAudioEngine();
testEngine.toggleKharajTone('ma-1', 'M1', -1);
expectTrue(testEngine.getState().isPlaying === false, 'Toggling Kharaj Ma must not turn on Tanpura');
testEngine.healAudioSession();
expectTrue(testEngine.getState().isPlaying === false, 'healAudioSession while stopped must not turn on Tanpura');

// 7. Circular Miraj Loop & Stereo WAV Encoder (Background App-Switch & Car Bluetooth Playback)
const tLoop0 = Date.now();
const loopRes = renderCircularMirajLoop({
  stringFreqsL: [103.83, 138.59, 138.59, 69.30],
  stringFreqsR: [103.83, 138.59, 138.59, 69.30],
  cycleLen: 5,
  bpm: 46,
  jawari: 0.62,
  voicing: 'meditative',
  jodiEnabled: true,
});
const wavBytes = encodeStereoInt16WAV(loopRes.left, loopRes.right, loopRes.sampleRate, 0.88);
const dataUri = encodeWavBytesToDataUri(wavBytes);
const tLoopElapsed = Date.now() - tLoop0;
console.log(`Rendered & Data-URI-encoded ${loopRes.loopDurationSec.toFixed(1)}s circular Jodi Miraj loop (${(wavBytes.byteLength / 1024).toFixed(0)} KB WAV) in ${tLoopElapsed} ms`);

expectTrue(loopRes.left.length > 160000 && loopRes.pluckEvents.length === 16, 'Circular 2-cycle Jodi loop geometry check');
expectTrue(dataUri.startsWith('data:audio/wav;base64,') && dataUri.length > wavBytes.byteLength, 'WAV data URI check');
// Verify seamless circular wrap (no click/step discontinuity between last sample N-1 and sample 0)
const nLoop = loopRes.left.length;
const seamDeltaL = Math.abs(loopRes.left[0] - loopRes.left[nLoop - 1]);
const seamDeltaR = Math.abs(loopRes.right[0] - loopRes.right[nLoop - 1]);
expectTrue(seamDeltaL < 0.05 && seamDeltaR < 0.05, `Circular loop seam jump too large: L=${seamDeltaL}, R=${seamDeltaR}`);

// Verify RIFF WAVE stereo 16-bit PCM header
const wavView = new DataView(wavBytes.buffer);
expectTrue(
  wavBytes[0] === 82 && wavBytes[1] === 73 && wavBytes[2] === 70 && wavBytes[3] === 70 && // 'RIFF'
  wavBytes[8] === 87 && wavBytes[9] === 65 && wavBytes[10] === 86 && wavBytes[11] === 69 && // 'WAVE'
  wavView.getUint16(22, true) === 2 &&
  wavView.getUint32(24, true) === MIRAJ_LOOP_SAMPLE_RATE &&
  wavView.getUint16(34, true) === 16 &&
  wavBytes.byteLength === 44 + nLoop * 4,
  'Stereo 16-bit RIFF WAV header check'
);

// Verify 3-frame alignment and 18-tile (~4-min) gapless Hann-overlapped WAV Data-URI builder
expectTrue(nLoop % 3 === 0, `Circular loop frame count (${nLoop}) must be divisible by 3 for zero-padding Base64 tiling`);
const tiled0 = Date.now();
const tiledStream = buildTiledSeamlessWavDataUri(loopRes.left, loopRes.right, loopRes.sampleRate, 0.88, 18);
const tiledMs = Date.now() - tiled0;
console.log(`Built ${tiledStream.totalDurationSec.toFixed(1)}s (${tiledStream.numTiles}-tile) gapless Hann WAV Data-URI in ${tiledMs} ms`);
expectTrue(
  tiledStream.dataUri.startsWith('data:audio/wav;base64,') &&
    tiledStream.numTiles === 18 &&
    tiledStream.handoffTimeSec > 200 &&
    tiledStream.overlapDurationSec > 0.7 &&
    tiledStream.totalDurationSec > tiledStream.handoffTimeSec,
  '18-tile seamless Hann WAV stream geometry check'
);

console.log('PASS: Verified 4-Min Gapless Tiled Data-URI Miraj Stream, All-Scale Tanpura, standalone Kharaj tone toggle, Kharaj Lower Sa, Gamak 0.2–40 BPM, and 11 Chhands!');
