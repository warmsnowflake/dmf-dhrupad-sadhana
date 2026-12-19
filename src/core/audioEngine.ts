/**
 * Hybrid Cross-Platform Acoustic Dhrupad Audio Engine
 * - Physical Miraj Manual Tanpura (C.V. Raman curved-bridge Jiva grazing + Tumba gourd + room IR)
 *   across all 12 chromatic scales (G2 through C4) + continuous +/-50 cent fine tuning
 * - Optional drop-in Studio Sample Pack override
 * - Sa-tuned Pakhawaj Theka & Layakari engine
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
import {
  type CircularMirajLoopResult,
  type MirajVoicingId,
  buildMirajRoomImpulseChannels,
  encodeStereoInt16WAV,
  encodeWavBytesToDataUri,
  renderCircularMirajLoop,
  synthesizeMirajStringPCM,
} from './mirajTanpura.ts';

export type { MirajVoicingId };

export interface MirajVoicingPreset {
  id: MirajVoicingId;
  title: string;
  subtitle: string;
  defaultJawari: number;
  defaultBpm: number;
  jodiDefault: boolean;
}

export const MIRAJ_VOICING_PRESETS: MirajVoicingPreset[] = [
  {
    id: 'meditative',
    title: 'Manual Miraj Tanpura (Warm Meditative)',
    subtitle: 'Hand-plucked Miraj gourd warmth, velvet cotton Jiva bloom & natural room resonance',
    defaultJawari: 0.62,
    defaultBpm: 46,
    jodiDefault: false,
  },
  {
    id: 'deep_kharaj',
    title: 'Deep Male Kharaj Miraj (Heavy Pital Brass)',
    subtitle: 'Enhanced lower-octave brass Kharaj & Swayambhu Gandhar overtones for morning Sadhana',
    defaultJawari: 0.58,
    defaultBpm: 44,
    jodiDefault: false,
  },
  {
    id: 'concert_jodi',
    title: 'Concert Jodi Tanpuras (Dual Stereo)',
    subtitle: 'Left & Right Miraj Tanpuras gently drifting across the stereo stage',
    defaultJawari: 0.68,
    defaultBpm: 52,
    jodiDefault: true,
  },
];

export interface StudioSampleDescriptor {
  instrument: 'tanpura' | 'pakhawaj';
  key: string;
  recordedBaseHz: number;
  audioBuffer: AudioBuffer;
}

export interface SadhanaEngineState {
  isPlaying: boolean;
  isTanpuraEnabled: boolean;
  isJodiEnabled: boolean;
  isPakhawajEnabled: boolean;
  mirajVoicing: MirajVoicingId;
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
  isJodiEnabled: false, // Single authentic hand-plucked Manual Miraj Tanpura by default
  isPakhawajEnabled: false,
  mirajVoicing: 'meditative',
  baseSaHz: 138.59, // C#3 (all 12 scales G2..C4 supported identically)
  fineCents: 0,
  temperament: 'JI',
  tanpuraString1L: 'Pa',
  tanpuraString1R: 'same',
  pluckCycleBeats: 5,
  tanpuraBpm: 46, // Meditative hand-plucked Dhrupad laya
  jawariRichness: 0.62,
  tanpuraVolume: 0.78,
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
  private sampleBank = new Map<string, StudioSampleDescriptor[]>();
  private mirajCache = new Map<string, { buf: AudioBuffer; baseHz: number }>();
  private mirajPcmCache = new Map<string, { pcm: Float32Array; baseHz: number }>();
  private bgAudioEl: HTMLAudioElement | null = null;
  private bgLoopUrl: string | null = null;
  private bgLoopBaseSaHz = 130.81;
  private bgLoopKey = '';
  private bgLoopResult: CircularMirajLoopResult | null = null;
  private lastPluckUiCursor = -1;
  private userStoppedIntentionally = true;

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

  private enforcePlaybackAudioSession(): void {
    const nav = (globalThis as unknown as { navigator?: { audioSession?: { type: string } } }).navigator;
    if (nav?.audioSession) {
      try {
        nav.audioSession.type = 'playback';
      } catch {
        // ignore unsupported browser audioSession assignment
      }
    }
  }

  private canUseNativeBackgroundAudio(): boolean {
    return typeof Audio !== 'undefined' && this.sampleBank.size === 0;
  }

  private ensureBackgroundAudioElement(): HTMLAudioElement | null {
    if (!this.canUseNativeBackgroundAudio()) return null;
    if (this.bgAudioEl) return this.bgAudioEl;

    const el = new Audio();
    el.loop = true;
    el.preload = 'auto';
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    (el as unknown as { preservesPitch?: boolean; mozPreservesPitch?: boolean; webkitPreservesPitch?: boolean }).preservesPitch = false;
    (el as unknown as { mozPreservesPitch?: boolean }).mozPreservesPitch = false;
    (el as unknown as { webkitPreservesPitch?: boolean }).webkitPreservesPitch = false;

    const doc = (globalThis as unknown as { document?: Document }).document;
    if (doc?.body) {
      el.style.display = 'none';
      doc.body.appendChild(el);
    }

    el.addEventListener('ended', () => {
      if (this.state.isPlaying && !this.userStoppedIntentionally && this.state.isTanpuraEnabled) {
        el.loop = true;
        try {
          el.currentTime = 0;
        } catch {
          // ignore seek error on reset
        }
        void el.play().catch(() => {});
      }
    });

    el.addEventListener('pause', () => {
      if (this.state.isPlaying && !this.userStoppedIntentionally && this.state.isTanpuraEnabled) {
        for (const delay of [90, 420, 1200]) {
          setTimeout(() => {
            if (this.state.isPlaying && !this.userStoppedIntentionally && this.bgAudioEl?.paused) {
              void this.bgAudioEl.play().catch(() => {});
            }
          }, delay);
        }
      }
    });

    el.addEventListener('error', () => {
      if (this.state.isPlaying && !this.userStoppedIntentionally) {
        this.bgLoopKey = '';
        this.syncBackgroundTanpuraStream(true);
      }
    });

    this.bgAudioEl = el;
    return el;
  }

  private computeLoopSignature(): string {
    return [
      this.state.baseSaHz.toFixed(2),
      this.state.temperament,
      this.state.tanpuraString1L,
      this.state.tanpuraString1R,
      this.state.isJodiEnabled ? '1' : '0',
      this.state.pluckCycleBeats,
      Math.round(this.state.tanpuraBpm),
      Math.round(this.state.jawariRichness * 25),
      this.state.mirajVoicing,
    ].join('|');
  }

  private syncBackgroundTanpuraStream(forcePlay = false): void {
    const el = this.ensureBackgroundAudioElement();
    if (!el) return;

    if (!this.state.isPlaying || !this.state.isTanpuraEnabled) {
      if (!el.paused) el.pause();
      return;
    }

    this.enforcePlaybackAudioSession();
    const sig = this.computeLoopSignature();
    if (sig !== this.bgLoopKey || !this.bgLoopUrl) {
      const savedFine = this.state.fineCents;
      const baseSa = this.state.baseSaHz;
      const calcBaseFreq = (sIdx: number, isRight: boolean): number => {
        const octShift = isRight && this.state.tanpuraString1R === 'SaOct' ? 1 : 0;
        if (sIdx === 0) {
          const s1 =
            isRight && this.state.tanpuraString1R !== 'same' && this.state.tanpuraString1R !== 'SaOct'
              ? this.state.tanpuraString1R
              : this.state.tanpuraString1L;
          return getSwaraFrequency(STRING1_TO_SWARA[s1], baseSa, -1 + octShift, this.state.temperament);
        }
        if (sIdx === 1 || sIdx === 2) return getSwaraFrequency('Sa', baseSa, octShift, this.state.temperament);
        return getSwaraFrequency('Sa', baseSa, -1 + octShift, this.state.temperament);
      };

      const freqsL: [number, number, number, number] = [
        calcBaseFreq(0, false),
        calcBaseFreq(1, false),
        calcBaseFreq(2, false),
        calcBaseFreq(3, false),
      ];
      const freqsR: [number, number, number, number] = [
        calcBaseFreq(0, true),
        calcBaseFreq(1, true),
        calcBaseFreq(2, true),
        calcBaseFreq(3, true),
      ];

      const loopRes = renderCircularMirajLoop({
        stringFreqsL: freqsL,
        stringFreqsR: freqsR,
        cycleLen: this.state.pluckCycleBeats,
        bpm: this.state.tanpuraBpm,
        jawari: this.state.jawariRichness,
        voicing: this.state.mirajVoicing,
        jodiEnabled: this.state.isJodiEnabled,
        stringCache: this.mirajPcmCache,
      });

      const wavBytes = encodeStereoInt16WAV(
        loopRes.left,
        loopRes.right,
        loopRes.sampleRate,
        Math.max(0.05, Math.min(1, this.state.tanpuraVolume * 0.92))
      );
      this.bgLoopUrl = encodeWavBytesToDataUri(wavBytes);
      this.bgLoopBaseSaHz = baseSa;
      this.bgLoopKey = sig;
      this.bgLoopResult = loopRes;
      this.lastPluckUiCursor = -1;

      el.src = this.bgLoopUrl;
      el.loop = true;
      (el as unknown as { preservesPitch?: boolean }).preservesPitch = false;
      const effectiveSa = computeEffectiveSaHz(baseSa, savedFine);
      el.playbackRate = Math.max(0.5, Math.min(2.0, effectiveSa / baseSa));
      el.volume = Math.max(0, Math.min(1, this.state.tanpuraVolume * 0.92));

      void el.play().catch(() => {});
      this.syncMediaSessionMetadata();
      return;
    }

    const effectiveSa = computeEffectiveSaHz(this.state.baseSaHz, this.state.fineCents);
    el.playbackRate = Math.max(0.5, Math.min(2.0, effectiveSa / this.bgLoopBaseSaHz));
    el.volume = Math.max(0, Math.min(1, this.state.tanpuraVolume * 0.92));
    if (forcePlay || el.paused) {
      void el.play().catch(() => {});
    }
    this.syncMediaSessionMetadata();
  }

  private syncMediaSessionMetadata(): void {
    const nav = (globalThis as unknown as {
      navigator?: {
        mediaSession?: {
          metadata: unknown;
          playbackState: string;
          setActionHandler?: (action: string, handler: (() => void) | null) => void;
        };
      };
    }).navigator;
    if (!nav?.mediaSession) return;
    try {
      const MM = (globalThis as unknown as { MediaMetadata?: new (init: Record<string, unknown>) => unknown })
        .MediaMetadata;
      if (MM) {
        const saHz = computeEffectiveSaHz(this.state.baseSaHz, this.state.fineCents);
        nav.mediaSession.metadata = new MM({
          title: `Miraj Tanpura • ${saHz.toFixed(1)} Hz (${this.state.tanpuraString1L}–Sa–Sa–Sạ)`,
          artist: 'Guru Mukund Dev Sahoo • DMF Dhrupad Sadhana',
          album: 'Padma Shri Gundecha Brothers Parampara',
        });
      }
      nav.mediaSession.playbackState = this.state.isPlaying ? 'playing' : 'paused';
      nav.mediaSession.setActionHandler?.('play', () => {
        if (!this.state.isPlaying) this.start();
        else this.healAudioSession();
      });
      nav.mediaSession.setActionHandler?.('pause', () => {
        if (this.state.isPlaying) this.stop();
      });
      nav.mediaSession.setActionHandler?.('stop', () => {
        if (this.state.isPlaying) this.stop();
      });
    } catch {
      // ignore partial MediaSession implementations
    }
  }

  public ensureContext(): AudioContext | null {
    this.enforcePlaybackAudioSession();
    if (this.ctx) {
      const st = this.ctx.state as string;
      if (st === 'closed') {
        this.ctx = null;
      } else {
        if (st === 'suspended' || st === 'interrupted') {
          void this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      }
    }
    const AC =
      (globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext })
        .AudioContext ??
      (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;

    this.ctx = new AC();
    this.ctx.onstatechange = () => {
      if (!this.ctx) return;
      const st = this.ctx.state as string;
      if ((this.state.isPlaying || this.activeKharajStep) && (st === 'suspended' || st === 'interrupted')) {
        void this.ctx.resume().catch(() => {});
      }
    };

    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -10;
    comp.ratio.value = 3.5;

    this.tanpuraBus = this.ctx.createGain();
    this.pakhawajBus = this.ctx.createGain();

    // Intimate wooden practice-room convolution reverb (84% dry + 22% room ambience)
    const dryGain = this.ctx.createGain();
    dryGain.gain.value = 0.84;
    const wetGain = this.ctx.createGain();
    wetGain.gain.value = 0.22;

    const convolver = this.ctx.createConvolver();
    const [irL, irR] = buildMirajRoomImpulseChannels(this.ctx.sampleRate);
    const irBuf = this.ctx.createBuffer(2, irL.length, this.ctx.sampleRate);
    irBuf.getChannelData(0).set(irL);
    irBuf.getChannelData(1).set(irR);
    convolver.buffer = irBuf;

    this.tanpuraBus.connect(dryGain);
    this.tanpuraBus.connect(convolver);
    convolver.connect(wetGain);
    dryGain.connect(comp);
    wetGain.connect(comp);

    this.pakhawajBus.connect(comp);
    comp.connect(this.ctx.destination);
    this.masterComp = comp;

    this.syncGainNodes();
    return this.ctx;
  }

  /**
   * Self-heals both native background `<audio>` and WebAudio `AudioContext` after
   * switching apps, lock/unlock, phone calls, or Car Bluetooth A2DP/HFP route transitions.
   */
  public healAudioSession(): void {
    this.enforcePlaybackAudioSession();
    if (this.state.isPlaying && this.canUseNativeBackgroundAudio()) {
      this.syncBackgroundTanpuraStream(true);
    }

    if (!this.ctx) {
      if (this.state.isPlaying || this.activeKharajStep) {
        this.ensureContext();
      }
      return;
    }

    const st = this.ctx.state as string;
    if (st === 'closed') {
      this.rebuildAudioContext();
      return;
    }
    if (st === 'suspended' || st === 'interrupted') {
      void this.ctx.resume().catch(() => {});
    }

    // Watchdog probe for Bluetooth sample-rate switches that leave AudioContext clock frozen
    if (this.state.isPlaying || this.activeKharajStep) {
      const snapCtx = this.ctx;
      const t0 = snapCtx.currentTime;
      setTimeout(() => {
        if (this.ctx !== snapCtx) return;
        const curState = snapCtx.state as string;
        const clockFrozen = curState === 'running' && Math.abs(snapCtx.currentTime - t0) < 0.001;
        if (curState === 'closed' || clockFrozen) {
          this.rebuildAudioContext();
        } else if ((this.state.isPlaying || this.activeKharajStep) && (curState === 'suspended' || curState === 'interrupted')) {
          void snapCtx.resume().catch(() => {});
        }
      }, 240);
    }
  }

  private rebuildAudioContext(): void {
    const savedKharaj = this.activeKharajStep ? { ...this.activeKharajStep } : null;
    if (this.ctx) {
      try {
        void this.ctx.close().catch(() => {});
      } catch {
        // ignore close error on dead context
      }
    }
    this.ctx = null;
    this.tanpuraBus = null;
    this.pakhawajBus = null;
    this.masterComp = null;
    this.kharajOsc = null;
    this.kharajFilter = null;
    this.kharajGain = null;
    this.activeKharajStep = null;
    this.mirajCache.clear();

    const fresh = this.ensureContext();
    if (!fresh) return;

    this.nextPluckL = fresh.currentTime + 0.05;
    this.nextPluckR = fresh.currentTime + 0.34;
    this.nextMatraTime = fresh.currentTime + 0.05;

    if (savedKharaj) {
      this.toggleKharajTone(savedKharaj.id, savedKharaj.swaraId, savedKharaj.octaveOffset);
    }
  }

  private masterComp: DynamicsCompressorNode | null = null;
  private kharajOsc: OscillatorNode | null = null;
  private kharajFilter: BiquadFilterNode | null = null;
  private kharajGain: GainNode | null = null;
  private activeKharajStep: { id: string; swaraId: SwaraId; octaveOffset: number } | null = null;

  public stopKharajTone(): void {
    if (this.kharajOsc) {
      const osc = this.kharajOsc;
      const gain = this.kharajGain;
      this.kharajOsc = null;
      this.kharajFilter = null;
      this.kharajGain = null;
      try {
        if (gain && this.ctx) {
          gain.gain.cancelScheduledValues(this.ctx.currentTime);
          gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.018);
        }
        osc.stop(this.ctx ? this.ctx.currentTime + 0.08 : 0);
      } catch {
        try {
          osc.stop();
        } catch {
          // ignore already-stopped oscillator
        }
      }
    }
    this.activeKharajStep = null;
  }

  public toggleKharajTone(stepId: string, swaraId: SwaraId, octaveOffset: number): string | null {
    const ctx = this.ensureContext();
    const wasSame = this.activeKharajStep?.id === stepId;
    this.stopKharajTone();
    if (wasSame || !ctx || !this.masterComp) {
      return null;
    }

    const saHz = computeEffectiveSaHz(this.state.baseSaHz, this.state.fineCents);
    const freq = getSwaraFrequency(swaraId, saHz, octaveOffset, this.state.temperament);

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const nHarm = 16;
    const real = new Float32Array(nHarm);
    const imag = new Float32Array(nHarm);
    for (let k = 1; k < nHarm; k++) {
      imag[k] = k <= 7 ? 1 / Math.pow(k, 1.25) : 0.05 / k;
    }
    osc.setPeriodicWave(ctx.createPeriodicWave(real, imag));
    osc.frequency.value = freq;

    filter.type = 'lowpass';
    filter.frequency.value = freq * 4.5;

    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(0.16, ctx.currentTime, 0.02);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterComp);
    osc.start();

    this.kharajOsc = osc;
    this.kharajFilter = filter;
    this.kharajGain = gain;
    this.activeKharajStep = { id: stepId, swaraId, octaveOffset };
    return stepId;
  }

  private syncKharajToneFrequency(): void {
    if (!this.ctx || !this.kharajOsc || !this.activeKharajStep) return;
    const saHz = computeEffectiveSaHz(this.state.baseSaHz, this.state.fineCents);
    const freq = getSwaraFrequency(
      this.activeKharajStep.swaraId,
      saHz,
      this.activeKharajStep.octaveOffset,
      this.state.temperament
    );
    this.kharajOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.025);
    if (this.kharajFilter) {
      this.kharajFilter.frequency.setTargetAtTime(freq * 4.5, this.ctx.currentTime, 0.025);
    }
  }

  public updateState(patch: Partial<SadhanaEngineState>): SadhanaEngineState {
    const prevPakhawaj = this.state.isPakhawajEnabled;
    this.state = { ...this.state, ...patch };
    this.syncGainNodes();
    this.syncKharajToneFrequency();
    if (this.state.isPlaying && this.canUseNativeBackgroundAudio()) {
      this.syncBackgroundTanpuraStream(false);
    }

    if (this.ctx && !prevPakhawaj && this.state.isPakhawajEnabled) {
      this.currentMatra = 0;
      this.nextMatraTime = this.ctx.currentTime + 0.05;
    }
    return this.getState();
  }

  public start(): SadhanaEngineState {
    this.userStoppedIntentionally = false;
    const ctx = this.ensureContext();
    this.state.isPlaying = true;
    if (this.canUseNativeBackgroundAudio()) {
      this.syncBackgroundTanpuraStream(true);
    }
    if (ctx) {
      this.strIdxL = 0;
      this.strIdxR = 0;
      this.currentMatra = 0;
      this.nextPluckL = ctx.currentTime + 0.05;
      this.nextPluckR = ctx.currentTime + 0.34;
      this.nextMatraTime = ctx.currentTime + 0.05;
      if (!this.schedulerId) {
        this.schedulerId = setInterval(() => this.tickScheduler(), 35);
      }
    }
    return this.getState();
  }

  public stop(): SadhanaEngineState {
    this.userStoppedIntentionally = true;
    this.state.isPlaying = false;
    this.state.isPakhawajEnabled = false;
    if (this.bgAudioEl && !this.bgAudioEl.paused) {
      this.bgAudioEl.pause();
    }
    this.syncMediaSessionMetadata();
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
    this.tanpuraBus.gain.setTargetAtTime(this.state.tanpuraVolume * 0.88, this.ctx.currentTime, 0.04);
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
    if (stringIdx === 2) return getSwaraFrequency('Sa', saHz, octShift, this.state.temperament);
    return getSwaraFrequency('Sa', saHz, -1 + octShift, this.state.temperament);
  }

  private getOrBuildMirajBuffer(stringIdx: number, targetHz: number): { buf: AudioBuffer; baseHz: number } | null {
    if (!this.ctx) return null;
    const role: 'first' | 'sa1' | 'sa2' | 'kharaj' =
      stringIdx === 0 ? 'first' : stringIdx === 1 ? 'sa1' : stringIdx === 2 ? 'sa2' : 'kharaj';
    // Quantize cache key to nearest semitone + jawari step (exact fine-cent tuning applied via playbackRate!)
    const semiBucket = Math.round(12 * Math.log2(targetHz / 110));
    const bucketHz = 110 * Math.pow(2, semiBucket / 12);
    const jawBucket = Math.round(this.state.jawariRichness * 20);
    const key = `${role}:${semiBucket}:${jawBucket}:${this.state.mirajVoicing}`;

    let entry = this.mirajCache.get(key);
    if (!entry) {
      if (this.mirajCache.size > 32) {
        const oldest = this.mirajCache.keys().next().value;
        if (oldest) this.mirajCache.delete(oldest);
      }
      const pcm = synthesizeMirajStringPCM({
        freqHz: bucketHz,
        sampleRate: 24000,
        stringRole: role,
        jawari: this.state.jawariRichness,
        voicing: this.state.mirajVoicing,
      });
      const buf = this.ctx.createBuffer(1, pcm.length, 24000);
      buf.getChannelData(0).set(pcm);
      entry = { buf, baseHz: bucketHz };
      this.mirajCache.set(key, entry);
    }
    return entry;
  }

  private pluckTanpura(stringIdx: number, freqHz: number, time: number, pan: number): void {
    if (!this.ctx || !this.tanpuraBus) return;
    const isKharaj = stringIdx === 3;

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

    const miraj = this.getOrBuildMirajBuffer(stringIdx, freqHz);
    if (!miraj) return;

    const src = this.ctx.createBufferSource();
    src.buffer = miraj.buf;
    src.playbackRate.setValueAtTime(freqHz / miraj.baseHz, time);

    const g = this.ctx.createGain();
    // Subtle human fingertip velocity variation (+/-3.5%)
    g.gain.setValueAtTime(0.965 + Math.random() * 0.07, time);

    const panner = this.ctx.createStereoPanner();
    panner.pan.setValueAtTime(pan, time);

    src.connect(g);
    g.connect(panner);
    panner.connect(this.tanpuraBus);
    src.start(time);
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
    if (!this.state.isPlaying) return;

    if (this.canUseNativeBackgroundAudio()) {
      if (this.bgAudioEl && !this.bgAudioEl.paused && this.bgLoopResult && this.state.isTanpuraEnabled) {
        const dur = this.bgLoopResult.loopDurationSec;
        if (dur > 0) {
          const cur = this.bgAudioEl.currentTime % dur;
          const prev = this.lastPluckUiCursor;
          for (const ev of this.bgLoopResult.pluckEvents) {
            const hit =
              prev >= 0 &&
              (cur >= prev ? ev.timeSec > prev && ev.timeSec <= cur : ev.timeSec > prev || ev.timeSec <= cur);
            if (hit) {
              this.callbacks.onTanpuraPluck?.(ev.side, ev.stringIndex);
            }
          }
          this.lastPluckUiCursor = cur;
        }
      }
    } else if (this.ctx) {
      if (this.nextPluckL < this.ctx.currentTime - 0.25) this.nextPluckL = this.ctx.currentTime + 0.04;
      if (this.nextPluckR < this.ctx.currentTime - 0.25) this.nextPluckR = this.ctx.currentTime + 0.30;
      const lookahead = this.ctx.currentTime + 0.12;
      const tanpuraBeatSec = 60 / this.state.tanpuraBpm;

      while (this.nextPluckL < lookahead) {
        if (this.state.isTanpuraEnabled && this.strIdxL < 4) {
          const sIdx = this.strIdxL;
          const humanJitter = (Math.random() - 0.5) * 0.022;
          const pluckTime = Math.max(this.ctx.currentTime + 0.005, this.nextPluckL + humanJitter);
          this.pluckTanpura(sIdx, this.getStringFrequency(sIdx, false), pluckTime, this.state.isJodiEnabled ? -0.32 : 0);
          const delayMs = Math.max(0, (pluckTime - this.ctx.currentTime) * 1000);
          setTimeout(() => this.callbacks.onTanpuraPluck?.('L', sIdx), delayMs);
        }
        this.strIdxL = (this.strIdxL + 1) % this.state.pluckCycleBeats;
        this.nextPluckL += tanpuraBeatSec;
      }

      while (this.nextPluckR < lookahead) {
        if (this.state.isTanpuraEnabled && this.state.isJodiEnabled && this.strIdxR < 4) {
          const sIdx = this.strIdxR;
          const humanJitter = (Math.random() - 0.5) * 0.022;
          const pluckTime = Math.max(this.ctx.currentTime + 0.005, this.nextPluckR + humanJitter);
          this.pluckTanpura(sIdx, this.getStringFrequency(sIdx, true), pluckTime, 0.32);
          const delayMs = Math.max(0, (pluckTime - this.ctx.currentTime) * 1000);
          setTimeout(() => this.callbacks.onTanpuraPluck?.('R', sIdx), delayMs);
        }
        this.strIdxR = (this.strIdxR + 1) % this.state.pluckCycleBeats;
        this.nextPluckR += tanpuraBeatSec * 1.022;
      }
    }

    if (this.state.isPakhawajEnabled && this.ctx) {
      if (this.nextMatraTime < this.ctx.currentTime - 0.25) {
        this.nextMatraTime = this.ctx.currentTime + 0.04;
      }
      const lookahead = this.ctx.currentTime + 0.12;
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
