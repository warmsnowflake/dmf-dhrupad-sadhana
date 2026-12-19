#!/usr/bin/env node
/**
 * Permanent Guardrail Verification Suite for Continuous Tanpura Playback
 * Prevents regressions where Tanpura stops after a few seconds due to:
 *  1. Service Worker intercepting audio / Range / blob: / data: streams
 *  2. Async IndexedDB boot hydration overwriting <audio>.src after user tap
 *  3. Unprivileged setTimeout timers mutating <audio>.src outside iOS user gestures
 *  4. Loop-wrap stalls or decoder dropouts across multi-cycle playback
 *  5. Missing WebAudio hot-standby watchdog takeover if HTMLAudioElement stalls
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

// --- GUARDRAIL 1: Static Service Worker & Gesture-Safety Audit ---
assert.ok(
  swSrc.includes("event.request.headers.has('range')") &&
    swSrc.includes("event.request.destination === 'audio'") &&
    swSrc.includes('url.origin !== self.location.origin'),
  'Guardrail 1 FAILED: docs/sw.js must bypass cross-origin/data:/blob:, audio destination, and HTTP Range requests'
);

assert.ok(
  appSrc.includes('encodeWavBytesToDataUri') &&
    !appSrc.includes('bgLoopBlobUrl') &&
    !appSrc.includes('scheduleBackgroundTanpuraRefresh'),
  'Guardrail 2 FAILED: docs/app.js must use self-contained data:audio/wav;base64 URIs without deferred setTimeout src swaps'
);

const bootFnMatch = appSrc.match(/async function initTanpuraSourceOnBoot\(\)\s*\{[\s\S]*?\n\}/);
assert.ok(bootFnMatch, 'Missing initTanpuraSourceOnBoot');
const bootBody = bootFnMatch[0];
assert.ok(
  bootBody.indexOf('dmf_miraj_voicing') < bootBody.indexOf('await getAllClipsFromDB()'),
  'Guardrail 2b FAILED: initTanpuraSourceOnBoot must hydrate dmf_miraj_voicing synchronously BEFORE awaiting IndexedDB'
);

// --- GUARDRAIL 2: iOS Safari Strict User-Gesture + Slow IndexedDB Boot Race Simulation ---
function runIosLifecycleAndWatchdogSimulation() {
  let nowMs = 0;
  let userGestureActive = false;
  let rejectedPlayCount = 0;
  let unprivilegedSrcSwapCount = 0;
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

  els.bgTanpuraAudio = {
    id: 'bgTanpuraAudio',
    loop: false,
    preload: '',
    style: {},
    paused: true,
    ended: false,
    error: null,
    currentTime: 0,
    duration: 13.04,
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
      if (!userGestureActive) {
        unprivilegedSrcSwapCount++;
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
  };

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
    // Simulate iOS Safari read-only HTMLMediaElement.volume === 1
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

  return (async () => {
    const drain = () => new Promise((r) => setImmediate(r));
    while (timers.length && timers[0].time <= 400) {
      const t = timers.shift();
      nowMs = t.time;
      t.fn();
      await drain();
    }

    // User taps Start at t = 400ms BEFORE IndexedDB finishes at t = 2100ms!
    nowMs = 400;
    els.bgTanpuraAudio._strictGestureRequired = true;
    userGestureActive = true;
    sandbox.toggleMasterPlay();
    userGestureActive = false;
    els.bgTanpuraAudio._strictGestureRequired = true;
    await drain();

    assert.equal(els.bgTanpuraAudio.paused, false, 'Tanpura must start playing synchronously on user tap');
    assert.ok(
      String(els.bgTanpuraAudio.src).startsWith('data:audio/wav;base64,'),
      'Tanpura audio src must be a self-contained data:audio/wav;base64 URI'
    );

    // Verify every second of the rendered circular loop has continuous acoustic energy (zero dropouts)
    const left = vm.runInContext('bgLoopCachedLeft', sandbox);
    const sr = vm.runInContext('bgLoopSampleRate', sandbox);
    const dur = vm.runInContext('bgLoopDurationSec', sandbox);
    assert.ok(dur > 8 && left.length > sr * 8, 'Circular loop duration check');
    for (let s = 0; s < Math.floor(dur); s++) {
      let sumSq = 0;
      for (let i = s * sr; i < (s + 1) * sr; i++) sumSq += left[i] * left[i];
      const rms = Math.sqrt(sumSq / sr);
      assert.ok(rms > 0.035, `Silent dropout detected in second ${s}: rms=${rms}`);
    }

    // Simulate unprivileged slider oninput drags (must NEVER swap el.src!)
    els.rngTanpuraVol.value = '60';
    sandbox.updateVolumes(false);
    sandbox.onJawariInput('70');
    sandbox.onTanpuraTempoInput('50');

    // Advance past IndexedDB completion through t = 10,000 ms
    while (timers.length && timers[0].time <= 10000) {
      const t = timers.shift();
      nowMs = t.time;
      t.fn();
      await drain();
    }

    assert.equal(unprivilegedSrcSwapCount, 0, 'Must NEVER mutate <audio>.src outside a trusted user gesture');
    assert.equal(rejectedPlayCount, 0, 'Must NEVER trigger unprivileged play() NotAllowedError');
    assert.equal(els.bgTanpuraAudio.paused, false, 'Tanpura must remain playing after async boot hydration');

    // Verify trusted onchange volume commit on iOS works inside user gesture
    userGestureActive = true;
    sandbox.updateVolumes(true);
    userGestureActive = false;
    assert.equal(unprivilegedSrcSwapCount, 0, 'onchange volume commit must stay inside gesture');
    assert.equal(els.bgTanpuraAudio.paused, false, 'Tanpura must stay playing after iOS volume commit');

    // --- GUARDRAIL 3: Verify Watchdog WebAudio Hot-Standby Takeover on Stalled <audio> ---
    els.bgTanpuraAudio.currentTime = 2.5;
    sandbox.runTanpuraPlaybackWatchdog();
    // Freeze currentTime at 2.5s across 2 watchdog ticks to simulate a stalled mobile decoder
    sandbox.runTanpuraPlaybackWatchdog();
    sandbox.runTanpuraPlaybackWatchdog();
    const fbActive = vm.runInContext('Boolean(fallbackTanpuraSourceNode)', sandbox);
    assert.equal(fbActive, true, 'Watchdog must engage WebAudio hot-standby loop when <audio> stalls');

    // Resume <audio> clock advancement -> watchdog must cleanly shut off fallback to prevent double audio
    els.bgTanpuraAudio.paused = false;
    els.bgTanpuraAudio.currentTime = 3.4;
    sandbox.runTanpuraPlaybackWatchdog();
    const fbStopped = vm.runInContext('fallbackTanpuraSourceNode === null', sandbox);
    assert.equal(fbStopped, true, 'Watchdog must shut off WebAudio fallback once <audio> advances');
  })();
}

// --- GUARDRAIL 4: Real Headless Google Chrome Multi-Cycle Continuous Playback & Loop-Wrap Test ---
async function runRealChromeLoopWrapTest() {
  const chromeBin = '/usr/bin/google-chrome';
  if (!fs.existsSync(chromeBin)) {
    console.log('Skipping headless Chrome E2E test (google-chrome binary not present)');
    return;
  }

  const tmpHtml = path.join('/tmp', `dmf_tanpura_guardrail_${process.pid}.html`);
  // Use 88 BPM 4-beat cycle (~5.45s 2-cycle loop) so 8.2s real-clock test crosses a full 100%->0% loop wrap!
  const probe = `
<script>
window.addEventListener('load', () => {
  const log = (m) => console.error('[GUARDRAIL_CHROME] ' + m);
  const el = document.getElementById('bgTanpuraAudio');
  document.getElementById('selPluckCycle').value = '4';
  document.getElementById('rngTanpuraTempo').value = '88';
  ['playing','pause','ended','error','abort','emptied','stalled'].forEach((ev) => {
    el.addEventListener(ev, () => log('EV:' + ev + ' t=' + el.currentTime.toFixed(2) + ' paused=' + el.paused));
  });
  setTimeout(() => {
    toggleMasterPlay();
    log('STARTED dur=' + bgLoopDurationSec.toFixed(2));
  }, 60);
  let maxSeen = 0;
  let wraps = 0;
  let prevT = 0;
  setInterval(() => {
    const t = el.currentTime;
    if (prevT > 3.5 && t < 1.5) wraps++;
    if (t > maxSeen) maxSeen = t;
    prevT = t;
    log('STATE t=' + t.toFixed(2) + ' max=' + maxSeen.toFixed(2) + ' wraps=' + wraps + ' paused=' + el.paused);
  }, 450);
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
        const idx = line.indexOf('[GUARDRAIL_CHROME] ');
        if (idx >= 0) {
          logs.push(line.slice(idx + '[GUARDRAIL_CHROME] '.length).replace(/", source:.*$/, ''));
        }
      }
    });
    setTimeout(() => {
      proc.kill('SIGKILL');
      resolve();
    }, 8200);
  });

  try {
    fs.unlinkSync(tmpHtml);
  } catch {}

  const badEvents = logs.filter((l) => /^EV:(abort|emptied|error|stalled|pause)/.test(l));
  assert.equal(
    badEvents.length,
    0,
    `Real Chrome emitted unexpected interruption events: ${badEvents.join('; ')}`
  );

  const stateLines = logs.filter((l) => l.startsWith('STATE '));
  assert.ok(stateLines.length >= 8, `Expected >=8 real-clock playback ticks, got ${stateLines.length}`);
  const finalState = stateLines[stateLines.length - 1];
  assert.ok(
    finalState.includes('paused=false') && !finalState.includes('wraps=0'),
    `Real Chrome failed continuous loop wrap test! Final state: ${finalState}\nLogs:\n${logs.join('\n')}`
  );
  console.log(`PASS: Real Chrome continuous multi-cycle loop-wrap verified (${finalState})`);
}

await runIosLifecycleAndWatchdogSimulation();
console.log('PASS: iOS user-gesture race, async IndexedDB boot guard, & WebAudio watchdog takeover verified');
await runRealChromeLoopWrapTest();
