/**
 * Physical Acoustic Miraj Manual Tanpura Synthesizer (All 12 Scales + Continuous Fine Cents)
 *
 * Models a hand-plucked Male/Female Dhrupad Miraj Tanpura (C.V. Raman curved-bridge Jiva grazing):
 * 1. Stiff steel (Pa/Ma/Ni & Joda Sa) and heavy Pital brass (Kharaj Sạ) dispersive partials
 * 2. Soft human fingertip release at xp ~ 0.185..0.212 + subtle wooden Tabli touch resonance
 * 3. Parabolic horn bridge + cotton Jiva thread time-delayed upward harmonic bloom (k = 3..26)
 * 4. Dual-polarization elliptical string precession (0.3–1.2 Hz organic meditative shimmer)
 * 5. 5-mode seasoned Miraj Tumba gourd & Toon-wood Tabli body transfer curve
 */

export const MIRAJ_RENDER_SAMPLE_RATE = 24000;

export type MirajVoicingId = 'meditative' | 'deep_kharaj' | 'concert_jodi';

export interface MirajStringRenderSpec {
  freqHz: number;
  sampleRate: number;
  stringRole: 'first' | 'sa1' | 'sa2' | 'kharaj';
  jawari: number; // 0.15 .. 1.0
  voicing?: MirajVoicingId;
}

function bodyFormantGain(freqHz: number, cutoffHz: number, deepKharajBoost: number): number {
  const lorentz = (center: number, bw: number, amp: number) => {
    const d = (freqHz - center) / (bw * 0.5);
    return amp / (1 + d * d);
  };
  // 5-band Miraj gourd (Tumba) + Toon/Cedar wood soundboard (Tabli) acoustic transfer curve
  const gourdHelmholtz = lorentz(126, 56, 0.68 * deepKharajBoost);
  const tabliMain = lorentz(264, 92, 0.75);
  const woodWarmth = lorentz(538, 165, 0.52);
  const jawariFormant1 = lorentz(1085, 340, 0.58);
  const jawariFormant2 = lorentz(1960, 540, 0.36);

  const base = 0.62 + gourdHelmholtz + tabliMain + woodWarmth + jawariFormant1 + jawariFormant2;
  const ratio = freqHz / cutoffHz;
  const woodRollOff = 1 / (1 + ratio * ratio * ratio);
  return base * woodRollOff;
}

const SWAYAMBHU_CONSONANT_PARTIALS = new Set<number>([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 24]);

export function synthesizeMirajStringPCM(spec: MirajStringRenderSpec): Float32Array {
  const { sampleRate: sr, stringRole } = spec;
  const voicing = spec.voicing ?? 'meditative';
  const jawari = Math.min(1, Math.max(0.12, spec.jawari));
  const isKharaj = stringRole === 'kharaj';

  // Micro-detuning between twin Joda Sa strings creates authentic bridge coupling pulse (~0.3 Hz)
  const f0 =
    stringRole === 'sa2'
      ? spec.freqHz * 1.00034
      : stringRole === 'sa1'
      ? spec.freqHz * 0.99992
      : spec.freqHz;

  const durSec = isKharaj ? 10.4 : 8.8;
  const totalSamples = Math.floor(durSec * sr);
  const out = new Float32Array(totalSamples);

  // Wire stiffness B (thick Pital brass Kharaj vs fine Miraj steel wires) & fingertip pluck point xp
  const stiffnessB = isKharaj ? 0.000115 : stringRole === 'first' ? 0.000032 : 0.000039;
  const pluckPos =
    stringRole === 'kharaj'
      ? 0.212
      : stringRole === 'sa2'
      ? 0.178
      : stringRole === 'sa1'
      ? 0.196
      : 0.188;

  const deepBoost = voicing === 'deep_kharaj' ? 1.32 : voicing === 'meditative' ? 1.15 : 1.0;
  const jawariScale = voicing === 'meditative' ? jawari * 0.88 : jawari;
  const cutoffHz = 1850 + jawariScale * 1650;
  const maxPartialHz = Math.min(4400, sr * 0.42);
  const maxPartials = isKharaj ? 26 : 22;

  const BLOCK = 256;
  const numBlocks = Math.ceil(totalSamples / BLOCK);
  const blockDt = BLOCK / sr;

  // 1. Subtle warm wood-Tabli fingertip release presence (0..24ms, low-mid only, zero sharp click)
  const touchSamples = Math.min(totalSamples, Math.floor(0.026 * sr));
  for (let i = 0; i < touchSamples; i++) {
    const t = i / sr;
    const env = Math.sin(Math.PI * Math.min(1, t / 0.006)) * Math.exp(-t / 0.0075);
    out[i] +=
      0.014 *
      env *
      (Math.sin(2 * Math.PI * 172 * t) + 0.55 * Math.sin(2 * Math.PI * 286 * t));
  }

  // 2. Render each dispersive physical partial via 64-bit double 2nd-order digital oscillator
  //    with C.V. Raman cotton-Jiva delayed upward bloom & dual-polarization precession
  const baseTau0 = isKharaj ? 7.4 : 6.1;

  for (let k = 1; k <= maxPartials; k++) {
    const fk = k * f0 * Math.sqrt(1 + stiffnessB * k * k);
    if (fk >= maxPartialHz) break;

    const bodyGain = bodyFormantGain(fk, cutoffHz, deepBoost);
    const consonanceBoost = SWAYAMBHU_CONSONANT_PARTIALS.has(k) ? 1.26 : 0.88;

    // Direct soft-flesh fingertip spectrum (rolls off smoothly after k=6 so initial pluck is round & warm)
    const fingerSpatial = (Math.abs(Math.sin(k * Math.PI * pluckPos)) + 0.16) / Math.pow(k, 1.52);
    const fingerRoll = 1 / (1 + 0.085 * (k - 1) * (k - 1));
    const directWeight =
      fingerSpatial *
      fingerRoll *
      (isKharaj && k === 1 ? 0.82 : isKharaj && (k === 2 || k === 3 || k === 5) ? 1.25 : 1.0);

    // Cotton-thread (Jiva) grazing weight: cascades energy into k = 3..26 after pluck release
    const jivaBand =
      k < 2
        ? 0
        : k === 2
        ? 0.22
        : Math.pow(Math.min(1, (k - 1) / 5), 1.2) / Math.pow(k, 0.78);
    const jivaWeight = jivaBand * (0.22 + 0.95 * jawariScale) * consonanceBoost;

    const partialAmpScale = bodyGain * consonanceBoost;
    if (partialAmpScale * (directWeight + jivaWeight) < 0.00025) continue;

    // Time constants: higher partials arrive progressively later along the curved horn bridge!
    const directTau = baseTau0 / (1 + 0.095 * Math.pow(k - 1, 1.12));
    const tPeak = 0.14 + 0.068 * Math.pow(Math.max(0, k - 2), 0.92);
    const jivaDecayTau = (isKharaj ? 5.6 : 4.6) / (1 + 0.072 * Math.max(0, k - 3));

    // Elliptical string precession frequency & deterministic phase per partial
    const precessHz = 0.26 + 0.043 * k + (stringRole === 'sa2' ? 0.03 : 0);
    const precessDepth = k <= 2 ? 0.04 : Math.min(0.24, 0.07 + 0.014 * k);
    const initPhase = ((k * 1.6180339 + (stringRole === 'sa2' ? 0.7 : 0.1)) % 1) * 2 * Math.PI;
    const precessPhase = (k * 2.39996) % (2 * Math.PI);

    const w = (2 * Math.PI * fk) / sr;
    const twoCosW = 2 * Math.cos(w);
    let y1 = Math.sin(initPhase - w);
    let y2 = Math.sin(initPhase - 2 * w);

    const evalEnvelope = (t: number): number => {
      // Soft 26ms fingertip roll-on (no sharp synth transient)
      const attack = 1 - Math.exp(-t / 0.0105);
      const directEnv = directWeight * attack * Math.exp(-t / directTau);

      let jivaEnv = 0;
      if (jivaWeight > 0 && t > 0.004) {
        const u = t / tPeak;
        const bloom = Math.pow(u * Math.exp(1 - u), 1.32);
        const tail = (1 - Math.exp(-t / (0.55 * tPeak))) * Math.exp(-t / jivaDecayTau);
        jivaEnv = jivaWeight * (0.58 * bloom + 0.42 * tail);
      }

      const precess = 1 + precessDepth * Math.sin(2 * Math.PI * precessHz * t + precessPhase);
      return partialAmpScale * (directEnv + jivaEnv) * precess;
    };

    let envCur = evalEnvelope(0);
    let sampleIdx = 0;

    for (let b = 0; b < numBlocks; b++) {
      const nextT = (b + 1) * blockDt;
      const envNext = evalEnvelope(nextT);
      if (envCur < 8e-5 && envNext < 8e-5 && nextT > tPeak * 2) break;
      const blockLen = Math.min(BLOCK, totalSamples - sampleIdx);
      const dEnv = (envNext - envCur) / blockLen;
      let env = envCur;

      for (let i = 0; i < blockLen; i++) {
        const y0 = twoCosW * y1 - y2;
        y2 = y1;
        y1 = y0;
        out[sampleIdx + i] += y0 * env;
        env += dEnv;
      }
      envCur = envNext;
      sampleIdx += blockLen;
    }
  }

  // 3. Normalize to consistent acoustic dynamic balance & apply smooth 160ms cosine tail fade
  let peak = 0;
  for (let i = 0; i < totalSamples; i++) {
    const a = Math.abs(out[i]);
    if (a > peak) peak = a;
  }
  const targetPeak = isKharaj
    ? voicing === 'deep_kharaj'
      ? 0.40
      : 0.36
    : stringRole === 'first'
    ? 0.29
    : 0.31;
  const normGain = peak > 1e-6 ? targetPeak / peak : 1;
  const fadeSamples = Math.min(totalSamples, Math.floor(0.16 * sr));
  const fadeStart = totalSamples - fadeSamples;

  for (let i = 0; i < totalSamples; i++) {
    let g = normGain;
    if (i >= fadeStart) {
      const prog = (i - fadeStart) / fadeSamples;
      g *= 0.5 * (1 + Math.cos(Math.PI * prog));
    }
    out[i] *= g;
  }

  return out;
}

/**
 * Generates a warm, intimate 1.35-second stereo wooden-room acoustic impulse response
 * for WebAudio ConvolverNode so the Manual Tanpura breathes in natural space.
 */
export function buildMirajRoomImpulseChannels(sampleRate: number): [Float32Array, Float32Array] {
  const durSec = 1.35;
  const len = Math.floor(durSec * sampleRate);
  const left = new Float32Array(len);
  const right = new Float32Array(len);

  // Early wooden-room reflections (intimate Dhrupad practice room)
  const earlyTaps: Array<[number, number, number]> = [
    [0.011, 0.26, 0.18],
    [0.019, 0.17, 0.25],
    [0.029, 0.15, -0.14],
    [0.043, -0.11, 0.13],
    [0.061, 0.09, 0.08],
  ];
  for (const [sec, gL, gR] of earlyTaps) {
    const idx = Math.floor(sec * sampleRate);
    if (idx < len) {
      left[idx] += gL;
      right[idx] += gR;
    }
  }

  // Deterministic warm diffuse tail (low-pass filtered at ~1.5 kHz so reverb is warm wood, never metallic)
  let seed = 1082020;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };

  const dt = 1 / sampleRate;
  const rc = 1 / (2 * Math.PI * 1500);
  const alpha = dt / (rc + dt);
  let lpL = 0;
  let lpR = 0;
  const startIdx = Math.floor(0.015 * sampleRate);

  for (let i = startIdx; i < len; i++) {
    const t = i / sampleRate;
    const decay = Math.exp(-t / 0.34) * 0.16;
    lpL += alpha * (nextRand() * decay - lpL);
    lpR += alpha * (nextRand() * decay - lpR);
    left[i] += lpL;
    right[i] += lpR;
  }

  return [left, right];
}

export interface CircularMirajPluckEvent {
  timeSec: number;
  side: 'L' | 'R';
  stringIndex: number;
}

export interface CircularMirajLoopSpec {
  stringFreqsL: [number, number, number, number];
  stringFreqsR?: [number, number, number, number];
  cycleLen: number;
  bpm: number;
  jawari: number;
  voicing: MirajVoicingId;
  jodiEnabled: boolean;
  sampleRate?: number;
  numCycles?: number;
  stringCache?: Map<string, { pcm: Float32Array; baseHz: number }>;
}

export interface CircularMirajLoopResult {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
  loopDurationSec: number;
  pluckEvents: CircularMirajPluckEvent[];
}

export const MIRAJ_LOOP_SAMPLE_RATE = 16000;

/**
 * Synthesizes a mathematically seamless (C-infinity circularly wrapped) multi-cycle
 * stereo Miraj Manual Tanpura loop with wooden practice-room acoustics, suitable for
 * native OS background & Car Bluetooth `<audio loop>` playback without WebAudio timers.
 */
export function renderCircularMirajLoop(spec: CircularMirajLoopSpec): CircularMirajLoopResult {
  const sampleRate = spec.sampleRate ?? MIRAJ_LOOP_SAMPLE_RATE;
  const numCycles = Math.max(2, spec.numCycles ?? 2);
  const cycleLen = Math.max(4, Math.min(6, Math.round(spec.cycleLen || 4)));
  const bpm = Math.max(24, Math.min(100, spec.bpm || 46));
  const beatSec = 60 / bpm;
  const rawDurationSec = numCycles * cycleLen * beatSec;
  const loopSamples = Math.max(2400, Math.round((rawDurationSec * sampleRate) / 3) * 3);
  const loopDurationSec = loopSamples / sampleRate;

  const dryL = new Float32Array(loopSamples);
  const dryR = new Float32Array(loopSamples);
  const cache = spec.stringCache ?? new Map<string, { pcm: Float32Array; baseHz: number }>();
  const jawBucket = Math.round(spec.jawari * 20);
  const roles: Array<'first' | 'sa1' | 'sa2' | 'kharaj'> = ['first', 'sa1', 'sa2', 'kharaj'];

  const getCachedString = (strIdx: number, targetHz: number): { pcm: Float32Array; baseHz: number } => {
    const role = roles[strIdx] ?? 'sa1';
    const semiBucket = Math.round(12 * Math.log2(targetHz / 110));
    const bucketHz = 110 * Math.pow(2, semiBucket / 12);
    const key = `${role}:${semiBucket}:${jawBucket}:${spec.voicing}:${sampleRate}`;
    let entry = cache.get(key);
    if (!entry) {
      if (cache.size > 36) {
        const oldest = cache.keys().next().value;
        if (oldest) cache.delete(oldest);
      }
      const pcm = synthesizeMirajStringPCM({
        freqHz: bucketHz,
        sampleRate,
        stringRole: role,
        jawari: spec.jawari,
        voicing: spec.voicing,
      });
      entry = { pcm, baseHz: bucketHz };
      cache.set(key, entry);
    }
    return entry;
  };

  const mixPluckCircular = (
    pcm: Float32Array,
    rate: number,
    startSec: number,
    pan: number,
    vel: number
  ): void => {
    const srcLen = pcm.length;
    if (srcLen < 2 || rate <= 0) return;
    const outSamples = Math.floor((srcLen - 1) / rate);
    const angle = ((pan + 1) * Math.PI) / 4;
    const gL = Math.cos(angle) * vel;
    const gR = Math.sin(angle) * vel;

    let writeIdx = Math.round(startSec * sampleRate) % loopSamples;
    if (writeIdx < 0) writeIdx += loopSamples;

    let srcPos = 0;
    for (let i = 0; i < outSamples; i++) {
      const i0 = srcPos | 0;
      const frac = srcPos - i0;
      const sample = pcm[i0] + frac * (pcm[i0 + 1] - pcm[i0]);
      dryL[writeIdx] += sample * gL;
      dryR[writeIdx] += sample * gR;
      writeIdx++;
      if (writeIdx === loopSamples) writeIdx = 0;
      srcPos += rate;
    }
  };

  const pluckEvents: CircularMirajPluckEvent[] = [];
  const totalSlots = numCycles * cycleLen;

  for (let c = 0; c < numCycles; c++) {
    for (let slot = 0; slot < cycleLen; slot++) {
      if (slot >= 4) continue;
      const seqIdx = c * cycleLen + slot;

      // Primary / Left Tanpura with organic human fingertip micro-timing (+/-11 ms)
      const jitterL = 0.011 * Math.sin((seqIdx + 1) * 2.399963);
      const velL = 0.968 + 0.032 * Math.cos((seqIdx + 2) * 1.913);
      let tL = seqIdx * beatSec + jitterL;
      tL = ((tL % loopDurationSec) + loopDurationSec) % loopDurationSec;

      const freqL = spec.stringFreqsL[slot];
      const strL = getCachedString(slot, freqL);
      mixPluckCircular(strL.pcm, freqL / strL.baseHz, tL, spec.jodiEnabled ? -0.32 : 0, velL);
      pluckEvents.push({ timeSec: tL, side: 'L', stringIndex: slot });

      // Optional Second (Jodi) Tanpura with periodic gentle drift so loop boundary stays C-infinity seamless
      if (spec.jodiEnabled) {
        const freqsR = spec.stringFreqsR ?? spec.stringFreqsL;
        const periodicDrift = 0.14 * beatSec * Math.sin((2 * Math.PI * seqIdx) / totalSlots);
        const jitterR = 0.011 * Math.cos((seqIdx + 3) * 2.137);
        const velR = 0.964 + 0.034 * Math.sin((seqIdx + 5) * 1.731);
        let tR = seqIdx * beatSec + 0.34 * beatSec + periodicDrift + jitterR;
        tR = ((tR % loopDurationSec) + loopDurationSec) % loopDurationSec;

        const freqR = freqsR[slot];
        const strR = getCachedString(slot, freqR);
        mixPluckCircular(strR.pcm, freqR / strR.baseHz, tR, 0.32, velR);
        pluckEvents.push({ timeSec: tR, side: 'R', stringIndex: slot });
      }
    }
  }

  pluckEvents.sort((a, b) => a.timeSec - b.timeSec);

  // Circular stereo wooden practice-room ambience (84% dry + 22% warm wooden early reflections & low-passed room air)
  const outL = new Float32Array(loopSamples);
  const outR = new Float32Array(loopSamples);
  const tapsL = [
    Math.round(0.0113 * sampleRate),
    Math.round(0.0187 * sampleRate),
    Math.round(0.0283 * sampleRate),
    Math.round(0.0419 * sampleRate),
    Math.round(0.0587 * sampleRate),
  ];
  const tapsR = [
    Math.round(0.0131 * sampleRate),
    Math.round(0.0213 * sampleRate),
    Math.round(0.0317 * sampleRate),
    Math.round(0.0461 * sampleRate),
    Math.round(0.0631 * sampleRate),
  ];
  const tapGains = [0.34, 0.26, 0.19, 0.14, 0.10];

  const combDelayL = Math.min(loopSamples - 1, Math.round(0.0833 * sampleRate));
  const combDelayR = Math.min(loopSamples - 1, Math.round(0.0977 * sampleRate));
  const combBufL = new Float32Array(combDelayL);
  const combBufR = new Float32Array(combDelayR);
  let combIdxL = 0;
  let combIdxR = 0;
  let lpStateL = 0;
  let lpStateR = 0;

  // Warm up recursive wooden-room comb filter on final 0.75s of circular loop so sample 0 matches sample N-1 seamlessly
  const warmupCount = Math.min(loopSamples, Math.round(0.75 * sampleRate));
  for (let w = loopSamples - warmupCount; w < loopSamples; w++) {
    const dL = combBufL[combIdxL];
    const dR = combBufR[combIdxR];
    lpStateL += 0.44 * (dL - lpStateL);
    lpStateR += 0.44 * (dR - lpStateR);
    combBufL[combIdxL] = dryL[w] + lpStateL * 0.42;
    combBufR[combIdxR] = dryR[w] + lpStateR * 0.42;
    combIdxL = (combIdxL + 1) % combDelayL;
    combIdxR = (combIdxR + 1) % combDelayR;
  }

  for (let i = 0; i < loopSamples; i++) {
    let earlyL = 0;
    let earlyR = 0;
    for (let t = 0; t < 5; t++) {
      let rL = i - tapsL[t];
      if (rL < 0) rL += loopSamples;
      let rR = i - tapsR[t];
      if (rR < 0) rR += loopSamples;
      const g = tapGains[t];
      earlyL += (dryL[rL] * 0.78 + dryR[rR] * 0.22) * g;
      earlyR += (dryR[rR] * 0.78 + dryL[rL] * 0.22) * g;
    }

    const tailL = combBufL[combIdxL];
    const tailR = combBufR[combIdxR];
    lpStateL += 0.44 * (tailL - lpStateL);
    lpStateR += 0.44 * (tailR - lpStateR);
    combBufL[combIdxL] = dryL[i] + lpStateL * 0.42;
    combBufR[combIdxR] = dryR[i] + lpStateR * 0.42;
    combIdxL++;
    if (combIdxL === combDelayL) combIdxL = 0;
    combIdxR++;
    if (combIdxR === combDelayR) combIdxR = 0;

    outL[i] = dryL[i] * 0.84 + (earlyL + lpStateL * 0.36) * 0.22;
    outR[i] = dryR[i] * 0.84 + (earlyR + lpStateR * 0.36) * 0.22;
  }

  return {
    left: outL,
    right: outR,
    sampleRate,
    loopDurationSec,
    pluckEvents,
  };
}

/**
 * Encodes stereo Float32 PCM arrays into a 16-bit PCM RIFF WAVE byte array with soft-knee limiting.
 */
export function encodeStereoInt16WAV(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  gainScalar = 0.88
): Uint8Array {
  const numFrames = Math.min(left.length, right.length);
  const dataBytes = numFrames * 4;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 2, true); // Stereo (2 channels)
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true); // byteRate
  view.setUint16(32, 4, true); // blockAlign
  view.setUint16(34, 16, true); // bitsPerSample
  writeAscii(36, 'data');
  view.setUint32(40, dataBytes, true);

  const softLimit = (val: number): number => {
    const ax = Math.abs(val);
    if (ax <= 0.82) return val;
    const compressed = 0.82 + 0.17 * Math.tanh((ax - 0.82) / 0.17);
    return val < 0 ? -compressed : compressed;
  };

  const out16 = new Int16Array(buffer, 44, numFrames * 2);
  let p = 0;
  for (let i = 0; i < numFrames; i++) {
    const sL = softLimit(left[i] * gainScalar);
    const sR = softLimit(right[i] * gainScalar);
    out16[p++] = Math.max(-32767, Math.min(32767, (sL * 32767) | 0));
    out16[p++] = Math.max(-32767, Math.min(32767, (sR * 32767) | 0));
  }

  return new Uint8Array(buffer);
}

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/**
 * Encodes a RIFF WAVE byte array into a self-contained `data:audio/wav;base64,...` URI.
 * Eliminates `blob:` URL revocation races, WebKit AVAssetResourceLoader byte-range stalls,
 * and Service Worker fetch interception.
 */
function encodeRawBytesToBase64(bytes: Uint8Array): string {
  const btoaFn = (globalThis as unknown as { btoa?: (bin: string) => string }).btoa;
  if (typeof btoaFn === 'function') {
    const CHUNK = 8192;
    const parts: string[] = [];
    for (let i = 0; i < bytes.length; i += CHUNK) {
      const sub = bytes.subarray(i, Math.min(bytes.length, i + CHUNK));
      let s = '';
      for (let j = 0; j < sub.length; j++) s += String.fromCharCode(sub[j]);
      parts.push(s);
    }
    return btoaFn(parts.join(''));
  }

  let out = '';
  const len = bytes.length;
  let i = 0;
  for (; i + 2 < len; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    out +=
      B64_CHARS[(n >>> 18) & 63] +
      B64_CHARS[(n >>> 12) & 63] +
      B64_CHARS[(n >>> 6) & 63] +
      B64_CHARS[n & 63];
  }
  if (i < len) {
    const rem = len - i;
    const n = (bytes[i] << 16) | (rem === 2 ? bytes[i + 1] << 8 : 0);
    out += B64_CHARS[(n >>> 18) & 63] + B64_CHARS[(n >>> 12) & 63];
    out += rem === 2 ? B64_CHARS[(n >>> 6) & 63] + '=' : '==';
  }
  return out;
}

export function encodeWavBytesToDataUri(wavBytes: Uint8Array): string {
  return 'data:audio/wav;base64,' + encodeRawBytesToBase64(wavBytes);
}

export interface TiledSeamlessWavResult {
  dataUri: string;
  unitDurationSec: number;
  handoffTimeSec: number;
  overlapDurationSec: number;
  totalDurationSec: number;
  numTiles: number;
}

/**
 * Builds a multi-minute (default 18 tiles ~= 3.5-4.5 min) continuous stereo 16-bit PCM WAV
 * `data:audio/wav;base64,...` URI in ~2ms using 3-byte-aligned Base64 tiling, with complementary
 * phase-locked Hann (`sin^2` head / `cos^2` tail) overlap windows so:
 *  1. Zero EOF loop wraps occur during 4 minutes of uninterrupted hardware PCM playback.
 *  2. Dual-deck ping-pong handoff at `handoffTimeSec` reconstructs `sin^2 + cos^2 === 1.0` with 0.000ms break.
 *  3. Even a frozen-timer background native loop wrap starts/ends at exact 0.000 amplitude (zero step click).
 */
export function buildTiledSeamlessWavDataUri(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  gainScalar = 0.88,
  numTiles = 18
): TiledSeamlessWavResult {
  const rawFrames = Math.min(left.length, right.length);
  const unitFrames = Math.max(3, Math.floor(rawFrames / 3) * 3);
  const tiles = Math.max(1, Math.round(numTiles));
  const overlapFrames = Math.max(
    3,
    Math.min(Math.floor(unitFrames / 4) * 3, Math.round((0.84 * sampleRate) / 3) * 3)
  );

  const softLimit = (val: number): number => {
    const ax = Math.abs(val);
    if (ax <= 0.82) return val;
    const compressed = 0.82 + 0.17 * Math.tanh((ax - 0.82) / 0.17);
    return val < 0 ? -compressed : compressed;
  };

  const unit16 = new Int16Array(unitFrames * 2);
  for (let i = 0; i < unitFrames; i++) {
    const sL = softLimit(left[i] * gainScalar);
    const sR = softLimit(right[i] * gainScalar);
    unit16[i * 2] = Math.max(-32767, Math.min(32767, (sL * 32767) | 0));
    unit16[i * 2 + 1] = Math.max(-32767, Math.min(32767, (sR * 32767) | 0));
  }

  const head16 = new Int16Array(unit16);
  const tail16 = new Int16Array(overlapFrames * 2);
  for (let i = 0; i < overlapFrames; i++) {
    const theta = (i / overlapFrames) * (Math.PI * 0.5);
    const s = Math.sin(theta);
    const c = Math.cos(theta);
    const wIn = s * s;
    const wOut = c * c;
    head16[i * 2] = Math.round(unit16[i * 2] * wIn);
    head16[i * 2 + 1] = Math.round(unit16[i * 2 + 1] * wIn);
    tail16[i * 2] = Math.round(unit16[i * 2] * wOut);
    tail16[i * 2 + 1] = Math.round(unit16[i * 2 + 1] * wOut);
  }

  const totalFrames = unitFrames * tiles + overlapFrames;
  const totalDataBytes = totalFrames * 4;

  // 54-byte RIFF WAVE header (divisible by 3 bytes -> 72 Base64 chars, zero '=' padding!)
  const hdrBuf = new ArrayBuffer(54);
  const view = new DataView(hdrBuf);
  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeAscii(0, 'RIFF');
  view.setUint32(4, 46 + totalDataBytes, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'JUNK');
  view.setUint32(40, 2, true);
  view.setUint16(44, 0, true);
  writeAscii(46, 'data');
  view.setUint32(50, totalDataBytes, true);

  const hdrB64 = encodeRawBytesToBase64(new Uint8Array(hdrBuf));
  const headB64 = encodeRawBytesToBase64(new Uint8Array(head16.buffer));
  const midB64 = encodeRawBytesToBase64(new Uint8Array(unit16.buffer));
  const tailB64 = encodeRawBytesToBase64(new Uint8Array(tail16.buffer));

  return {
    dataUri: 'data:audio/wav;base64,' + hdrB64 + headB64 + midB64.repeat(tiles - 1) + tailB64,
    unitDurationSec: unitFrames / sampleRate,
    handoffTimeSec: (unitFrames * tiles) / sampleRate,
    overlapDurationSec: overlapFrames / sampleRate,
    totalDurationSec: totalFrames / sampleRate,
    numTiles: tiles,
  };
}



