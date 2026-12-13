/**
 * Real-Time & Offline Vocal Fundamental Pitch Estimator (Multi-Harmonic MPM)
 * Specifically hardened against Hindustani vocal formants (open "aa"/"o"/"e" vowels
 * at 400–650 Hz where 2nd, 3rd, or 4th harmonics can exceed f0 by 5x–8x on phone mics,
 * which previously caused false Taar Mȧ, Pȧ, ḏhȧ, and ni̇ jumps).
 */

export interface PitchDetectionResult {
  frequencyHz: number;
  clarity: number; // 0..1 normalized autocorrelation peak confidence
  rms: number;
}

export interface PitchDetectorOptions {
  minHz?: number;
  maxHz?: number;
  rmsGate?: number;
  clarityThreshold?: number;
  relativePeakRatio?: number;
}

/**
 * Band-limits raw vocal audio to fundamental + low harmonics (70 Hz – 420 Hz gentle roll-off)
 * before pitch detection so 450–750 Hz first-formant (F1) resonances on open "aa"/"e" vowels
 * cannot dominate 100–220 Hz fundamentals by 6x–10x.
 */
export function prefilterVocalPCM(pcm: Float32Array, sampleRate: number): Float32Array {
  const n = pcm.length;
  const out = new Float32Array(n);
  if (n === 0) return out;

  const dt = 1 / sampleRate;
  // 1st-order High-pass at 48 Hz (removes mic handling thumps while preserving Lower Sạ down to 55–69 Hz)
  const rcHp = 1 / (2 * Math.PI * 48);
  const alphaHp = rcHp / (rcHp + dt);
  let prevX = pcm[0];
  let prevY = 0;
  for (let i = 0; i < n; i++) {
    const y = alphaHp * (prevY + pcm[i] - prevX);
    prevX = pcm[i];
    prevY = y;
    out[i] = y;
  }

  // 2-pass cascaded low-pass at 560 Hz (-12 dB/oct roll-off: tames 500–900 Hz F1/F2 vowel formants
  // while preserving Mandra Lower Sạ (55–140 Hz) through Taar Sȧ fundamentals at full strength)
  const rcLp = 1 / (2 * Math.PI * 560);
  const alphaLp = dt / (rcLp + dt);
  for (let pass = 0; pass < 2; pass++) {
    let lp = out[0];
    for (let i = 1; i < n; i++) {
      lp = lp + alphaLp * (out[i] - lp);
      out[i] = lp;
    }
  }
  return out;
}

export function estimateVocalPitchNSDF(
  buffer: Float32Array,
  sampleRate: number,
  options: PitchDetectorOptions = {}
): PitchDetectionResult | null {
  const minHz = options.minHz ?? 50;
  const maxHz = options.maxHz ?? 680;
  const rmsGate = options.rmsGate ?? 0.008;
  const clarityThreshold = options.clarityThreshold ?? 0.45;
  const relRatio = options.relativePeakRatio ?? 0.86;

  let sumSq = 0;
  for (let i = 0; i < buffer.length; i++) {
    sumSq += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sumSq / buffer.length);
  if (rms < rmsGate) return null;

  const minLag = Math.max(2, Math.floor(sampleRate / maxHz));
  const maxLag = Math.min(Math.floor(buffer.length * 0.62), Math.ceil(sampleRate / minHz));
  const windowSize = Math.min(1800, buffer.length - maxLag - 1);
  if (windowSize <= 32 || maxLag <= minLag + 2) return null;

  const nsdf = new Float32Array(maxLag + 2);
  for (let lag = minLag; lag <= maxLag + 1; lag++) {
    let acf = 0;
    let norm = 0;
    for (let i = 0; i < windowSize; i++) {
      const a = buffer[i];
      const b = buffer[i + lag];
      acf += a * b;
      norm += a * a + b * b;
    }
    nsdf[lag] = norm > 0 ? (2 * acf) / norm : 0;
  }

  // Collect positive-lobe key maxima separated by <= 0 crossings
  const keyMaxima: Array<{ lag: number; val: number }> = [];
  let inPositiveLobe = false;
  let lobeBestLag = -1;
  let lobeBestVal = 0;

  let startLag = minLag;
  while (startLag < maxLag && nsdf[startLag] > 0 && nsdf[startLag + 1] <= nsdf[startLag]) {
    startLag++;
  }

  for (let lag = startLag; lag <= maxLag; lag++) {
    const v = nsdf[lag];
    if (v > 0) {
      if (!inPositiveLobe) {
        inPositiveLobe = true;
        lobeBestLag = lag;
        lobeBestVal = v;
      } else if (v > lobeBestVal) {
        lobeBestVal = v;
        lobeBestLag = lag;
      }
    } else if (inPositiveLobe) {
      if (lobeBestLag > minLag && lobeBestLag < maxLag) {
        keyMaxima.push({ lag: lobeBestLag, val: lobeBestVal });
      }
      inPositiveLobe = false;
    }
  }
  if (
    inPositiveLobe &&
    lobeBestLag > minLag &&
    lobeBestLag < maxLag &&
    nsdf[lobeBestLag] >= nsdf[lobeBestLag + 1]
  ) {
    keyMaxima.push({ lag: lobeBestLag, val: lobeBestVal });
  }

  if (keyMaxima.length === 0) return null;

  let globalMax = 0;
  for (const m of keyMaxima) {
    if (m.val > globalMax) globalMax = m.val;
  }
  if (globalMax < clarityThreshold) return null;

  const cutoff = Math.max(clarityThreshold, relRatio * globalMax);
  let chosen = keyMaxima.find((m) => m.val >= cutoff) ?? keyMaxima[0];

  // Multi-harmonic subharmonic verification (m = 4, 3, 2):
  // If chosen lag L was actually the 2nd, 3rd, or 4th harmonic (T0/2, T0/3, or T0/4),
  // then m * L is the true fundamental period T0, where f0 reinforces instead of canceling!
  for (const mult of [4, 3, 2]) {
    const targetLag = chosen.lag * mult;
    if (targetLag <= maxLag) {
      const tol = Math.max(3, Math.round(targetLag * 0.04));
      const subMatch = keyMaxima.find((m) => Math.abs(m.lag - targetLag) <= tol);
      if (subMatch && subMatch.val > chosen.val + 0.045) {
        chosen = subMatch;
        break;
      }
    }
  }

  const bestLag = chosen.lag;
  const y1 = nsdf[bestLag - 1];
  const y2 = nsdf[bestLag];
  const y3 = nsdf[bestLag + 1];
  const denom = y1 - 2 * y2 + y3;
  const delta = Math.abs(denom) > 1e-9 ? (0.5 * (y1 - y3)) / denom : 0;
  const refinedLag = bestLag + Math.max(-0.5, Math.min(0.5, delta));

  return {
    frequencyHz: sampleRate / refinedLag,
    clarity: Math.min(1, chosen.val),
    rms,
  };
}
