/**
 *Real-Time & Offline Vocal Fundamental Pitch Estimator (True McLeod Pitch Method / MPM)
 * Uses positive-lobe key-maxima selection (0.86 * globalMax) + subharmonic verification
 * so smartphone/WhatsApp recordings with attenuated low fundamentals or strong 2nd/3rd
 * vowel formants do not jump octaves or fifths.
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
 * Light zero-allocation 1st-order high-pass (70 Hz) + 2-pass low-pass (~1100 Hz) pre-filter
 * to strip breath plosives and upper vowel formant ripples (1.8–3.5 kHz) before NSDF.
 */
export function prefilterVocalPCM(pcm: Float32Array, sampleRate: number): Float32Array {
  const n = pcm.length;
  const out = new Float32Array(n);
  if (n === 0) return out;

  // High-pass ~70 Hz
  const rcHp = 1 / (2 * Math.PI * 70);
  const dt = 1 / sampleRate;
  const alphaHp = rcHp / (rcHp + dt);
  let prevX = pcm[0];
  let prevY = 0;
  for (let i = 0; i < n; i++) {
    const y = alphaHp * (prevY + pcm[i] - prevX);
    prevX = pcm[i];
    prevY = y;
    out[i] = y;
  }

  // Two-pass smoothing low-pass ~1150 Hz
  const rcLp = 1 / (2 * Math.PI * 1150);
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
  const minHz = options.minHz ?? 75;
  const maxHz = options.maxHz ?? 880;
  const rmsGate = options.rmsGate ?? 0.011;
  const clarityThreshold = options.clarityThreshold ?? 0.46;
  const relRatio = options.relativePeakRatio ?? 0.86;

  let sumSq = 0;
  for (let i = 0; i < buffer.length; i++) {
    sumSq += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sumSq / buffer.length);
  if (rms < rmsGate) return null;

  const minLag = Math.max(2, Math.floor(sampleRate / maxHz));
  const maxLag = Math.min(Math.floor(buffer.length * 0.55), Math.ceil(sampleRate / minHz));
  const windowSize = Math.min(1024, buffer.length - maxLag - 1);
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

  // True McLeod Pitch Method (MPM): collect the peak of each positive lobe separated by <= 0 crossings
  const keyMaxima: Array<{ lag: number; val: number }> = [];
  let inPositiveLobe = false;
  let lobeBestLag = -1;
  let lobeBestVal = 0;

  // Wait for first negative/zero region after lag=minLag if we started inside the lag-0 autocorrelation lobe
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
  if (inPositiveLobe && lobeBestLag > minLag && lobeBestLag < maxLag && nsdf[lobeBestLag] >= nsdf[lobeBestLag + 1]) {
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

  // Subharmonic check: when 2nd harmonic is stronger than f0, f0 cancels at T/2 and reinforces at T,
  // so nsdf(2 * T_half) is STRICTLY higher than nsdf(T_half). A genuine upper-octave note has nsdf(2*T) <= nsdf(T).
  const doubleLag = chosen.lag * 2;
  if (doubleLag <= maxLag) {
    const subMatch = keyMaxima.find((m) => Math.abs(m.lag - doubleLag) <= Math.max(2, Math.round(doubleLag * 0.035)));
    if (subMatch && subMatch.val > chosen.val + 0.02) {
      chosen = subMatch;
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
