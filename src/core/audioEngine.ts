/**
 * Hybrid Cross-Platform Audio Engine (Physical Modeling + Drop-in Studio Sample Pack)
 * Compatible with W3C Web Audio API (Expo Web) and react-native-audio-api (iOS CoreAudio & Android Oboe).
 */

import {
  type SwaraId,
  type TanpuraFirstString,
  type Temperament,
  computeEffectiveSaHz,
  getSwaraFrequency,
} from './shruti.ts';
import {
  type AtomicStroke,
  type LayakariMultiplier,
  PAKHAWAJ_TAALS,
  type PakhawajBol,
  type TaalDefinition,
  expandPakhawajBol,
} from './pakhawaj.ts';

export interface StudioSampleDescriptor {
  instrument: 'tanpura' | 'pakhawaj';
  key: string; // e.g. 'Sa_Kharaj', 'Sa_Madhya', 'Pa', 'Dha', 'Ta'
  recordedBaseHz: number;
  audioBuffer: AudioBuffer;
}

export type TanpuraSourceMode = 'youtube_mukund_dev' | 'custom_sample' | 'synth';

export interface MukundDevTanpuraRecording {
  id: string;
  youtubeId: string;
  youtubeUrl: string;
  title: string;
  baseSaHz: number;
  scaleLabel: string;
  firstString: TanpuraFirstString;
}

export const MUKUND_DEV_TANPURA_RECORDINGS: MukundDevTanpuraRecording[] = [
  {
    id: 'mukund_c_sapa',
    youtubeId: 'YGBl-cuPQB4',
    youtubeUrl: 'https://youtu.be/YGBl-cuPQB4',
    title: 'Mukund Dev Manual Tanpura — C (Sa–Pa)',
    baseSaHz: 130.81,
    scaleLabel: 'C3 (Safed 1)',
    firstString: 'Pa',
  },
  {
    id: 'mukund_c_sama',
    youtubeId: 'oT9g-tnuMZY',
    youtubeUrl: 'https://youtu.be/oT9g-tnuMZY',
    title: 'Mukund Dev Manual Tanpura — C (Sa–Ma)',
    baseSaHz: 130.81,
    scaleLabel: 'C3 (Safed 1)',
    firstString: 'Ma',
  },
  {
    id: 'mukund_gsharp_sapa',
    youtubeId: 'Yzf1ZAtLezI',
    youtubeUrl: 'https://youtu.be/Yzf1ZAtLezI',
    title: 'Mukund Dev Manual Tanpura — G# (Sa–Pa • Female)',
    baseSaHz: 207.65,
    scaleLabel: 'G#3 (Kali 4)',
    firstString: 'Pa',
  },
];

export function parseYouTubeVideoId(urlOrId: string): string | null {
  const trimmed = (urlOrId || '').trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

export interface SadhanaEngineState {
  isPlaying: boolean;
  isTanpuraEnabled: boolean;
  isJodiEnabled: boolean;
  isPakhawajEnabled: boolean;
  tanpuraSourceMode: TanpuraSourceMode;
  tanpuraYoutubeId: string;
  baseSaHz: number;
  fineCents: number;
  temperament: Temperament;
  tanpuraString1L: TanpuraFirstString;
  tanpuraString1R: TanpuraFirstString | 'same' | 'SaOct';
  pluckCycleBeats: 4 | 5 | 6;
  tanpuraBpm: number;
  jawariRichness: number; // 0.15 .. 1.0
  tanpuraVolume: number;  // 0 .. 1
  taalId: string;
  pakhawajBpm: number;
  layakari: LayakariMultiplier;
  pakhawajVolume: number; // 0 .. 1
}

export const DEFAULT_ENGINE_STATE: SadhanaEngineState = {
  isPlaying: false,
  isTanpuraEnabled: true,
  isJodiEnabled: true,
  isPakhawajEnabled: false,
  tanpuraSourceMode: 'youtube_mukund_dev',
  tanpuraYoutubeId: 'YGBl-cuPQB4', // Mukund Dev Manual Tanpura C (SA-PA)
  baseSaHz: 130.81, // C3 matching YGBl-cuPQB4 Manual Tanpura C (SA-PA)
  fineCents: 0,
  temperament: 'JI',
  tanpuraString1L: 'Pa',
  tanpuraString1R: 'same',
  pluckCycleBeats: 5,
  tanpuraBpm: 54,
  jawariRichness: 0.68,
  tanpuraVolume: 0.75,
  taalId: 'chautaal',
  pakhawajBpm: 72,
  layakari: 1,
  pakhawajVolume: 0.72,
};

export interface EngineCallbacks {
  onTanpuraPluck?: (side: 'L' | 'R', stringIndex: number) => void;
  onPakhawajMatra?: (matraIndex: number, bol: PakhawajBol, taal: TaalDefinition) => void;
}

const STRING1_TO_SWARA: Record<TanpuraFirstString, SwaraId> = {
  Pa: 'Pa',
  Ma: 'M1',
  Ni: 'N1',
  ni: 'n1',
  Dha: 'D2',
  Sa: 'Sa',
};

export class DhrupadAudioEngine {
  private ctx: AudioContext | null = null;
  private tanpuraBus: GainNode | null = null;
  private pakhawajBus: GainNode | null = null;
  private bodyWave: PeriodicWave | null = null;
  private jawariWave: PeriodicWave | null = null;
  private sampleBank = new Map<string, StudioSampleDescriptor[]>();

  private state: SadhanaEngineState = { ...DEFAULT_ENGINE_STATE };
  private callbacks: EngineCallbacks;
  private schedulerId: ReturnType<typeof setInterval> | null = null;

  private nextPluckL = 0;
  private nextPluckR = 0;
  private strIdxL = 0;
  private strIdxR = 0;
  private nextMatraTime = 0;
  private currentMatra = 0;

  constructor(callbacks: EngineCallbacks = {}) {
    this.callbacks = callbacks;
  }

  public getState(): SadhanaEngineState {
    return { ...this.state };
  }

  public registerStudioSample(sample: StudioSampleDescriptor): void {
    const bucketKey = `${sample.instrument}:${sample.key}`;
    const existing = this.sampleBank.get(bucketKey) ?? [];
    existing.push(sample);
    this.sampleBank.set(bucketKey, existing);
  }

  public ensureContext(): AudioContext | null {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    }
    const AC =
      (globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
        .AudioContext ??
      (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;

    this.ctx = new AC();
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.ratio.value = 4;

    this.tanpuraBus = this.ctx.createGain();
    this.pakhawajBus = this.ctx.createGain();

    const tumbaResonator = this.ctx.createBiquadFilter();
    tumbaResonator.type = 'peaking';
    tumbaResonator.frequency.value = 210;
    tumbaResonator.Q.value = 1.2;
    tumbaResonator.gain.value = 3.5;

    this.tanpuraBus.connect(tumbaResonator);
    tumbaResonator.connect(comp);
    this.pakhawajBus.connect(comp);
    comp.connect(this.ctx.destination);

    const harmonics = 20;
    const rBody = new Float32Array(harmonics);
    const iBody = new Float32Array(harmonics);
    const rJawari = new Float32Array(harmonics);
    const iJawari = new Float32Array(harmonics);
    for (let k = 1; k < harmonics; k++) {
      iBody[k] = k <= 7 ? 1 / Math.pow(k, 1.25) : 0.05 / k;
      iJawari[k] = k >= 3 ? Math.sin(k * 0.55) * (1 / Math.pow(k, 0.72)) : 0;
    }
    this.bodyWave = this.ctx.createPeriodicWave(rBody, iBody);
    this.jawariWave = this.ctx.createPeriodicWave(rJawari, iJawari);
    this.syncGainNodes();
    return this.ctx;
  }

  public updateState(patch: Partial<SadhanaEngineState>): SadhanaEngineState {
    const prevPakhawaj = this.state.isPakhawajEnabled;
    this.state = { ...this.state, ...patch };
    this.syncGainNodes();

    if (this.ctx && !prevPakhawaj && this.state.isPakhawajEnabled) {
      this.currentMatra = 0;
      this.nextMatraTime = this.ctx.currentTime + 0.05;
    }
    return this.getState();
  }

  public start(): SadhanaEngineState {
    const ctx = this.ensureContext();
    this.state.isPlaying = true;
    if (ctx) {
      this.strIdxL = 0;
      this.strIdxR = 0;
      this.currentMatra = 0;
      this.nextPluckL = ctx.currentTime + 0.05;
      this.nextPluckR = ctx.currentTime + 0.28;
      this.nextMatraTime = ctx.currentTime + 0.05;
      if (!this.schedulerId) {
        this.schedulerId = setInterval(() => this.tickScheduler(), 35);
      }
    }
    return this.getState();
  }

  public stop(): SadhanaEngineState {
    this.state.isPlaying = false;
    this.state.isPakhawajEnabled = false;
    if (this.schedulerId) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    return this.getState();
  }

  public auditionPakhawajBol(bol: PakhawajBol): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.scheduleBolEvents(bol, ctx.currentTime + 0.01, 0.45, bol === 'Dha');
  }

  private syncGainNodes(): void {
    if (!this.ctx || !this.tanpuraBus || !this.pakhawajBus) return;
    this.tanpuraBus.gain.setTargetAtTime(this.state.tanpuraVolume * 0.65, this.ctx.currentTime, 0.04);
    this.pakhawajBus.gain.setTargetAtTime(this.state.pakhawajVolume * 0.85, this.ctx.currentTime, 0.04);
  }

  private getStringFrequency(stringIdx: number, isRight: boolean): number {
    const saHz = computeEffectiveSaHz(this.state.baseSaHz, this.state.fineCents);
    const octShift = isRight && this.state.tanpuraString1R === 'SaOct' ? 1 : 0;
    if (stringIdx === 0) {
      const s1 =
        isRight && this.state.tanpuraString1R !== 'same' && this.state.tanpuraString1R !== 'SaOct'
          ? this.state.tanpuraString1R
          : this.state.tanpuraString1L;
      return getSwaraFrequency(STRING1_TO_SWARA[s1], saHz, -1 + octShift, this.state.temperament);
    }
    if (stringIdx === 1) return getSwaraFrequency('Sa', saHz, octShift, this.state.temperament);
    if (stringIdx === 2) return getSwaraFrequency('Sa', saHz, octShift, this.state.temperament) * 1.0005;
    return getSwaraFrequency('Sa', saHz, -1 + octShift, this.state.temperament);
  }

  private pluckTanpura(freqHz: number, time: number, pan: number, isKharaj: boolean): void {
    if (!this.ctx || !this.tanpuraBus || !this.bodyWave || !this.jawariWave) return;

    // If a studio sample pack is loaded, prefer pitched multi-sample playback
    const sampleKey = isKharaj ? 'tanpura:Sa_Kharaj' : 'tanpura:Sa_Madhya';
    const samples = this.sampleBank.get(sampleKey);
    if (samples && samples.length > 0) {
      const pick = samples[Math.floor(Math.random() * samples.length)];
      const src = this.ctx.createBufferSource();
      src.buffer = pick.audioBuffer;
      src.playbackRate.setValueAtTime(freqHz / pick.recordedBaseHz, time);
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, time);
      src.connect(panner);
      panner.connect(this.tanpuraBus);
      src.start(time);
      return;
    }

    const dur = isKharaj ? 6.4 : 5.4;
    const jawari = this.state.jawariRichness;
    const panner = this.ctx.createStereoPanner();
    panner.pan.setValueAtTime(pan, time);
    panner.connect(this.tanpuraBus);

    const oscBody = this.ctx.createOscillator();
    const gBody = this.ctx.createGain();
    oscBody.setPeriodicWave(this.bodyWave);
    oscBody.frequency.setValueAtTime(freqHz, time);
    gBody.gain.setValueAtTime(0.0001, time);
    gBody.gain.linearRampToValueAtTime(isKharaj ? 0.24 : 0.19, time + 0.045);
    gBody.gain.exponentialRampToValueAtTime(0.001, time + dur);
    oscBody.connect(gBody);
    gBody.connect(panner);
    oscBody.start(time);
    oscBody.stop(time + dur + 0.05);

    const oscJawari = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gJawari = this.ctx.createGain();
    oscJawari.setPeriodicWave(this.jawariWave);
    oscJawari.frequency.setValueAtTime(freqHz * 1.0011, time);

    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.4 + jawari * 1.6, time);
    const centerHz = Math.min(3200, Math.max(420, freqHz * (3.5 + jawari * 5)));
    filter.frequency.setValueAtTime(centerHz * 0.65, time);
    filter.frequency.exponentialRampToValueAtTime(centerHz * 1.45, time + 0.75);
    filter.frequency.exponentialRampToValueAtTime(centerHz * 0.7, time + dur * 0.85);

    gJawari.gain.setValueAtTime(0.0001, time);
    gJawari.gain.linearRampToValueAtTime(0.03 + jawari * 0.16, time + 0.52);
    gJawari.gain.exponentialRampToValueAtTime(0.0008, time + dur * 0.95);

    oscJawari.connect(filter);
    filter.connect(gJawari);
    gJawari.connect(panner);
    oscJawari.start(time);
    oscJawari.stop(time + dur + 0.05);
  }

  private triggerAtomicStroke(stroke: AtomicStroke, time: number, velocity: number): void {
    if (!this.ctx || !this.pakhawajBus) return;
    const sa = computeEffectiveSaHz(this.state.baseSaHz, this.state.fineCents);
    const dayanHz = sa < 170 ? sa * 2 : sa;
    const bayanHz = sa < 150 ? sa * 0.75 : sa * 0.5;

    if (stroke === 'BASS_OPEN' || stroke === 'BASS_GA') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(stroke === 'BASS_OPEN' ? bayanHz * 1.24 : bayanHz * 1.12, time);
      osc.frequency.exponentialRampToValueAtTime(stroke === 'BASS_OPEN' ? bayanHz * 0.94 : bayanHz * 0.85, time + 0.11);
      const dur = stroke === 'BASS_OPEN' ? 0.48 : 0.24;
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(0.42 * velocity, time + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, time + dur);
      osc.connect(g);
      g.connect(this.pakhawajBus);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    } else if (stroke === 'DAYAN_TA' || stroke === 'DAYAN_DIN') {
      [1, 2.0, 3.01].forEach((mult, idx) => {
        if (!this.ctx || !this.pakhawajBus) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(dayanHz * mult, time);
        const amp = (idx === 0 ? 0.24 : idx === 1 ? 0.11 : 0.04) * velocity;
        const dur = stroke === 'DAYAN_DIN' ? 0.44 / (idx + 1) : 0.32 / (idx + 0.8);
        g.gain.setValueAtTime(0.001, time);
        g.gain.linearRampToValueAtTime(amp, time + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
        osc.connect(g);
        g.connect(this.pakhawajBus);
        osc.start(time);
        osc.stop(time + dur + 0.02);
      });
    } else if (stroke === 'CLOSED') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(dayanHz * 1.35, time);
      osc.frequency.exponentialRampToValueAtTime(dayanHz * 0.75, time + 0.055);
      g.gain.setValueAtTime(0.24 * velocity, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.075);
      osc.connect(g);
      g.connect(this.pakhawajBus);
      osc.start(time);
      osc.stop(time + 0.085);
    }
  }

  private scheduleBolEvents(bol: PakhawajBol, matraTime: number, matraDurationSec: number, isSam: boolean): void {
    const events = expandPakhawajBol(bol, isSam);
    for (const ev of events) {
      const t = matraTime + ev.offsetFraction * matraDurationSec;
      for (const st of ev.strokes) {
        this.triggerAtomicStroke(st, t, ev.velocityScale);
      }
    }
  }

  private tickScheduler(): void {
    if (!this.state.isPlaying || !this.ctx) return;
    const lookahead = this.ctx.currentTime + 0.12;
    const tanpuraBeatSec = 60 / this.state.tanpuraBpm;

    const useSynthPlucks = this.state.tanpuraSourceMode === 'synth';

    while (this.nextPluckL < lookahead) {
      if (useSynthPlucks && this.state.isTanpuraEnabled && this.strIdxL < 4) {
        const sIdx = this.strIdxL;
        this.pluckTanpura(this.getStringFrequency(sIdx, false), this.nextPluckL, this.state.isJodiEnabled ? -0.36 : 0, sIdx === 3);
        const delayMs = Math.max(0, (this.nextPluckL - this.ctx.currentTime) * 1000);
        setTimeout(() => this.callbacks.onTanpuraPluck?.('L', sIdx), delayMs);
      }
      this.strIdxL = (this.strIdxL + 1) % this.state.pluckCycleBeats;
      this.nextPluckL += tanpuraBeatSec;
    }

    while (this.nextPluckR < lookahead) {
      if (useSynthPlucks && this.state.isTanpuraEnabled && this.state.isJodiEnabled && this.strIdxR < 4) {
        const sIdx = this.strIdxR;
        this.pluckTanpura(this.getStringFrequency(sIdx, true), this.nextPluckR, 0.36, sIdx === 3);
        const delayMs = Math.max(0, (this.nextPluckR - this.ctx.currentTime) * 1000);
        setTimeout(() => this.callbacks.onTanpuraPluck?.('R', sIdx), delayMs);
      }
      this.strIdxR = (this.strIdxR + 1) % this.state.pluckCycleBeats;
      this.nextPluckR += tanpuraBeatSec * 1.022;
    }

    if (this.state.isPakhawajEnabled) {
      const taal = PAKHAWAJ_TAALS.find((t) => t.id === this.state.taalId) ?? PAKHAWAJ_TAALS[0];
      const matraSec = 60 / this.state.pakhawajBpm;
      while (this.nextMatraTime < lookahead) {
        const m = this.currentMatra % taal.matras;
        const bol = taal.bols[m];
        this.scheduleBolEvents(bol, this.nextMatraTime, matraSec, m === 0);
        const delayMs = Math.max(0, (this.nextMatraTime - this.ctx.currentTime) * 1000);
        setTimeout(() => this.callbacks.onPakhawajMatra?.(m, bol, taal), delayMs);
        this.currentMatra = (m + 1) % taal.matras;
        this.nextMatraTime += matraSec;
      }
    }
  }
}
