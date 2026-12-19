#!/usr/bin/env node
/**
 * Permanent Guardrail Verification Suite for Zero-Break Continuous Tanpura Playback
 * Prevents regressions where Tanpura stops or glitches/breaks due to:
 *  1. Service Worker intercepting audio / Range / blob: / data: streams
 *  2. Short 13-second single-<audio loop> EOF decoder seek gaps & non-zero endpoint pops
 *  3. Async IndexedDB boot hydration overwriting <audio>.src after user tap
 *  4. Unprivileged setTimeout timers mutating <audio>.src outside iOS user gestures
 *  5. Watchdog false-triggering on baseline tick or failing to take over on genuine stall
 *  6. Dual-deck Hann overlap handoff dropping out between Deck A and Deck B
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const swSrc = fs.readFileSync(path.join(ROOT, 'docs/sw.js'), 'utf8');
const appSrc = fs.readFileSync(path.join(ROOT, 'docs/app.js'), 'utf8');
const htmlSrc = fs.readFileSync(path.join(ROOT, 'docs/index.html'), 'utf8');

// --- GUARDRAIL 1: Static Service Worker, Dual-Deck & Gesture-Safety Audit ---
assert.ok(
  swSrc.includes("event.request.headers.has('range')") &&
    swSrc.includes("event.request.destination === 'audio'") &&
    swSrc.includes('url.origin !== self.location.origin'),
  'Guardrail 1 FAILED: docs/sw.js must bypass cross-origin/data:/blob:, audio destination, and HTTP Range requests'
);

assert.ok(
  appSrc.includes('buildTiledSeamlessWavDataUri') &&
    appSrc.includes('checkDualDeckOverlapHandoff') &&
    htmlSrc.includes('id="bgTanpuraAudioB"') &&
    !appSrc.includes('bgLoopBlobUrl') &&
    !appSrc.includes('scheduleBackgroundTanpuraRefresh'),
  'Guardrail 2 FAILED: docs/app.js & docs/index.html must use multi-minute tiled data-URI + dual-deck overlap handoff'
);

const bootFnMatch = appSrc.match(/async function initTanpuraSourceOnBoot\(\)\s*\{[\s\S]*?\n\}/);
assert.ok(bootFnMatch, 'Missing initTanpuraSourceOnBoot');
const bootBody = bootFnMatch[0];
assert.ok(
  bootBody.indexOf('dmf_miraj_voicing') < bootBody.indexOf('await getAllClipsFromDB()'),
  'Guardrail 2b FAILED: initTanpuraSourceOnBoot must hydrate dmf_miraj_voicing synchronously BEFORE awaiting IndexedDB'
);

// --- GUARDRAIL 2: iOS Gesture Race, Tiled WAV Bit-Exact Seam Audit & Watchdog Non-Glitch Simulation ---
async function runIosAndSeamlessWavAudit() {
  let nowMs = 0;
  let userGestureActive = false;
  let rejectedPlayCount = 0;
  let unprivilegedDeckASrcSwapCount = 0;
  const timers = [];
  let timerSeq = 1;

  const DEFAULTS = {
    selSa: '138.59',
    selPluckCycle: '5',
    rngTanpuraTempo: '46',
    rngJawari: '62',
    rngTanpuraVol: '78',
    rngPakhawajVol: '78',
    selRaga: 'bhupali',
    selStr1: 'Pa',
    selStr1R: 'same',
    selTaal: 'chautaal',
    selChhandTaal: 'aditaal16',
    rngLaya: '60',
    selLayakari: '1',
    selTanpuraSource: 'meditative',
    selChhandAdvance: '2',
  };

  const els = {};
  const mkEl = (id) => ({
    id,
    value: DEFAULTS[id] ?? '0',
    checked: id === 'chkTanpura',
    options: [{ value: '138.59' }, { value: 'meditative' }],
    selectedOptions: [{ textContent: 'C#3' }],
    textContent: '',
    innerHTML: '',
    style: {},
    classList: { add() {}, remove() {}, toggle() {} },
    setAttribute() {},
    appendChild() {},
    getContext: () => ({
      clearRect() {},
      fillRect() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      stroke() {},
      fillText() {},
      arc() {},
      fill() {},
    }),
  });

  const makeMockAudioDeck = (id, trackGestureOnSrc) => ({
    id,
    loop: false,
    preload: '',
    style: {},
    paused: true,
    ended: false,
    error: null,
    currentTime: 0,
    duration: 240,
    volume: 1,
    playbackRate: 1,
    listeners: {},
    setAttribute() {},
    addEventListener(ev, fn) {
      (this.listeners[ev] = this.listeners[ev] || []).push(fn);
    },
    set src(v) {
      this._src = v;
      this.paused = true;
      this.currentTime = 0;
      if (trackGestureOnSrc && !userGestureActive) {
        unprivilegedDeckASrcSwapCount++;
      }
      (this.listeners.loadedmetadata || []).splice(0).forEach((fn) => fn());
    },
    get src() {
      return this._src;
    },
    play() {
      if (!userGestureActive && this._strictGestureRequired) {
        rejectedPlayCount++;
        return Promise.reject(new Error('NotAllowedError'));
      }
      this.paused = false;
      this._strictGestureRequired = false;
      (this.listeners.playing || []).forEach((fn) => fn());
      return Promise.resolve();
    },
    pause() {
      this.paused = true;
      (this.listeners.pause || []).forEach((fn) => fn());
    },
  });

  els.bgTanpuraAudio = makeMockAudioDeck('bgTanpuraAudio', true);
  els.bgTanpuraAudioB = makeMockAudioDeck('bgTanpuraAudioB', false);

  const domLoaded = [];
  const sandbox = {
    console,
    Math,
    Float32Array,
    Float64Array,
    Int16Array,
    Uint8Array,
    ArrayBuffer,
    DataView,
    Map,
    Set,
    Promise,
    Error,
    Number,
    String,
    Boolean,
    Array,
    Object,
    JSON,
    Date,
    parseFloat,
    parseInt,
    isNaN,
    isFinite,
    btoa: (str) => Buffer.from(str, 'binary').toString('base64'),
    performance: { now: () => nowMs },
    localStorage: { getItem: () => null, setItem: () => {} },
    indexedDB: {
      open() {
        const req = {};
        sandbox.setTimeout(() => {
          req.result = {
            transaction: () => ({
              objectStore: () => ({
                getAll: () => {
                  const r = {};
                  sandbox.setTimeout(() => {
                    r.result = [];
                    if (r.onsuccess) r.onsuccess();
                  }, 1400);
                  return r;
                },
              }),
            }),
          };
          if (req.onsuccess) req.onsuccess();
        }, 700);
        return req;
      },
    },
    Audio: class {
      get volume() {
        return 1;
      }
      set volume(_) {}
    },
    setTimeout(fn, ms) {
      const id = timerSeq++;
      timers.push({ id, time: nowMs + (ms || 0), fn });
      timers.sort((a, b) => a.time - b.time);
      return id;
    },
    clearTimeout(id) {
      const idx = timers.findIndex((t) => t.id === id);
      if (idx >= 0) timers.splice(idx, 1);
    },
    setInterval: () => timerSeq++,
    clearInterval: () => {},
    requestAnimationFrame: () => {},
    navigator: { audioSession: { type: 'ambient' } },
    window: {
      addEventListener(ev, fn) {
        if (ev === 'DOMContentLoaded') domLoaded.push(fn);
      },
      AudioContext: class {
        constructor() {
          this.state = 'running';
          this.currentTime = 0;
          this.sampleRate = 44100;
          this.destination = {};
        }
        createGain() {
          return { gain: { value: 1, setValueAtTime() {}, setTargetAtTime() {} }, connect() {} };
        }
        createDynamicsCompressor() {
          return { threshold: {}, ratio: {}, connect() {} };
        }
        createMediaStreamDestination() {
          return { stream: {} };
        }
        createConvolver() {
          return { connect() {} };
        }
        createBuffer(c, l) {
          return { getChannelData: () => new Float32Array(l) };
        }
        createBufferSource() {
          return {
            playbackRate: { value: 1, setTargetAtTime() {} },
            connect() {},
            start() {},
            stop() {},
            disconnect() {},
          };
        }
        createPeriodicWave() {
          return {};
        }
        resume() {
          return Promise.resolve();
        }
      },
    },
    document: {
      visibilityState: 'visible',
      body: { appendChild() {} },
      addEventListener() {},
      querySelectorAll: () => [],
      createElement: () => mkEl('dyn'),
      getElementById(id) {
        if (!els[id]) els[id] = mkEl(id);
        return els[id];
      },
    },
  };

  vm.createContext(sandbox);
  vm.runInContext(appSrc, sandbox);
  domLoaded.forEach((fn) => fn());

  const drain = () => new Promise((r) => setImmediate(r));
  while (timers.length && timers[0].time <= 400) {
    const t = timers.shift();
    nowMs = t.time;
    t.fn();
    await drain();
  }

  nowMs = 400;
  els.bgTanpuraAudio._strictGestureRequired = true;
  els.bgTanpuraAudioB._strictGestureRequired = true;
  userGestureActive = true;
  sandbox.toggleMasterPlay();
  userGestureActive = false;
  await drain();

  assert.equal(els.bgTanpuraAudio.paused, false, 'Deck A must start playing synchronously on user tap');
  const dataUri = String(els.bgTanpuraAudio.src);
  assert.ok(dataUri.startsWith('data:audio/wav;base64,'), 'Must produce data:audio/wav;base64 URI');

  // --- GUARDRAIL 3: Decode the Actual Generated Tiled WAV and Audit Every Tile Seam & Hann Overlap ---
  const wavBuf = Buffer.from(dataUri.slice('data:audio/wav;base64,'.length), 'base64');
  const dv = new DataView(wavBuf.buffer, wavBuf.byteOffset, wavBuf.byteLength);
  assert.equal(wavBuf.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(wavBuf.subarray(8, 12).toString('ascii'), 'WAVE');
  assert.equal(wavBuf.subarray(36, 40).toString('ascii'), 'JUNK');
  assert.equal(wavBuf.subarray(46, 50).toString('ascii'), 'data');

  const dataBytes = dv.getUint32(50, true);
  assert.equal(wavBuf.byteLength, 54 + dataBytes, '54-byte aligned WAV byte length must match exactly');
  const totalFrames = dataBytes / 4;
  const sr = dv.getUint32(24, true);
  const totalSec = totalFrames / sr;
  assert.ok(totalSec >= 180, `Tiled WAV stream must span >=3 minutes without EOF (got ${totalSec.toFixed(1)}s)`);

  const pcm16 = new Int16Array(wavBuf.buffer, wavBuf.byteOffset + 54, totalFrames * 2);
  // Zero-click endpoints check (first & last samples must be exact 0 due to sin^2(0)=0 and cos^2(pi/2)=0!)
  assert.equal(pcm16[0], 0, 'First L sample must be 0 (zero startup click)');
  assert.equal(pcm16[1], 0, 'First R sample must be 0 (zero startup click)');
  assert.ok(Math.abs(pcm16[(totalFrames - 1) * 2]) <= 1, 'Final L sample must be ~0 (zero EOF step pop)');
  assert.ok(Math.abs(pcm16[(totalFrames - 1) * 2 + 1]) <= 1, 'Final R sample must be ~0 (zero EOF step pop)');

  // Verify Hann sin^2 + cos^2 === 1.000 phase-locked overlap reconstruction against pure unwindowed Tile 2!
  const unitFrames = Math.round(vm.runInContext('bgLoopDurationSec * bgLoopSampleRate', sandbox));
  const overlapFrames = totalFrames - unitFrames * 18;
  assert.ok(overlapFrames > sr * 0.5, 'Overlap window must be >0.5s');
  let maxOverlapReconErr = 0;
  for (let i = 0; i < overlapFrames; i++) {
    const headL = pcm16[i * 2];
    const tailL = pcm16[(unitFrames * 18 + i) * 2];
    const pureUnitL = pcm16[(unitFrames + i) * 2]; // Tile 2 is pure unwindowed unit16!
    const err = Math.abs(headL + tailL - pureUnitL);
    if (err > maxOverlapReconErr) maxOverlapReconErr = err;
  }
  assert.ok(
    maxOverlapReconErr <= 2,
    `Hann sin^2+cos^2 dual-deck overlap reconstruction error exceeded 2 LSBs: ${maxOverlapReconErr}`
  );

  // Verify every internal tile boundary k * unitFrames (k = 1..18) has zero step/click discontinuity!
  for (let k = 1; k <= 18; k++) {
    const b = k * unitFrames;
    const prevL = pcm16[(b - 1) * 2] / 32767;
    const curL = pcm16[b * 2] / 32767;
    const nextL = pcm16[(b + 1) * 2] / 32767;
    const step = Math.abs(curL - prevL);
    const acc = Math.abs(nextL - 2 * curL + prevL);
    assert.ok(step < 0.02 && acc < 0.015, `Glitch seam detected at tile ${k}: step=${step}, acc=${acc}`);
  }

  // Advance past IndexedDB boot completion & unprivileged slider drags
  sandbox.updateVolumes(false);
  sandbox.onJawariInput('68');
  sandbox.onTanpuraTempoInput('48');
  while (timers.length && timers[0].time <= 10000) {
    const t = timers.shift();
    nowMs = t.time;
    t.fn();
    await drain();
  }
  assert.equal(unprivilegedDeckASrcSwapCount, 0, 'Must NEVER mutate active Deck A src outside user gesture');
  assert.equal(rejectedPlayCount, 0, 'Must NEVER trigger NotAllowedError');

  // --- GUARDRAIL 4: Watchdog Baseline Tick Must NOT Arm False Stall Glitch ---
  els.bgTanpuraAudio.currentTime = 1.2;
  sandbox.runTanpuraPlaybackWatchdog(); // Baseline priming tick!
  assert.equal(
    vm.runInContext('watchdogStallTicks', sandbox),
    0,
    'Baseline watchdog priming tick must NOT increment watchdogStallTicks'
  );
  // Genuine 2-tick freeze must engage WebAudio fallback
  sandbox.runTanpuraPlaybackWatchdog();
  sandbox.runTanpuraPlaybackWatchdog();
  assert.equal(
    vm.runInContext('Boolean(fallbackTanpuraSourceNode)', sandbox),
    true,
    'Genuine 2-tick stall must engage WebAudio hot-standby fallback'
  );
  els.bgTanpuraAudio.currentTime = 2.4;
  sandbox.runTanpuraPlaybackWatchdog();
  assert.equal(
    vm.runInContext('fallbackTanpuraSourceNode === null', sandbox),
    true,
    'Advancing <audio> must shut off WebAudio fallback cleanly'
  );
  console.log(
    `PASS: Verified ${totalSec.toFixed(1)}s tiled WAV (18 zero-seam tiles, max Hann overlap error=${maxOverlapReconErr} LSB, 0 endpoint pop)`
  );
}

// --- GUARDRAIL 5: Real Headless Google Chrome 40ms-Sampled Dual-Deck Zero-Gap Handoff Test ---
async function runRealChromeDualDeckZeroGapTest() {
  const chromeBin = '/usr/bin/google-chrome';
  if (!fs.existsSync(chromeBin)) {
    console.log('Skipping headless Chrome E2E test (google-chrome binary not present)');
    return;
  }

  const tmpHtml = path.join('/tmp', `dmf_dualdeck_guardrail_${process.pid}.html`);
  // Force 1 tile (2 pluck cycles = ~5.45s handoffTimeSec at 88 BPM 4-beat) so a 9.4s real-clock run crosses a live Deck A -> Deck B overlap handoff!
  const probe = `
<script>
window.__DMF_TEST_NUM_TILES = 1;
window.addEventListener('load', () => {
  const log = (m) => console.error('[GUARDRAIL_DUALDECK] ' + m);
  const dA = document.getElementById('bgTanpuraAudio');
  const dB = document.getElementById('bgTanpuraAudioB');
  document.getElementById('selPluckCycle').value = '4';
  document.getElementById('rngTanpuraTempo').value = '88';

  ['error','stalled','abort'].forEach((ev) => {
    dA.addEventListener(ev, () => log('BAD_A:' + ev));
    dB.addEventListener(ev, () => log('BAD_B:' + ev));
  });

  let startedPlaying = false;
  let gapSamples = 0;
  let overlapSamples = 0;
  let checkSamples = 0;

  setTimeout(() => {
    toggleMasterPlay();
    log('STARTED handoffAt=' + bgStreamHandoffSec.toFixed(2));
  }, 60);

  // Sample every 40ms to detect even a 40ms silence break during playback or Deck A -> Deck B handoff!
  setInterval(() => {
    const aPlaying = !dA.paused && dA.readyState >= 2;
    const bPlaying = !dB.paused && dB.readyState >= 2;
    if (aPlaying || bPlaying) startedPlaying = true;
    if (startedPlaying) {
      checkSamples++;
      if (!aPlaying && !bPlaying) gapSamples++;
      if (aPlaying && bPlaying) overlapSamples++;
    }
  }, 40);

  setInterval(() => {
    log('SUMMARY activeDeck=' + activeBgDeckIdx + ' checks=' + checkSamples + ' gaps=' + gapSamples + ' overlaps=' + overlapSamples + ' tA=' + dA.currentTime.toFixed(2) + ' tB=' + dB.currentTime.toFixed(2));
  }, 900);
});
</script>`;

  const combined = htmlSrc.replace('<script src="./app.js"></script>', `<script>${appSrc}</script>${probe}`);
  fs.writeFileSync(tmpHtml, combined);

  const logs = [];
  await new Promise((resolve) => {
    const proc = spawn(chromeBin, [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--mute-audio',
      '--enable-logging=stderr',
      '--autoplay-policy=no-user-gesture-required',
      `file://${tmpHtml}`,
    ]);
    proc.stderr.on('data', (chunk) => {
      for (const line of chunk.toString().split('\n')) {
        const idx = line.indexOf('[GUARDRAIL_DUALDECK] ');
        if (idx >= 0) {
          logs.push(line.slice(idx + '[GUARDRAIL_DUALDECK] '.length).replace(/", source:.*$/, ''));
        }
      }
    });
    setTimeout(() => {
      proc.kill('SIGKILL');
      resolve();
    }, 9400);
  });

  try {
    fs.unlinkSync(tmpHtml);
  } catch {}

  const bad = logs.filter((l) => l.startsWith('BAD_'));
  assert.equal(bad.length, 0, `Unexpected media errors in Chrome: ${bad.join('; ')}`);

  const summaries = logs.filter((l) => l.startsWith('SUMMARY '));
  assert.ok(summaries.length >= 5, `Expected >=5 summary logs, got ${summaries.length}`);
  const finalSummary = summaries[summaries.length - 1];
  assert.ok(
    finalSummary.includes('activeDeck=1') &&
      finalSummary.includes('gaps=0') &&
      !finalSummary.includes('overlaps=0'),
    `Dual-deck zero-gap overlap handoff failed! Final: ${finalSummary}\nLogs:\n${logs.join('\n')}`
  );
  console.log(`PASS: Real Chrome 40ms-sampled Dual-Deck A->B handoff verified with ZERO gap samples (${finalSummary})`);
}

await runIosAndSeamlessWavAudit();
await runRealChromeDualDeckZeroGapTest();
