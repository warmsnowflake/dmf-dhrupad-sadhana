/**
 * Real-Time Vocal Fundamental Pitch Estimator (NSDF / McLeod Pitch Method)
 * Portable across Web AudioWorklet and React Native JSI / react-native-audio-api buffers.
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
}

export function estimateVocalPitchNSDF(
  buffer: Float32Array,
  sampleRate: number,
  options: PitchDetectorOptions = {}
): PitchDetectionResult | null {
  const minHz = options.minHz ?? 75;
  const maxHz = options.maxHz ?? 880;
  const rmsGate = options.rmsGate ?? 0.012;
  const clarityThreshold = options.clarityThreshold ?? 0.8;

  let sumSq = 0;
  for (let i = 0; i < buffer.length; i++) {
    sumSq += buffer[i] * buffer[i];
  }
  const rms = Math.sqrt(sumSq / buffer.length);
  if (rms < rmsGate) return null;

  const minLag = Math.max(2, Math.floor(sampleRate / maxHz));
  const maxLag = Math.min(Math.floor(buffer.length / 2), Math.ceil(sampleRate / minHz));
  const windowSize = Math.min(1024, buffer.length - maxLag - 1);
  if (windowSize <= 32) return null;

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

  // Pick the first local peak crossing clarityThreshold to avoid subharmonic octave drops
  let bestLag = -1;
  let bestPeak = 0;
  for (let lag = minLag + 1; lag <= maxLag; lag++) {
    const val = nsdf[lag];
    if (val >= clarityThreshold && val > nsdf[lag - 1] && val >= nsdf[lag + 1]) {
      if (val > bestPeak) {
        bestPeak = val;
        bestLag = lag;
        break;
      }
    }
  }

  if (bestLag < 0) return null;

  // Parabolic interpolation around bestLag for sub-cent precision
  const y1 = nsdf[bestLag - 1];
  const y2 = nsdf[bestLag];
  const y3 = nsdf[bestLag + 1];
  const denom = y1 - 2 * y2 + y3;
  const delta = Math.abs(denom) > 1e-9 ? (0.5 * (y1 - y3)) / denom : 0;
  const refinedLag = bestLag + Math.max(-0.5, Math.min(0.5, delta));

  return {
    frequencyHz: sampleRate / refinedLag,
    clarity: Math.min(1, bestPeak),
    rms,
  };
}
