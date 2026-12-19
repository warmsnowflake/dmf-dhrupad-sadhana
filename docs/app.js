/* DMF Dhrupad Sadhana — 5-Pillar Student Practice Engine (Web & Installable Mobile PWA)
 * Dhrupad Music Foundation (Mukund Dev) • Parampara of Padma Shri Gundecha Brothers
 */

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const btn = document.getElementById('btnNativePrompt');
  if (btn) btn.style.display = 'inline-flex';
});

function openInstallModal() {
  if (deferredPrompt) { triggerDeferredInstall(); return; }
  document.getElementById('installModal').classList.remove('hidden');
}
function closeInstallModal() {
  document.getElementById('installModal').classList.add('hidden');
}
async function triggerDeferredInstall() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  closeInstallModal();
}

// --- 1. 22-SHRUTI, GUNDECHA BROTHERS RAGAS, 16-BEAT TAALS & 11 CHHANDS ---
const SWARAS = {
  Sa: { short: 'Sa',  sargam: 'Sa',  name: 'Shadja (Sa)',       num: 1,   den: 1,   tet: 0 },
  r1: { short: 'r₁',  sargam: 'ṟe',  name: 'Ati Komal Re',      num: 256, den: 243, tet: 100 },
  r2: { short: 'r₂',  sargam: 're',  name: 'Komal Re',          num: 16,  den: 15,  tet: 100 },
  R1: { short: 'R₁',  sargam: 'Re',  name: 'Shuddha Re (10/9)', num: 10,  den: 9,   tet: 200 },
  R2: { short: 'Re',  sargam: 'Re',  name: 'Chatushruti Re',    num: 9,   den: 8,   tet: 200 },
  g1: { short: 'g₁',  sargam: 'g̱a',  name: 'Ati Komal Ga',      num: 32,  den: 27,  tet: 300 },
  g2: { short: 'g₂',  sargam: 'ga',  name: 'Komal Ga',          num: 6,   den: 5,   tet: 300 },
  G1: { short: 'Ga',  sargam: 'Ga',  name: 'Shuddha Ga (5/4)',  num: 5,   den: 4,   tet: 400 },
  M1: { short: 'Ma',  sargam: 'Ma',  name: 'Shuddha Ma',        num: 4,   den: 3,   tet: 500 },
  M2: { short: 'M⁺',  sargam: 'M⁺',  name: 'Teevra Ma',         num: 45,  den: 32,  tet: 600 },
  Pa: { short: 'Pa',  sargam: 'Pa',  name: 'Pancham (Pa)',      num: 3,   den: 2,   tet: 700 },
  d1: { short: 'd₁',  sargam: 'ḏha', name: 'Ati Komal Dha',     num: 128, den: 81,  tet: 800 },
  d2: { short: 'd₂',  sargam: 'dha', name: 'Komal Dha',         num: 8,   den: 5,   tet: 800 },
  D2: { short: 'Dha', sargam: 'Dha', name: 'Chatushruti Dha',   num: 27,  den: 16,  tet: 900 },
  n1: { short: 'n₁',  sargam: 'ni',  name: 'Komal Ni (16/9)',   num: 16,  den: 9,   tet: 1000 },
  N1: { short: 'Ni',  sargam: 'Ni',  name: 'Shuddha Ni',        num: 15,  den: 8,   tet: 1100 }
};

const RAGAS = {
  bhupali:     { title: 'Raga Bhupali',     str1: 'Pa', notes: ['Sa','R2','G1','Pa','D2'], sampleLyrics: 'तू ही सूर्य तू ही चन्द्र, तू ही पवन तू ही अग्नि', sampleMelody: [['Sa',0],['R2',0],['G1',0],['Pa',0],['D2',0],['Sa',1],['D2',0],['Pa',0],['G1',0],['R2',0],['Sa',0]], desc: 'Foundational Audav raga in the Padma Shri Gundecha Brothers Dhrupad curriculum (e.g. "Tu Hi Surya Tu Hi Chandra"). Pure 5/4 Gandhar & 27/16 Dhaivat.' },
  charukeshi:  { title: 'Raga Charukeshi',  str1: 'Pa', notes: ['Sa','R2','G1','M1','Pa','d1','n1'], sampleLyrics: 'झीनी झीनी बीनी चदरिया, काहे के ताना काहे के भरनी', sampleMelody: [['Sa',0],['R2',0],['G1',0],['M1',0],['Pa',0],['d1',0],['Pa',0],['M1',0],['G1',0],['R2',0],['Sa',0]], desc: 'Shuddha Poorvang (S R G M) + Komal Uttarang (P d n), celebrated in the Gundecha Brothers Dhrupad repertoire (e.g. "Jhini Jhini Bini Chadariya").' },
  adana:       { title: 'Raga Adana',       str1: 'Pa', notes: ['Sa','R2','g1','M1','Pa','d1','n1','N1'], sampleLyrics: 'शिव शिव शिव शम्भु महादेव हर हर', sampleMelody: [['M1',0],['Pa',0],['N1',0],['Sa',1],['d1',0],['n1',0],['Pa',0],['M1',0],['Pa',0],['g1',0],['M1',0],['R2',0],['Sa',0]], desc: 'Spirited Kanada-ang Dhrupad raga famous in the Gundecha Brothers tradition (e.g. "Shiva Shiva Shiva Shambhu" in Sooltaal).' },
  hamsadhwani: { title: 'Raga Hamsadhwani', str1: 'Pa', notes: ['Sa','R2','G1','Pa','N1'], sampleLyrics: 'महादेव शिव शम्भु शंकर सदाशिव', sampleMelody: [['Sa',0],['R2',0],['G1',0],['Pa',0],['N1',0],['Sa',1],['N1',0],['Pa',0],['G1',0],['R2',0],['Sa',0]], desc: 'Auspicious Audav raga (Ma & Dha omitted) taught in the Gundecha Brothers Dhrupad lineage (e.g. "Mahadeva Shiva Shambhu").' },
  bhairav:     { title: 'Raga Bhairav',     str1: 'Pa', notes: ['Sa','r1','G1','M1','Pa','d1','N1'], sampleLyrics: 'आदि देव महादेव जग कारण', sampleMelody: [['Sa',0],['r1',0],['G1',0],['M1',0],['d1',0],['Pa',0],['G1',0],['M1',0],['r1',0],['Sa',0]], desc: 'Morning Kharaj and Aalap pillar as taught by Padma Shri Gundecha Brothers, using deep Ati-Komal Re (256/243) & Dha (128/81).' },
  yaman:       { title: 'Raga Yaman',       str1: 'Ni', notes: ['Sa','R2','G1','M2','Pa','D2','N1'], sampleLyrics: 'जयति जयति जय जगदम्बे भवानी', sampleMelody: [['N1',-1],['R2',0],['G1',0],['M2',0],['D2',0],['N1',0],['Sa',1],['N1',0],['D2',0],['Pa',0],['M2',0],['G1',0],['R2',0],['Sa',0]], desc: 'Evening Kalyan-thaat raga in the Gundecha Brothers gurukul curriculum; pure 5/4 Gandhar & 45/32 Teevra Madhyam.' },
  malkauns:    { title: 'Raga Malkauns',    str1: 'Ma', notes: ['Sa','g1','M1','d1','n1'], sampleLyrics: 'आदि ब्रह्म अनादि नाद भवानी शंकर', sampleMelody: [['n1',-1],['Sa',0],['g1',0],['M1',0],['d1',0],['n1',0],['Sa',1],['d1',0],['M1',0],['g1',0],['Sa',0]], desc: 'Midnight Pa-varjit Dhrupad Audav raga in the Gundecha Brothers lineage; Tanpura String 1 tunes to pure Shuddha Madhyam (4/3).' },
  bairagi:     { title: 'Raga Bairagi',     str1: 'Pa', notes: ['Sa','r2','M1','Pa','n1'], sampleLyrics: 'सुमिरन कर मन राम नाम को', sampleMelody: [['Sa',0],['r2',0],['M1',0],['Pa',0],['n1',0],['Pa',0],['M1',0],['r2',0],['Sa',0]], desc: 'Meditative morning pentatonic raga in the Gundecha Brothers tradition with pure Komal Re (16/15) and Komal Ni (16/9).' }
};

const TAALS = {
  chautaal:   { name: 'Chautaal (12)', matras: 12, signs: ['X','','0','','2','','0','','3','','4',''], bols: ['Dha','Dha','Din','Ta','KiTa','Dha','Din','Ta','TiTa','KaTa','GaDi','GaNa'] },
  sooltaal:   { name: 'Sooltaal (10)', matras: 10, signs: ['X','','0','','2','','3','','0',''], bols: ['Dha','Dha','Din','Ta','KiTa','Dha','TiTa','KaTa','GaDi','GaNa'] },
  dhamar:     { name: 'Dhamar (14)',   matras: 14, signs: ['X','','','','','2','','0','','','3','','',''], bols: ['Ka','Dhi','Ta','Dhi','Ta','Dha','-','Ga','Ti','Ta','Ti','Ta','Ta','-'] },
  tivra:      { name: 'Tivra (7)',     matras: 7,  signs: ['X','','','2','','3',''], bols: ['Dha','Din','Ta','TiTa','KaTa','GaDi','GaNa'] },
  sadra:      { name: 'Sadra (10)',    matras: 10, signs: ['X','','2','','','0','','3','',''], bols: ['Dhi','Na','Dhi','Dhi','Na','Ti','Na','Dhi','Dhi','Na'] },
  aditaal16:  { name: 'Pakhawaj Adi Taal (16)', matras: 16, signs: ['X','','','','2','','','','0','','','','3','','',''], bols: ['Dha','Din','Ta','Dha','Dha','Din','Ta','Dha','TiTa','KaTa','Ta','Ka','TiTa','KaTa','GaDi','GaNa'] },
  teentaal16: { name: 'Teentaal / Tritaal (16)', matras: 16, signs: ['X','','','','2','','','','0','','','','3','','',''], bols: ['Dha','Dhi','Dhi','Dha','Dha','Dhi','Dhi','Dha','Dha','Ti','Ti','Ta','TiTa','Dhi','Dhi','Dha'] },
  tilwada16:  { name: 'Tilwada Vilambit (16)', matras: 16, signs: ['X','','','','2','','','','0','','','','3','','',''], bols: ['Dha','TiTa','Dhi','Dhi','Dha','Dha','Ti','Na','Ta','TiTa','Dhi','Dhi','Dha','Dha','Dhi','Na'] },
  pulse16:    { name: '16-Beat Manjira Pulse Only', matras: 16, signs: ['X','','','','2','','','','0','','','','3','','',''], bols: ['Sam','2','3','4','Taal','6','7','8','Khaali','10','11','12','Taal','14','15','16'] }
};

const RAW_CHHAND_LINES = [
  'Narayan Narayan Narayan Narayan',
  'Hari Hari Narayan Narayan Narayan',
  'Hari Narayan Hari Narayan Narayan',
  'Narayan Hari Hari Narayan Narayan',
  'Narayan Hari Narayan Hari Narayan',
  'Narayan Narayan Hari Hari Narayan',
  'Narayan Narayan Hari Narayan Hari',
  'Narayan Narayan Narayan Hari Hari',
  'Hari Narayan Narayan Hari Narayan',
  'Narayan Hari Narayan Narayan Hari',
  'Hari Narayan Narayan Narayan Hari'
];

const CHHANDS_11 = RAW_CHHAND_LINES.map((text, idx) => {
  const words = text.split(' ');
  const blocks = [];
  const syllables16 = [];
  let cursor = 0;
  words.forEach((w, wIdx) => {
    const beats = w === 'Narayan' ? 4 : 2;
    const syls = w === 'Narayan' ? ['Na', 'ra', 'ya', 'n'] : ['Ha', 'ri'];
    blocks.push({ word: w, beats, startMatra: cursor, wordIndex: wIdx });
    syls.forEach((s, sIdx) => {
      syllables16.push({ syllable: s, isHead: sIdx === 0, word: w, wordIndex: wIdx });
    });
    cursor += beats;
  });
  return {
    num: idx + 1,
    text,
    formula: blocks.map(b => b.beats).join('+'),
    blocks,
    syllables16
  };
});

const KHARAJ_STEPS = [
  { id: 'sa0',  label: 'Sa (Madhya)',      sw: 'Sa', oct: 0,  tip: 'Establish calm navel breath; merge open Aakar or Om seamlessly into Madhya Shadja.' },
  { id: 'ni-1', label: 'Nị (Mandra)',      sw: 'N1', oct: -1, tip: 'Descend one pure Shruti step below Sa without pressing the throat; feel upper chest vibration.' },
  { id: 'n1-1', label: 'ṇ₁ (Komal Nị)',    sw: 'n1', oct: -1, tip: 'Pure 16/9 Mandra Komal Nishad for Charukeshi, Adana, Malkauns & Bairagi.' },
  { id: 'dh-1', label: 'Dhạ (Mandra)',     sw: 'D2', oct: -1, tip: 'Sustain steady Mandra Dhaivat (key foundation for Raga Bhupali Mandra Aalap).' },
  { id: 'd1-1', label: 'ḍ₁ (Komal Dhạ)',   sw: 'd1', oct: -1, tip: 'Deep 128/81 Mandra Komal Dhaivat for Bhairav, Charukeshi, Adana & Malkauns.' },
  { id: 'pa-1', label: 'Pạ (Mandra)',      sw: 'Pa', oct: -1, tip: 'Rest effortlessly on Mandra Pancham; listen to overtones locking with your Kharaj string.' },
  { id: 'ma-1', label: 'Mạ (Mandra)',      sw: 'M1', oct: -1, tip: 'Relax the larynx completely into Mandra Madhyam; keep breath warm and unforced.' },
  { id: 'ga-1', label: 'Gạ (Mandra)',      sw: 'G1', oct: -1, tip: 'Deep chest resonance on Mandra Gandhar (pillar for Bhupali, Charukeshi & Hamsadhwani).' },
  { id: 'g1-1', label: 'g̣₁ (Komal Gạ)',    sw: 'g1', oct: -1, tip: 'Mandra Komal Gandhar for Adana & Malkauns lower-octave stillness.' },
  { id: 're-1', label: 'Rẹ (Mandra)',      sw: 'R2', oct: -1, tip: 'Approach Lower Sa calmly through steady Mandra Rishabh without forcing throat volume.' },
  { id: 'r1-1', label: 'ṛ₁ (Komal Rẹ)',    sw: 'r1', oct: -1, tip: 'Morning Bhairav & Bairagi Ati-Komal Rishabh settling effortlessly toward Lower Sa.' },
  { id: 'sa-1', label: 'Sạ (Lower Sa)',    sw: 'Sa', oct: -1, tip: 'Full lower-octave Kharaj anchor (Lower Sa): effortless cavernous breath merging with the Kharaj string.' }
];

// --- 2. WEB AUDIO ENGINE ---
let ctx = null, masterBus = null, tanpuraGain = null, pakhawajGain = null, recDest = null;
let bodyWave = null, jawariWave = null;
let isPlaying = false, isPakhawajOn = false, temperament = 'JI';
let tanpuraTimer = null, pakhawajTimer = null;
let nextPluckL = 0, nextPluckR = 0, idxL = 0, idxR = 0;
let nextMatraTime = 0, curMatra = 0;
let mediaRecorder = null, recChunks = [], isRecording = false, recMime = 'audio/webm';
let wakeLock = null;

// Chhand & Gamak runtime state
let activeChhandIdx = 0;
let chhandAvartanCounter = 0;
let isChhandSyncPlaying = false;
let isChhandVoiceGuide = false;
let isGamakPulseOn = false, gamakTimer = null, gamakBeatToggle = false, gamakSeconds = 0, gamakCycles = 0;
let gamakLastTickAt = 0, gamakRunTickFn = null;
let activeGamakOsc = null, activeGamakFilter = null, activeGamakGain = null;
let activeKharajOsc = null, activeKharajFilter = null, activeKharajGain = null, activeKharajStep = null, activeKharajId = null;
let kharajHoldSec = 0;

async function requestConcertWakeLock(enable) {
  if (!('wakeLock' in navigator)) return;
  try {
    if (enable && !wakeLock) wakeLock = await navigator.wakeLock.request('screen');
    else if (!enable && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (_) {}
}

function getSaHz() {
  const base = parseFloat(document.getElementById('selSa').value);
  const cents = parseFloat(document.getElementById('rngFine').value);
  return base * Math.pow(2, cents / 1200);
}
function swaraCents(key) {
  const s = SWARAS[key];
  return temperament === 'JI' ? 1200 * Math.log2(s.num / s.den) : s.tet;
}
function swaraHz(key, octOffset = 0, customSa = null) {
  const sa = customSa || getSaHz();
  return sa * Math.pow(2, (swaraCents(key) / 1200) + octOffset);
}

function enforcePlaybackAudioSession() {
  if (navigator.audioSession && !isMicOn) {
    try { navigator.audioSession.type = 'playback'; } catch (_) {}
  }
}

function initAudio() {
  enforcePlaybackAudioSession();
  if (ctx) {
    if (ctx.state === 'closed') {
      ctx = null;
    } else {
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        ctx.resume().catch(() => {});
      }
      return;
    }
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
    ctx.resume().catch(() => {});
  }
  ctx.onstatechange = () => {
    if (!ctx) return;
    if (
      (isPlaying || isPakhawajOn || isChhandSyncPlaying || isGamakPulseOn || activeKharajId) &&
      (ctx.state === 'suspended' || ctx.state === 'interrupted')
    ) {
      ctx.resume().catch(() => {});
    }
  };

  masterBus = ctx.createGain();
  masterBus.gain.value = 0.92;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10; comp.ratio.value = 3.5;
  tanpuraGain = ctx.createGain();
  pakhawajGain = ctx.createGain();
  recDest = ctx.createMediaStreamDestination();

  // Intimate wooden Dhrupad practice-room stereo convolution reverb (84% dry + 22% warm room air)
  const dryGain = ctx.createGain();
  dryGain.gain.value = 0.84;
  const wetGain = ctx.createGain();
  wetGain.gain.value = 0.22;
  const convolver = ctx.createConvolver();
  convolver.buffer = buildMirajRoomImpulseBuffer(ctx);

  tanpuraGain.connect(dryGain);
  tanpuraGain.connect(convolver);
  convolver.connect(wetGain);
  dryGain.connect(comp);
  wetGain.connect(comp);

  pakhawajGain.connect(comp);
  comp.connect(masterBus);
  masterBus.connect(ctx.destination);
  masterBus.connect(recDest);

  const N = 20;
  const rBody = new Float32Array(N), iBody = new Float32Array(N);
  const rJaw = new Float32Array(N), iJaw = new Float32Array(N);
  for (let k = 1; k < N; k++) {
    iBody[k] = k <= 7 ? 1 / Math.pow(k, 1.25) : 0.05 / k;
    iJaw[k] = k >= 3 ? Math.sin(k * 0.55) * (1 / Math.pow(k, 0.72)) : 0;
  }
  bodyWave = ctx.createPeriodicWave(rBody, iBody);
  jawariWave = ctx.createPeriodicWave(rJaw, iJaw);
  updateVolumes();
}

function rebuildWebAudioContext() {
  const savedKharaj = activeKharajStep;
  const wasGamakOn = isGamakPulseOn;
  if (wasGamakOn) {
    try { if (activeGamakOsc) activeGamakOsc.stop(); } catch (_) {}
    activeGamakOsc = null; activeGamakFilter = null; activeGamakGain = null;
  }
  if (activeKharajOsc) {
    try { activeKharajOsc.stop(); } catch (_) {}
    activeKharajOsc = null; activeKharajFilter = null; activeKharajGain = null;
  }
  if (ctx) {
    try { ctx.close().catch(() => {}); } catch (_) {}
  }
  ctx = null;
  masterBus = null; tanpuraGain = null; pakhawajGain = null; recDest = null;
  mirajBufferCache.clear();
  initAudio();
  if (!ctx) return;
  nextMatraTime = ctx.currentTime + 0.05;
  if (savedKharaj && activeKharajId) {
    activeKharajId = null;
    toggleKharajReferenceTone(savedKharaj);
  }
  if (wasGamakOn) {
    isGamakPulseOn = false;
    toggleGamakPulse();
  }
}

function verifyOrRebuildAudioContext(fromUserGesture = false) {
  enforcePlaybackAudioSession();
  const needsWebAudio = isPakhawajOn || isChhandSyncPlaying || isGamakPulseOn || Boolean(activeKharajId) || isRecording;
  if (!ctx) {
    if (needsWebAudio) initAudio();
    return;
  }
  if (ctx.state === 'closed') {
    rebuildWebAudioContext();
    return;
  }
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
    ctx.resume().catch(() => {});
  }
  if (needsWebAudio || isPlaying) {
    const snap = ctx;
    const t0 = snap.currentTime;
    setTimeout(() => {
      if (ctx !== snap) return;
      const clockFrozen = snap.state === 'running' && Math.abs(snap.currentTime - t0) < 0.001;
      if (snap.state === 'closed' || clockFrozen || (fromUserGesture && needsWebAudio && snap.state !== 'running')) {
        rebuildWebAudioContext();
      } else if (needsWebAudio && (snap.state === 'suspended' || snap.state === 'interrupted')) {
        snap.resume().catch(() => {});
      }
    }, 230);
  }
}

function updateVolumes(commitIosSrc = false) {
  const tv = parseFloat(document.getElementById('rngTanpuraVol').value);
  const pv = parseFloat(document.getElementById('rngPakhawajVol').value);
  document.getElementById('lblTanpuraVol').textContent = tv + '%';
  document.getElementById('lblPakhawajVol').textContent = pv + '%';
  if (tanpuraGain && ctx) tanpuraGain.gain.setTargetAtTime((tv / 100) * 0.88, ctx.currentTime, 0.04);
  if (pakhawajGain && ctx) pakhawajGain.gain.setTargetAtTime((pv / 100) * 0.85, ctx.currentTime, 0.04);
  if (typeof syncBgTanpuraVolume === 'function') syncBgTanpuraVolume(Boolean(commitIosSrc));
}

// Swar Mandal pluck
function pluckSwarMandal(swKey, octOffset, btnEl) {
  initAudio();
  const freq = swaraHz(swKey, octOffset);
  const now = ctx.currentTime + 0.005;
  const osc = ctx.createOscillator(), osc2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  osc.type = 'triangle'; osc2.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * 2, now);
  f.type = 'lowpass';
  f.frequency.setValueAtTime(Math.min(4800, freq * 7), now);
  f.frequency.exponentialRampToValueAtTime(freq * 2.2, now + 2.4);
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(0.22, now + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
  osc.connect(f); osc2.connect(f); f.connect(g); g.connect(masterBus);
  osc.start(now); osc2.start(now);
  osc.stop(now + 2.85); osc2.stop(now + 2.85);
  if (btnEl) {
    btnEl.classList.add('ringing');
    setTimeout(() => btnEl.classList.remove('ringing'), 380);
  }
}

function renderSwarMandal() {
  const r = RAGAS[document.getElementById('selRaga').value];
  const box = document.getElementById('swarMandalKeys');
  box.innerHTML = '';
  const list = [...r.notes.map(k => ({ k, oct: 0 })), { k: 'Sa', oct: 1 }];
  list.forEach(({ k, oct }) => {
    const s = SWARAS[k];
    const btn = document.createElement('button');
    btn.className = 'swar-key mono';
    btn.textContent = oct > 0 ? 'Sȧ (2/1)' : `${s.short} (${s.num}/${s.den})`;
    btn.onclick = () => pluckSwarMandal(k, oct, btn);
    box.appendChild(btn);
  });
}

// --- 3. PHYSICAL ACOUSTIC MIRAJ MANUAL TANPURA (ALL 12 SCALES G2..C4 • 100% OFFLINE) ---
const MIRAJ_RENDER_SR = 16000;
const SWAYAMBHU_PARTIALS = new Set([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 24]);

const MIRAJ_VOICING_CONFIGS = {
  meditative: {
    title: 'Manual Miraj Tanpura (Warm Meditative)',
    desc: 'Hand-plucked Miraj gourd warmth, velvet cotton Jiva bloom & natural room resonance',
    jawari: 62,
    bpm: 46,
    jodi: false
  },
  deep_kharaj: {
    title: 'Deep Male Kharaj Miraj (Heavy Pital Brass)',
    desc: 'Enhanced lower-octave Pital brass Kharaj & Swayambhu Gandhar (5/4) overtone halo',
    jawari: 58,
    bpm: 44,
    jodi: false
  },
  concert_jodi: {
    title: 'Concert Jodi Miraj (Dual Stereo)',
    desc: 'Dual Left & Right Miraj Tanpuras drifting gently across the stereo field',
    jawari: 68,
    bpm: 52,
    jodi: true
  }
};

let tanpuraSourceMode = 'meditative'; // 'meditative' | 'deep_kharaj' | 'concert_jodi' | 'audio_file'
const mirajBufferCache = new Map();
let jawariRebuildTimer = null;
let customTanpuraBuffer = null, customTanpuraBaseSaHz = 130.81, customTanpuraTitle = '';
let customSampleTimer = null, activeSampleNodes = [];

function mirajBodyFormantGain(freqHz, cutoffHz, deepBoost) {
  const lorentz = (center, bw, amp) => {
    const d = (freqHz - center) / (bw * 0.5);
    return amp / (1 + d * d);
  };
  const gourdHelmholtz = lorentz(126, 56, 0.68 * deepBoost);
  const tabliMain = lorentz(264, 92, 0.75);
  const woodWarmth = lorentz(538, 165, 0.52);
  const jawariF1 = lorentz(1085, 340, 0.58);
  const jawariF2 = lorentz(1960, 540, 0.36);
  const base = 0.62 + gourdHelmholtz + tabliMain + woodWarmth + jawariF1 + jawariF2;
  const r = freqHz / cutoffHz;
  return base / (1 + r * r * r);
}

function synthesizeMirajStringPCM(freqHz, sr, stringRole, jawari, voicing) {
  const isKharaj = stringRole === 'kharaj';
  const f0 = stringRole === 'sa2' ? freqHz * 1.00034 : (stringRole === 'sa1' ? freqHz * 0.99992 : freqHz);
  const durSec = isKharaj ? 10.4 : 8.8;
  const totalSamples = Math.floor(durSec * sr);
  const out = new Float32Array(totalSamples);

  const stiffnessB = isKharaj ? 0.000115 : (stringRole === 'first' ? 0.000032 : 0.000039);
  const pluckPos = isKharaj ? 0.212 : (stringRole === 'sa2' ? 0.178 : (stringRole === 'sa1' ? 0.196 : 0.188));
  const deepBoost = voicing === 'deep_kharaj' ? 1.32 : (voicing === 'meditative' ? 1.15 : 1.0);
  const jawariScale = voicing === 'meditative' ? jawari * 0.88 : jawari;
  const cutoffHz = 1850 + jawariScale * 1650;
  const maxPartialHz = Math.min(4400, sr * 0.42);
  const maxPartials = isKharaj ? 26 : 22;

  const BLOCK = 256;
  const numBlocks = Math.ceil(totalSamples / BLOCK);
  const blockDt = BLOCK / sr;

  // Soft fingertip flesh touch on wooden Tabli (0..24ms, warm low-mid, zero pick click)
  const touchSamples = Math.min(totalSamples, Math.floor(0.026 * sr));
  for (let i = 0; i < touchSamples; i++) {
    const t = i / sr;
    const env = Math.sin(Math.PI * Math.min(1, t / 0.006)) * Math.exp(-t / 0.0075);
    out[i] += 0.014 * env * (Math.sin(2 * Math.PI * 172 * t) + 0.55 * Math.sin(2 * Math.PI * 286 * t));
  }

  const baseTau0 = isKharaj ? 7.4 : 6.1;

  for (let k = 1; k <= maxPartials; k++) {
    const fk = k * f0 * Math.sqrt(1 + stiffnessB * k * k);
    if (fk >= maxPartialHz) break;

    const bodyGain = mirajBodyFormantGain(fk, cutoffHz, deepBoost);
    const consonanceBoost = SWAYAMBHU_PARTIALS.has(k) ? 1.26 : 0.88;

    const fingerSpatial = (Math.abs(Math.sin(k * Math.PI * pluckPos)) + 0.16) / Math.pow(k, 1.52);
    const fingerRoll = 1 / (1 + 0.085 * (k - 1) * (k - 1));
    const directWeight = fingerSpatial * fingerRoll * (isKharaj && k === 1 ? 0.82 : (isKharaj && (k === 2 || k === 3 || k === 5) ? 1.25 : 1.0));

    const jivaBand = k < 2 ? 0 : (k === 2 ? 0.22 : Math.pow(Math.min(1, (k - 1) / 5), 1.2) / Math.pow(k, 0.78));
    const jivaWeight = jivaBand * (0.22 + 0.95 * jawariScale) * consonanceBoost;

    const partialAmpScale = bodyGain * consonanceBoost;
    if (partialAmpScale * (directWeight + jivaWeight) < 0.00025) continue;

    const directTau = baseTau0 / (1 + 0.095 * Math.pow(k - 1, 1.12));
    const tPeak = 0.14 + 0.068 * Math.pow(Math.max(0, k - 2), 0.92);
    const jivaDecayTau = (isKharaj ? 5.6 : 4.6) / (1 + 0.072 * Math.max(0, k - 3));

    const precessHz = 0.26 + 0.043 * k + (stringRole === 'sa2' ? 0.03 : 0);
    const precessDepth = k <= 2 ? 0.04 : Math.min(0.24, 0.07 + 0.014 * k);
    const initPhase = ((k * 1.6180339 + (stringRole === 'sa2' ? 0.7 : 0.1)) % 1) * 2 * Math.PI;
    const precessPhase = (k * 2.39996) % (2 * Math.PI);

    const w = (2 * Math.PI * fk) / sr;
    const twoCosW = 2 * Math.cos(w);
    let y1 = Math.sin(initPhase - w);
    let y2 = Math.sin(initPhase - 2 * w);

    const evalEnv = (t) => {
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

    let envCur = evalEnv(0);
    let sampleIdx = 0;
    for (let b = 0; b < numBlocks; b++) {
      const nextT = (b + 1) * blockDt;
      const envNext = evalEnv(nextT);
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

  let peak = 0;
  for (let i = 0; i < totalSamples; i++) {
    const a = Math.abs(out[i]);
    if (a > peak) peak = a;
  }
  const targetPeak = isKharaj ? (voicing === 'deep_kharaj' ? 0.40 : 0.36) : (stringRole === 'first' ? 0.29 : 0.31);
  const normGain = peak > 1e-6 ? targetPeak / peak : 1;
  const fadeSamples = Math.min(totalSamples, Math.floor(0.16 * sr));
  const fadeStart = totalSamples - fadeSamples;
  for (let i = 0; i < totalSamples; i++) {
    let g = normGain;
    if (i >= fadeStart) {
      g *= 0.5 * (1 + Math.cos(Math.PI * ((i - fadeStart) / fadeSamples)));
    }
    out[i] *= g;
  }
  return out;
}

function buildMirajRoomImpulseBuffer(audioCtx) {
  const sr = audioCtx.sampleRate;
  const len = Math.floor(1.35 * sr);
  const buf = audioCtx.createBuffer(2, len, sr);
  const L = buf.getChannelData(0);
  const R = buf.getChannelData(1);

  [[0.011, 0.26, 0.18], [0.019, 0.17, 0.25], [0.029, 0.15, -0.14], [0.043, -0.11, 0.13], [0.061, 0.09, 0.08]].forEach(([sec, gL, gR]) => {
    const idx = Math.floor(sec * sr);
    if (idx < len) { L[idx] += gL; R[idx] += gR; }
  });

  let seed = 1082020;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
  const dt = 1 / sr;
  const rc = 1 / (2 * Math.PI * 1500);
  const alpha = dt / (rc + dt);
  let lpL = 0, lpR = 0;
  for (let i = Math.floor(0.015 * sr); i < len; i++) {
    const t = i / sr;
    const decay = Math.exp(-t / 0.34) * 0.16;
    lpL += alpha * (nextRand() * decay - lpL);
    lpR += alpha * (nextRand() * decay - lpR);
    L[i] += lpL;
    R[i] += lpR;
  }
  return buf;
}

function stringFreq(strIdx, isRight, customSa = null) {
  const s1L = document.getElementById('selStr1').value;
  const s1RMode = document.getElementById('selStr1R').value;
  const oct = (isRight && s1RMode === 'SaOct') ? 1 : 0;
  const mapKey = { Pa: 'Pa', Ma: 'M1', Ni: 'N1', ni: 'n1', Dha: 'D2', Sa: 'Sa' };
  if (strIdx === 0) {
    const chosen = (isRight && s1RMode !== 'same' && s1RMode !== 'SaOct') ? s1RMode : s1L;
    return swaraHz(mapKey[chosen] || 'Pa', -1 + oct, customSa);
  }
  if (strIdx === 1) return swaraHz('Sa', 0 + oct, customSa);
  if (strIdx === 2) return swaraHz('Sa', 0 + oct, customSa);
  return swaraHz('Sa', -1 + oct, customSa);
}

// Pure-JS cached Miraj string PCM (zero AudioContext dependency so background/Bluetooth audio never dies)
const mirajPcmCache = new Map();
const SUPPORTS_MEDIA_ELEMENT_VOLUME = (() => {
  try {
    const probe = new Audio();
    probe.volume = 0.42;
    return Math.abs(probe.volume - 0.42) < 0.08;
  } catch (_) {
    return true;
  }
})();

// Tiny 3-frame 16kHz stereo silent WAV data URI used once on first user tap to permanently unlock standby Deck B on iOS Safari
const SILENT_UNLOCK_WAV_URI = (() => {
  const hdr = new Uint8Array([
    82,73,70,70, 48,0,0,0, 87,65,86,69, 102,109,116,32,
    16,0,0,0, 1,0, 2,0, 128,62,0,0, 0,250,0,0, 4,0, 16,0,
    100,97,116,97, 12,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0
  ]);
  let s = '';
  for (let i = 0; i < hdr.length; i++) s += String.fromCharCode(hdr[i]);
  return typeof btoa === 'function' ? 'data:audio/wav;base64,' + btoa(s) : '';
})();

let bgLoopDataUri = null;
let bgLoopResourceId = 0;
let bgLoopSignature = '';
let bgLoopBaseSaHz = 130.81;
let bgLoopDurationSec = 0;
let bgStreamHandoffSec = 0;
let bgStreamOverlapSec = 0.84;
let bgLoopPluckEvents = [];
let bgLoopCachedLeft = null;
let bgLoopCachedRight = null;
let bgLoopSampleRate = MIRAJ_RENDER_SR;
let bgLastUiCursorSec = -1;
let activeBgDeckIdx = 0;
let isDeckHandoffInProgress = false;
let standbyDeckUnlocked = false;
let handoffCleanupTimer = null;
let userStoppedTanpuraIntentionally = true;
let tanpuraWasInterrupted = false;
let recTanpuraSourceNode = null;
let fallbackTanpuraSourceNode = null;
let fallbackTanpuraGainNode = null;
let watchdogTimer = null;
let watchdogLastAudioTime = -1;
let watchdogStallTicks = 0;
let bgAudioEventsBound = false;

function configureTanpuraDeckElement(el) {
  el.loop = true;
  el.preload = 'auto';
  el.setAttribute('playsinline', '');
  el.setAttribute('webkit-playsinline', '');
  el.preservesPitch = false;
  el.mozPreservesPitch = false;
  el.webkitPreservesPitch = false;
}

function getBgTanpuraDecks() {
  let elA = document.getElementById('bgTanpuraAudio');
  if (!elA) {
    elA = document.createElement('audio');
    elA.id = 'bgTanpuraAudio';
    elA.style.display = 'none';
    document.body.appendChild(elA);
  }
  let elB = document.getElementById('bgTanpuraAudioB');
  if (!elB) {
    elB = document.createElement('audio');
    elB.id = 'bgTanpuraAudioB';
    elB.style.display = 'none';
    document.body.appendChild(elB);
  }
  configureTanpuraDeckElement(elA);
  configureTanpuraDeckElement(elB);
  const decks = [elA, elB];

  if (!bgAudioEventsBound) {
    bgAudioEventsBound = true;
    decks.forEach((el, idx) => {
      el.addEventListener('playing', () => {
        if (idx !== activeBgDeckIdx && !isDeckHandoffInProgress) return;
        if (tanpuraWasInterrupted) {
          tanpuraWasInterrupted = false;
          refreshTanpuraStatusNote();
        }
        if ('mediaSession' in navigator) {
          try { navigator.mediaSession.playbackState = 'playing'; } catch (_) {}
        }
      });
      el.addEventListener('timeupdate', () => {
        if (idx === activeBgDeckIdx) checkDualDeckOverlapHandoff();
      });
      el.addEventListener('ended', () => {
        if (idx !== activeBgDeckIdx) return;
        if (isPlaying && !userStoppedTanpuraIntentionally && document.getElementById('chkTanpura')?.checked !== false) {
          el.loop = true;
          try { el.currentTime = 0; } catch (_) {}
          el.play().catch(() => {});
        }
      });
      el.addEventListener('pause', () => {
        if (idx !== activeBgDeckIdx || isDeckHandoffInProgress) return;
        if (isPlaying && !userStoppedTanpuraIntentionally && document.getElementById('chkTanpura')?.checked) {
          if (el.ended) {
            el.loop = true;
            try { el.currentTime = 0; } catch (_) {}
            el.play().catch(() => {});
            return;
          }
          tanpuraWasInterrupted = true;
          setTanpuraStatusText('Bluetooth / system audio route switched — auto-resuming Tanpura… (tap anywhere if paused)', true);
          [80, 360, 1100, 2400].forEach((ms) => {
            setTimeout(() => {
              const curActive = getBgTanpuraAudioEl();
              if (isPlaying && !userStoppedTanpuraIntentionally && curActive.paused && document.getElementById('chkTanpura')?.checked) {
                enforcePlaybackAudioSession();
                curActive.play().catch(() => {});
              }
            }, ms);
          });
        }
      });
      el.addEventListener('stalled', () => {
        if (idx === activeBgDeckIdx && isPlaying && !userStoppedTanpuraIntentionally) {
          el.play().catch(() => {});
        }
      });
      el.addEventListener('error', () => {
        if (idx === activeBgDeckIdx && isPlaying && !userStoppedTanpuraIntentionally) {
          bgLoopSignature = '';
          syncBackgroundTanpuraAudio(true);
        }
      });
    });
  }
  return decks;
}

function getBgTanpuraAudioEl() {
  const decks = getBgTanpuraDecks();
  return decks[activeBgDeckIdx] || decks[0];
}

function getOrBuildMirajStringPCM(strIdx, targetHz, jawariAmt, voicing) {
  const role = strIdx === 0 ? 'first' : (strIdx === 1 ? 'sa1' : (strIdx === 2 ? 'sa2' : 'kharaj'));
  const jawBucket = Math.round(jawariAmt * 20);
  const semiBucket = Math.round(12 * Math.log2(targetHz / 110));
  const bucketHz = 110 * Math.pow(2, semiBucket / 12);
  const key = `${role}:${semiBucket}:${jawBucket}:${voicing}`;

  let entry = mirajPcmCache.get(key);
  if (!entry) {
    if (mirajPcmCache.size > 36) {
      const oldest = mirajPcmCache.keys().next().value;
      if (oldest) mirajPcmCache.delete(oldest);
    }
    const pcm = synthesizeMirajStringPCM(bucketHz, MIRAJ_RENDER_SR, role, jawariAmt, voicing);
    entry = { pcm, baseHz: bucketHz };
    mirajPcmCache.set(key, entry);
  }
  return entry;
}

function encodeStereoInt16WAV(left, right, sampleRate, gainScalar = 0.88) {
  const numFrames = Math.min(left.length, right.length);
  const dataBytes = numFrames * 4;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  const writeAscii = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataBytes, true);

  const out16 = new Int16Array(buffer, 44, numFrames * 2);
  let p = 0;
  for (let i = 0; i < numFrames; i++) {
    let sL = left[i] * gainScalar;
    let sR = right[i] * gainScalar;
    const aL = Math.abs(sL);
    if (aL > 0.82) sL = (sL < 0 ? -1 : 1) * (0.82 + 0.17 * Math.tanh((aL - 0.82) / 0.17));
    const aR = Math.abs(sR);
    if (aR > 0.82) sR = (sR < 0 ? -1 : 1) * (0.82 + 0.17 * Math.tanh((aR - 0.82) / 0.17));
    out16[p++] = Math.max(-32767, Math.min(32767, (sL * 32767) | 0));
    out16[p++] = Math.max(-32767, Math.min(32767, (sR * 32767) | 0));
  }
  return new Uint8Array(buffer);
}

function renderCircularMirajLoopBuffer(baseSa) {
  const jodiOn = document.getElementById('chkJodi').checked;
  const bpm = Math.max(28, Math.min(92, parseFloat(document.getElementById('rngTanpuraTempo').value) || 46));
  const cycleLen = Math.max(4, Math.min(6, parseInt(document.getElementById('selPluckCycle').value, 10) || 5));
  const jawariAmt = parseFloat(document.getElementById('rngJawari').value) / 100;
  const voicing = MIRAJ_VOICING_CONFIGS[tanpuraSourceMode] ? tanpuraSourceMode : 'meditative';

  const numCycles = 2;
  const beatSec = 60 / bpm;
  const rawDurationSec = numCycles * cycleLen * beatSec;
  const loopSamples = Math.max(2400, Math.round((rawDurationSec * MIRAJ_RENDER_SR) / 3) * 3);
  const loopDurationSec = loopSamples / MIRAJ_RENDER_SR;

  const dryL = new Float32Array(loopSamples);
  const dryR = new Float32Array(loopSamples);
  const freqsL = [0, 1, 2, 3].map((i) => stringFreq(i, false, baseSa));
  const freqsR = [0, 1, 2, 3].map((i) => stringFreq(i, true, baseSa));

  const mixPluckCircular = (pcm, rate, startSec, pan, vel) => {
    const srcLen = pcm.length;
    if (srcLen < 2 || rate <= 0) return;
    const outSamples = Math.floor((srcLen - 1) / rate);
    const angle = ((pan + 1) * Math.PI) / 4;
    const gL = Math.cos(angle) * vel;
    const gR = Math.sin(angle) * vel;
    let wIdx = Math.round(startSec * MIRAJ_RENDER_SR) % loopSamples;
    if (wIdx < 0) wIdx += loopSamples;
    let srcPos = 0;
    for (let i = 0; i < outSamples; i++) {
      const i0 = srcPos | 0;
      const frac = srcPos - i0;
      const s = pcm[i0] + frac * (pcm[i0 + 1] - pcm[i0]);
      dryL[wIdx] += s * gL;
      dryR[wIdx] += s * gR;
      wIdx++;
      if (wIdx === loopSamples) wIdx = 0;
      srcPos += rate;
    }
  };

  const pluckEvents = [];
  const totalSlots = numCycles * cycleLen;
  for (let c = 0; c < numCycles; c++) {
    for (let slot = 0; slot < cycleLen; slot++) {
      if (slot >= 4) continue;
      const seqIdx = c * cycleLen + slot;
      const jitterL = 0.011 * Math.sin((seqIdx + 1) * 2.399963);
      const velL = 0.968 + 0.032 * Math.cos((seqIdx + 2) * 1.913);
      let tL = ((seqIdx * beatSec + jitterL) % loopDurationSec + loopDurationSec) % loopDurationSec;
      const strL = getOrBuildMirajStringPCM(slot, freqsL[slot], jawariAmt, voicing);
      mixPluckCircular(strL.pcm, freqsL[slot] / strL.baseHz, tL, jodiOn ? -0.32 : 0, velL);
      pluckEvents.push({ timeSec: tL, side: 'L', strIdx: slot });

      if (jodiOn) {
        const periodicDrift = 0.14 * beatSec * Math.sin((2 * Math.PI * seqIdx) / totalSlots);
        const jitterR = 0.011 * Math.cos((seqIdx + 3) * 2.137);
        const velR = 0.964 + 0.034 * Math.sin((seqIdx + 5) * 1.731);
        let tR = ((seqIdx * beatSec + 0.34 * beatSec + periodicDrift + jitterR) % loopDurationSec + loopDurationSec) % loopDurationSec;
        const strR = getOrBuildMirajStringPCM(slot, freqsR[slot], jawariAmt, voicing);
        mixPluckCircular(strR.pcm, freqsR[slot] / strR.baseHz, tR, 0.32, velR);
        pluckEvents.push({ timeSec: tR, side: 'R', strIdx: slot });
      }
    }
  }
  pluckEvents.sort((a, b) => a.timeSec - b.timeSec);

  // Circular stereo wooden practice-room ambience (84% dry + 22% warm wooden early reflections & low-passed room air)
  const outL = new Float32Array(loopSamples);
  const outR = new Float32Array(loopSamples);
  const tapsL = [0.0113, 0.0187, 0.0283, 0.0419, 0.0587].map((t) => Math.round(t * MIRAJ_RENDER_SR));
  const tapsR = [0.0131, 0.0213, 0.0317, 0.0461, 0.0631].map((t) => Math.round(t * MIRAJ_RENDER_SR));
  const tapGains = [0.34, 0.26, 0.19, 0.14, 0.10];

  const combDelayL = Math.min(loopSamples - 1, Math.round(0.0833 * MIRAJ_RENDER_SR));
  const combDelayR = Math.min(loopSamples - 1, Math.round(0.0977 * MIRAJ_RENDER_SR));
  const combBufL = new Float32Array(combDelayL);
  const combBufR = new Float32Array(combDelayR);
  let combIdxL = 0, combIdxR = 0, lpL = 0, lpR = 0;

  const warmup = Math.min(loopSamples, Math.round(0.75 * MIRAJ_RENDER_SR));
  for (let w = loopSamples - warmup; w < loopSamples; w++) {
    lpL += 0.44 * (combBufL[combIdxL] - lpL);
    lpR += 0.44 * (combBufR[combIdxR] - lpR);
    combBufL[combIdxL] = dryL[w] + lpL * 0.42;
    combBufR[combIdxR] = dryR[w] + lpR * 0.42;
    combIdxL = (combIdxL + 1) % combDelayL;
    combIdxR = (combIdxR + 1) % combDelayR;
  }

  for (let i = 0; i < loopSamples; i++) {
    let eL = 0, eR = 0;
    for (let t = 0; t < 5; t++) {
      let rL = i - tapsL[t]; if (rL < 0) rL += loopSamples;
      let rR = i - tapsR[t]; if (rR < 0) rR += loopSamples;
      const g = tapGains[t];
      eL += (dryL[rL] * 0.78 + dryR[rR] * 0.22) * g;
      eR += (dryR[rR] * 0.78 + dryL[rL] * 0.22) * g;
    }
    lpL += 0.44 * (combBufL[combIdxL] - lpL);
    lpR += 0.44 * (combBufR[combIdxR] - lpR);
    combBufL[combIdxL] = dryL[i] + lpL * 0.42;
    combBufR[combIdxR] = dryR[i] + lpR * 0.42;
    if (++combIdxL === combDelayL) combIdxL = 0;
    if (++combIdxR === combDelayR) combIdxR = 0;
    outL[i] = dryL[i] * 0.84 + (eL + lpL * 0.36) * 0.22;
    outR[i] = dryR[i] * 0.84 + (eR + lpR * 0.36) * 0.22;
  }

  return {
    left: outL,
    right: outR,
    sampleRate: MIRAJ_RENDER_SR,
    loopDurationSec,
    baseSaHz: baseSa,
    pluckEvents
  };
}

function renderCircularCustomAudioLoop() {
  const buf = customTanpuraBuffer;
  const sr = buf.sampleRate;
  const total = buf.length;
  const ch0 = buf.getChannelData(0);
  const ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : ch0;
  const trimSamples = total > sr * 8 ? Math.floor(sr * 0.4) : 0;
  const usable = Math.max(Math.floor(sr * 1.5), total - trimSamples * 2);
  const xfade = Math.min(Math.floor(sr * 1.8), Math.floor(usable * 0.25));
  const loopLen = Math.max(1023, Math.floor((usable - xfade) / 3) * 3);
  const outL = new Float32Array(loopLen);
  const outR = new Float32Array(loopLen);

  for (let i = 0; i < loopLen; i++) {
    if (i < xfade) {
      const theta = (i / xfade) * (Math.PI * 0.5);
      const fadeIn = Math.sin(theta);
      const fadeOut = Math.cos(theta);
      const idxHead = trimSamples + i;
      const idxTail = trimSamples + loopLen + i;
      outL[i] = ch0[idxHead] * fadeIn + ch0[idxTail] * fadeOut;
      outR[i] = ch1[idxHead] * fadeIn + ch1[idxTail] * fadeOut;
    } else {
      const idx = trimSamples + i;
      outL[i] = ch0[idx];
      outR[i] = ch1[idx];
    }
  }
  return {
    left: outL,
    right: outR,
    sampleRate: sr,
    loopDurationSec: loopLen / sr,
    baseSaHz: customTanpuraBaseSaHz || 130.81,
    pluckEvents: []
  };
}

function computeBgTanpuraLoopSignature() {
  if (tanpuraSourceMode === 'audio_file' && customTanpuraBuffer) {
    return `file|${customTanpuraTitle}|${customTanpuraBuffer.length}|${customTanpuraBaseSaHz.toFixed(2)}`;
  }
  const baseSa = parseFloat(document.getElementById('selSa').value) || 130.81;
  const s1L = document.getElementById('selStr1').value;
  const s1R = document.getElementById('selStr1R').value;
  const jodi = document.getElementById('chkJodi').checked ? '1' : '0';
  const cyc = document.getElementById('selPluckCycle').value;
  const bpm = Math.round(parseFloat(document.getElementById('rngTanpuraTempo').value) || 46);
  const jaw = Math.round((parseFloat(document.getElementById('rngJawari').value) || 62) / 2);
  return `miraj|${tanpuraSourceMode}|${baseSa.toFixed(2)}|${temperament}|${s1L}|${s1R}|${jodi}|${cyc}|${bpm}|${jaw}`;
}

function syncTanpuraMediaSession() {
  if (!('mediaSession' in navigator)) return;
  try {
    if (typeof MediaMetadata !== 'undefined') {
      const saLabel = document.getElementById('selSa')?.selectedOptions?.[0]?.textContent || `${getSaHz().toFixed(1)} Hz`;
      const s1 = document.getElementById('selStr1')?.value || 'Pa';
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `Miraj Tanpura • ${saLabel} (${s1}–Sa–Sa–Sạ)`,
        artist: 'Guru Mukund Dev Sahoo • DMF Dhrupad Sadhana',
        album: 'Padma Shri Gundecha Brothers Lineage',
        artwork: [
          { src: './icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: './icon-512.png', sizes: '512x512', type: 'image/png' }
        ]
      });
    }
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    navigator.mediaSession.setActionHandler('play', () => {
      if (!isPlaying) toggleMasterPlay();
      else healAudioPipeline(true);
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      if (isPlaying) toggleMasterPlay();
    });
    navigator.mediaSession.setActionHandler('stop', () => {
      if (isPlaying) toggleMasterPlay();
    });
  } catch (_) {}
}

function syncRecorderTanpuraMirror() {
  if (recTanpuraSourceNode) {
    try { recTanpuraSourceNode.stop(); } catch (_) {}
    try { recTanpuraSourceNode.disconnect(); } catch (_) {}
    recTanpuraSourceNode = null;
  }
  if (!isRecording || !isPlaying || !ctx || !recDest || !bgLoopCachedLeft || !document.getElementById('chkTanpura')?.checked) {
    return;
  }
  try {
    const buf = ctx.createBuffer(2, bgLoopCachedLeft.length, bgLoopSampleRate);
    buf.getChannelData(0).set(bgLoopCachedLeft);
    buf.getChannelData(1).set(bgLoopCachedRight);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.playbackRate.value = Math.max(0.4, Math.min(2.5, getSaHz() / bgLoopBaseSaHz));
    const g = ctx.createGain();
    const tv = parseFloat(document.getElementById('rngTanpuraVol').value) || 78;
    g.gain.value = (tv / 100) * 0.88;
    src.connect(g);
    g.connect(recDest);
    src.start();
    recTanpuraSourceNode = src;
  } catch (_) {}
}

function encodeRawBytesToBase64(bytes) {
  const CHUNK = 8192;
  const parts = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const sub = bytes.subarray(i, Math.min(bytes.length, i + CHUNK));
    let s = '';
    for (let j = 0; j < sub.length; j++) s += String.fromCharCode(sub[j]);
    parts.push(s);
  }
  return btoa(parts.join(''));
}

function encodeWavBytesToDataUri(wavBytes) {
  return 'data:audio/wav;base64,' + encodeRawBytesToBase64(wavBytes);
}

/**
 * Builds a ~4-minute (18-tile) continuous stereo 16-bit PCM WAV data URI in ~2ms using
 * 3-byte-aligned Base64 tiling + complementary Hann (sin^2 head / cos^2 tail) overlap windows.
 * Eliminates the 13-second HTML5 <audio loop> EOF seek break & step-pop completely.
 */
function buildTiledSeamlessWavDataUri(left, right, sampleRate, gainScalar = 0.88, numTilesOverride = null) {
  const rawFrames = Math.min(left.length, right.length);
  const unitFrames = Math.max(3, Math.floor(rawFrames / 3) * 3);
  const defaultTiles =
    (typeof window !== 'undefined' && Number(window.__DMF_TEST_NUM_TILES) >= 1)
      ? Math.round(Number(window.__DMF_TEST_NUM_TILES))
      : 18;
  const tiles = Math.max(1, numTilesOverride ? Math.round(numTilesOverride) : defaultTiles);
  const overlapFrames = Math.max(
    3,
    Math.min(Math.floor(unitFrames / 4) * 3, Math.round((0.84 * sampleRate) / 3) * 3)
  );

  const unit16 = new Int16Array(unitFrames * 2);
  for (let i = 0; i < unitFrames; i++) {
    let sL = left[i] * gainScalar;
    let sR = right[i] * gainScalar;
    const aL = Math.abs(sL);
    if (aL > 0.82) sL = (sL < 0 ? -1 : 1) * (0.82 + 0.17 * Math.tanh((aL - 0.82) / 0.17));
    const aR = Math.abs(sR);
    if (aR > 0.82) sR = (sR < 0 ? -1 : 1) * (0.82 + 0.17 * Math.tanh((aR - 0.82) / 0.17));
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

  // 54-byte RIFF WAVE header with 2-byte JUNK alignment chunk (54 % 3 === 0 -> zero Base64 '=' padding!)
  const hdrBuf = new ArrayBuffer(54);
  const view = new DataView(hdrBuf);
  const writeAscii = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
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
    numTiles: tiles
  };
}

function checkDualDeckOverlapHandoff() {
  if (!isPlaying || userStoppedTanpuraIntentionally || isDeckHandoffInProgress) return;
  if (!bgLoopDataUri || bgStreamHandoffSec <= 1) return;
  if (document.getElementById('chkTanpura')?.checked === false) return;

  const decks = getBgTanpuraDecks();
  const activeEl = decks[activeBgDeckIdx];
  if (!activeEl || activeEl.paused) return;

  // Trigger standby deck right as active deck enters its 0.84s cos^2 phase-locked overlap tail
  if (activeEl.currentTime >= bgStreamHandoffSec - 0.035) {
    const nextIdx = 1 - activeBgDeckIdx;
    const standbyEl = decks[nextIdx];
    if (!standbyEl) return;

    isDeckHandoffInProgress = true;
    const rate = Math.max(0.4, Math.min(2.5, getSaHz() / bgLoopBaseSaHz));
    const tv = parseFloat(document.getElementById('rngTanpuraVol')?.value || '78');
    const volNorm = Math.max(0, Math.min(1, (tv / 100) * 0.92));

    if (standbyEl._dmfResourceId !== bgLoopResourceId) {
      standbyEl.src = bgLoopDataUri;
      standbyEl._dmfResourceId = bgLoopResourceId;
    }
    configureTanpuraDeckElement(standbyEl);
    standbyEl.muted = tv <= 0;
    if (SUPPORTS_MEDIA_ELEMENT_VOLUME) standbyEl.volume = volNorm;
    standbyEl.playbackRate = rate;
    try { standbyEl.currentTime = 0; } catch (_) {}

    const outgoingEl = activeEl;
    standbyEl.play().then(() => {
      activeBgDeckIdx = nextIdx;
      watchdogLastAudioTime = -1;
      watchdogStallTicks = 0;
      const tailWallMs = Math.max(250, Math.round((bgStreamOverlapSec / rate) * 1000) + 70);
      if (handoffCleanupTimer) clearTimeout(handoffCleanupTimer);
      handoffCleanupTimer = setTimeout(() => {
        if (outgoingEl !== getBgTanpuraAudioEl()) {
          outgoingEl.pause();
          try { outgoingEl.currentTime = 0; } catch (_) {}
        }
        isDeckHandoffInProgress = false;
      }, tailWallMs);
    }).catch(() => {
      isDeckHandoffInProgress = false;
    });
  }
}

function stopFallbackWebAudioTanpuraLoop() {
  if (fallbackTanpuraSourceNode) {
    const node = fallbackTanpuraSourceNode;
    const gain = fallbackTanpuraGainNode;
    fallbackTanpuraSourceNode = null;
    fallbackTanpuraGainNode = null;
    try {
      if (gain && ctx) {
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02);
      }
      node.stop(ctx ? ctx.currentTime + 0.08 : 0);
    } catch (_) {
      try { node.stop(); } catch (__) {}
    }
  }
}

function startFallbackWebAudioTanpuraLoop() {
  if (fallbackTanpuraSourceNode || !isPlaying || !bgLoopCachedLeft || !bgLoopCachedRight) return;
  if (document.getElementById('chkTanpura')?.checked === false) return;
  initAudio();
  if (!ctx || !tanpuraGain) return;
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
    ctx.resume().catch(() => {});
  }
  try {
    const buf = ctx.createBuffer(2, bgLoopCachedLeft.length, bgLoopSampleRate);
    buf.getChannelData(0).set(bgLoopCachedLeft);
    buf.getChannelData(1).set(bgLoopCachedRight);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.playbackRate.value = Math.max(0.4, Math.min(2.5, getSaHz() / bgLoopBaseSaHz));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.setTargetAtTime(1.0, ctx.currentTime, 0.04);
    src.connect(g);
    g.connect(tanpuraGain);
    src.start();
    fallbackTanpuraSourceNode = src;
    fallbackTanpuraGainNode = g;
  } catch (_) {}
}

function runTanpuraPlaybackWatchdog() {
  if (!isPlaying || userStoppedTanpuraIntentionally || document.getElementById('chkTanpura')?.checked === false) {
    watchdogStallTicks = 0;
    watchdogLastAudioTime = -1;
    stopFallbackWebAudioTanpuraLoop();
    return;
  }
  if (isDeckHandoffInProgress) return;

  const el = getBgTanpuraAudioEl();
  if (!el || !bgLoopDataUri) return;

  checkDualDeckOverlapHandoff();

  const cur = el.currentTime || 0;
  const dur = el.duration;
  if (el.ended || (Number.isFinite(dur) && dur > 0.5 && cur >= dur - 0.02 && el.paused)) {
    el.loop = true;
    try { el.currentTime = 0; } catch (_) {}
    el.play().catch(() => {});
    watchdogLastAudioTime = 0;
    return;
  }

  // Baseline priming tick: never count initial baseline reading as a stall!
  if (watchdogLastAudioTime < 0 && !el.paused && !el.error) {
    watchdogLastAudioTime = cur;
    watchdogStallTicks = 0;
    return;
  }

  const advanced = !el.paused && !el.error && Math.abs(cur - watchdogLastAudioTime) > 0.02;
  watchdogLastAudioTime = cur;

  if (advanced) {
    watchdogStallTicks = 0;
    if (fallbackTanpuraSourceNode) stopFallbackWebAudioTanpuraLoop();
    return;
  }

  watchdogStallTicks++;
  if (el.paused || el.error) {
    el.loop = true;
    el.play().catch(() => {});
  }
  if (document.visibilityState === 'visible' && watchdogStallTicks >= 2) {
    el.play().catch(() => {});
    startFallbackWebAudioTanpuraLoop();
  }
}

function ensureTanpuraWatchdogRunning(enable) {
  if (!enable) {
    if (watchdogTimer) {
      clearInterval(watchdogTimer);
      watchdogTimer = null;
    }
    watchdogStallTicks = 0;
    watchdogLastAudioTime = -1;
    return;
  }
  if (!watchdogTimer) {
    watchdogLastAudioTime = -1;
    watchdogStallTicks = 0;
    watchdogTimer = setInterval(runTanpuraPlaybackWatchdog, 900);
  }
}

function applyBgWavDataUriToAudioEl(el, gainScalar, preserveCurrentTime = false) {
  if (!bgLoopCachedLeft || !bgLoopCachedRight) return;
  const resumeAt = preserveCurrentTime && bgLoopDurationSec > 0 ? (el.currentTime % bgLoopDurationSec) : 0;
  const tiled = buildTiledSeamlessWavDataUri(bgLoopCachedLeft, bgLoopCachedRight, bgLoopSampleRate, gainScalar);
  bgLoopDataUri = tiled.dataUri;
  bgLoopResourceId += 1;
  bgLoopDurationSec = tiled.unitDurationSec;
  bgStreamHandoffSec = tiled.handoffTimeSec;
  bgStreamOverlapSec = tiled.overlapDurationSec;

  el.src = bgLoopDataUri;
  el._dmfResourceId = bgLoopResourceId;
  configureTanpuraDeckElement(el);
  const targetRate = Math.max(0.4, Math.min(2.5, getSaHz() / bgLoopBaseSaHz));
  el.playbackRate = targetRate;
  el.addEventListener(
    'loadedmetadata',
    () => {
      configureTanpuraDeckElement(el);
      el.playbackRate = Math.max(0.4, Math.min(2.5, getSaHz() / bgLoopBaseSaHz));
      if (resumeAt > 0.05 && resumeAt < (el.duration || bgStreamHandoffSec) - 0.1) {
        try { el.currentTime = resumeAt; } catch (_) {}
      }
    },
    { once: true }
  );

  // Keep standby deck preloaded with identical URI once unlocked
  const decks = getBgTanpuraDecks();
  const standbyEl = decks[1 - activeBgDeckIdx];
  if (standbyEl && standbyEl !== el && standbyDeckUnlocked && standbyEl._dmfResourceId !== bgLoopResourceId) {
    standbyEl.pause();
    standbyEl.src = bgLoopDataUri;
    standbyEl._dmfResourceId = bgLoopResourceId;
    configureTanpuraDeckElement(standbyEl);
  }
}

function unlockStandbyDeckOnGesture() {
  const unlockUri = bgLoopDataUri || SILENT_UNLOCK_WAV_URI;
  if (standbyDeckUnlocked || !unlockUri) return;
  const decks = getBgTanpuraDecks();
  const standbyEl = decks[1 - activeBgDeckIdx];
  if (!standbyEl) return;
  standbyDeckUnlocked = true;
  try {
    const unlockResId = bgLoopDataUri ? bgLoopResourceId : -1;
    if (standbyEl._dmfResourceId !== unlockResId) {
      standbyEl.src = unlockUri;
      standbyEl._dmfResourceId = unlockResId;
    }
    configureTanpuraDeckElement(standbyEl);
    standbyEl.muted = false;
    if (SUPPORTS_MEDIA_ELEMENT_VOLUME) standbyEl.volume = 0.0001;
    const p = standbyEl.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        if (standbyEl !== getBgTanpuraAudioEl() && !isDeckHandoffInProgress) {
          standbyEl.pause();
          try { standbyEl.currentTime = 0; } catch (_) {}
          const tv = parseFloat(document.getElementById('rngTanpuraVol')?.value || '78');
          const volNorm = Math.max(0, Math.min(1, (tv / 100) * 0.92));
          const enabled = document.getElementById('chkTanpura')?.checked !== false;
          standbyEl.muted = !enabled || tv <= 0;
          if (SUPPORTS_MEDIA_ELEMENT_VOLUME) standbyEl.volume = volNorm;
          if (bgLoopDataUri && standbyEl._dmfResourceId !== bgLoopResourceId) {
            standbyEl.src = bgLoopDataUri;
            standbyEl._dmfResourceId = bgLoopResourceId;
            configureTanpuraDeckElement(standbyEl);
          }
        }
      }).catch(() => {
        standbyDeckUnlocked = false;
      });
    }
  } catch (_) {
    standbyDeckUnlocked = false;
  }
}

function syncBgTanpuraVolume(commitIosSrc = false) {
  const decks = getBgTanpuraDecks();
  const enabled = document.getElementById('chkTanpura')?.checked !== false;
  const tv = parseFloat(document.getElementById('rngTanpuraVol')?.value || '78');
  const volNorm = Math.max(0, Math.min(1, (tv / 100) * 0.92));
  decks.forEach((d) => {
    d.muted = !enabled || tv <= 0;
    if (SUPPORTS_MEDIA_ELEMENT_VOLUME) d.volume = volNorm;
  });
  const el = decks[activeBgDeckIdx];
  if (!SUPPORTS_MEDIA_ELEMENT_VOLUME && commitIosSrc && isPlaying && bgLoopCachedLeft && el) {
    applyBgWavDataUriToAudioEl(el, Math.max(0.02, volNorm), true);
    if (enabled) el.play().catch(() => {});
  }
}

function syncBackgroundTanpuraAudio(forcePlay = false) {
  const decks = getBgTanpuraDecks();
  const enabled = document.getElementById('chkTanpura')?.checked !== false;

  if (!isPlaying) {
    if (handoffCleanupTimer) {
      clearTimeout(handoffCleanupTimer);
      handoffCleanupTimer = null;
    }
    isDeckHandoffInProgress = false;
    decks.forEach((d) => { if (!d.paused) d.pause(); });
    stopFallbackWebAudioTanpuraLoop();
    ensureTanpuraWatchdogRunning(false);
    syncTanpuraMediaSession();
    syncRecorderTanpuraMirror();
    return;
  }

  if (tanpuraSourceMode === 'audio_file' && !customTanpuraBuffer) {
    decks.forEach((d) => { if (!d.paused) d.pause(); });
    stopFallbackWebAudioTanpuraLoop();
    refreshTanpuraStatusNote();
    return;
  }

  enforcePlaybackAudioSession();
  const sig = computeBgTanpuraLoopSignature();
  const tv = parseFloat(document.getElementById('rngTanpuraVol')?.value || '78');
  const volNorm = Math.max(0, Math.min(1, (tv / 100) * 0.92));
  const el = decks[activeBgDeckIdx];

  if (sig !== bgLoopSignature || !bgLoopDataUri || !bgLoopCachedLeft) {
    if (handoffCleanupTimer) {
      clearTimeout(handoffCleanupTimer);
      handoffCleanupTimer = null;
    }
    isDeckHandoffInProgress = false;
    const otherEl = decks[1 - activeBgDeckIdx];
    if (otherEl && !otherEl.paused) otherEl.pause();

    const baseSa = parseFloat(document.getElementById('selSa').value) || 130.81;
    const rendered =
      tanpuraSourceMode === 'audio_file' && customTanpuraBuffer
        ? renderCircularCustomAudioLoop()
        : renderCircularMirajLoopBuffer(baseSa);

    bgLoopCachedLeft = rendered.left;
    bgLoopCachedRight = rendered.right;
    bgLoopSampleRate = rendered.sampleRate;
    bgLoopDurationSec = rendered.loopDurationSec;
    bgLoopBaseSaHz = rendered.baseSaHz;
    bgLoopPluckEvents = rendered.pluckEvents;
    bgLoopSignature = sig;
    bgLastUiCursorSec = -1;
    watchdogLastAudioTime = -1;
    watchdogStallTicks = 0;

    const wavGain = SUPPORTS_MEDIA_ELEMENT_VOLUME ? 0.88 : Math.max(0.02, volNorm);
    applyBgWavDataUriToAudioEl(el, wavGain, false);
    if (fallbackTanpuraSourceNode) {
      stopFallbackWebAudioTanpuraLoop();
      startFallbackWebAudioTanpuraLoop();
    }
  }

  const rate = Math.max(0.4, Math.min(2.5, getSaHz() / bgLoopBaseSaHz));
  decks.forEach((d) => {
    configureTanpuraDeckElement(d);
    d.muted = !enabled || tv <= 0;
    if (SUPPORTS_MEDIA_ELEMENT_VOLUME) d.volume = volNorm;
    d.playbackRate = rate;
  });

  if (enabled && (forcePlay || el.paused)) {
    unlockStandbyDeckOnGesture();
    el.play().catch(() => {
      if (document.visibilityState === 'visible') startFallbackWebAudioTanpuraLoop();
    });
  } else if (!enabled) {
    decks.forEach((d) => { if (!d.paused) d.pause(); });
    stopFallbackWebAudioTanpuraLoop();
  }

  ensureTanpuraWatchdogRunning(enabled);
  syncTanpuraMediaSession();
  syncRecorderTanpuraMirror();
}

function onTanpuraParamChange() {
  refreshTanpuraStatusNote();
  if (isPlaying) syncBackgroundTanpuraAudio(true);
}

function onTanpuraTempoInput(val) {
  document.getElementById('lblTanpuraTempo').textContent = val + ' BPM';
}

function commitTanpuraSliderChange() {
  if (isPlaying) syncBackgroundTanpuraAudio(true);
}

function onJawariInput(val) {
  document.getElementById('lblJawari').textContent = val + '%';
}

function onJawariChange(val) {
  document.getElementById('lblJawari').textContent = val + '%';
  if (jawariRebuildTimer) clearTimeout(jawariRebuildTimer);
  mirajBufferCache.clear();
  mirajPcmCache.clear();
  bgLoopSignature = '';
  if (isPlaying) syncBackgroundTanpuraAudio(true);
}

function flashStringUI(side, strIdx, delayMs) {
  setTimeout(() => {
    const el = document.getElementById(`str-${side}-${strIdx}`);
    if (!el) return;
    el.classList.add('plucked');
    setTimeout(() => el.classList.remove('plucked'), 420);
  }, Math.max(0, delayMs));
}

function setTanpuraStatusText(msg, isWarning = false) {
  const el = document.getElementById('lblTanpuraSourceStatus');
  if (!el) return;
  el.textContent = msg;
  el.style.color = isWarning ? 'var(--gold)' : 'var(--text-secondary)';
}

function refreshTanpuraStatusNote() {
  if (tanpuraWasInterrupted && isPlaying) return;
  if (tanpuraSourceMode === 'audio_file') {
    if (customTanpuraBuffer) {
      const shiftC = Math.round(1200 * Math.log2(getSaHz() / customTanpuraBaseSaHz));
      setTanpuraStatusText(`Custom Tanpura Audio: ${customTanpuraTitle} • Transposed ${shiftC >= 0 ? '+' : ''}${shiftC}c to ${getSaHz().toFixed(1)} Hz`);
    } else {
      setTanpuraStatusText('Upload a custom Tanpura audio file (.mp3/.wav/.m4a) above, or choose a Manual Miraj Tanpura character.', true);
    }
    return;
  }
  const cfg = MIRAJ_VOICING_CONFIGS[tanpuraSourceMode] || MIRAJ_VOICING_CONFIGS.meditative;
  const s1 = document.getElementById('selStr1')?.value || 'Pa';
  setTanpuraStatusText(`${cfg.desc} • Tuned to ${getSaHz().toFixed(1)} Hz (${s1}–Sa–Sa–Sạ)`);
}

function syncCustomTanpuraPlaybackRate() {
  const rate = Math.max(0.4, Math.min(2.5, getSaHz() / bgLoopBaseSaHz));
  if (isPlaying && bgLoopBaseSaHz > 0) {
    getBgTanpuraDecks().forEach((el) => {
      configureTanpuraDeckElement(el);
      el.playbackRate = rate;
    });
  }
  if (fallbackTanpuraSourceNode && ctx && bgLoopBaseSaHz > 0) {
    try { fallbackTanpuraSourceNode.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.03); } catch (_) {}
  }
  if (recTanpuraSourceNode && ctx && bgLoopBaseSaHz > 0) {
    try { recTanpuraSourceNode.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.03); } catch (_) {}
  }
  refreshTanpuraStatusNote();
}

function startActiveTanpuraSource() {
  syncBackgroundTanpuraAudio(true);
}

function stopActiveTanpuraSource() {
  ensureTanpuraWatchdogRunning(false);
  stopFallbackWebAudioTanpuraLoop();
  if (handoffCleanupTimer) {
    clearTimeout(handoffCleanupTimer);
    handoffCleanupTimer = null;
  }
  isDeckHandoffInProgress = false;
  getBgTanpuraDecks().forEach((el) => {
    if (el && !el.paused) el.pause();
  });
  if (recTanpuraSourceNode) {
    try { recTanpuraSourceNode.stop(); } catch (_) {}
    recTanpuraSourceNode = null;
  }
  syncTanpuraMediaSession();
}

function onTanpuraSourceChange(val, applyPresetSliders = true) {
  const boxFile = document.getElementById('boxCustomTanpuraFile');
  if (val === 'audio_file') {
    tanpuraSourceMode = 'audio_file';
    boxFile.classList.remove('hidden');
  } else {
    tanpuraSourceMode = MIRAJ_VOICING_CONFIGS[val] ? val : 'meditative';
    boxFile.classList.add('hidden');
    const cfg = MIRAJ_VOICING_CONFIGS[tanpuraSourceMode];
    if (cfg && applyPresetSliders) {
      document.getElementById('rngJawari').value = String(cfg.jawari);
      document.getElementById('lblJawari').textContent = cfg.jawari + '%';
      document.getElementById('rngTanpuraTempo').value = String(cfg.bpm);
      document.getElementById('lblTanpuraTempo').textContent = cfg.bpm + ' BPM';
      document.getElementById('chkJodi').checked = cfg.jodi;
      mirajBufferCache.clear();
      mirajPcmCache.clear();
      updateTanpuraUI();
    }
  }
  bgLoopSignature = '';
  localStorage.setItem('dmf_miraj_voicing', tanpuraSourceMode);
  refreshTanpuraStatusNote();
  if (isPlaying) syncBackgroundTanpuraAudio(true);
}

async function handleCustomTanpuraFileUpload(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;
  initAudio();
  try {
    const arr = await file.arrayBuffer();
    const OffCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const decoder = ctx || (OffCtx ? new OffCtx(1, 1, 44100) : null);
    if (!decoder) throw new Error('No audio decoder');
    customTanpuraBuffer = await decoder.decodeAudioData(arr.slice(0));
    customTanpuraTitle = file.name.replace(/\.[^.]+$/, '');
    customTanpuraBaseSaHz = parseFloat(document.getElementById('selCustomTanpuraBaseSa').value) || 130.81;
    await saveClipToDB({
      id: '__master_tanpura_sample__',
      category: 'tanpura_master',
      title: customTanpuraTitle,
      blob: file,
      baseSaHz: customTanpuraBaseSaHz,
      createdAt: Date.now()
    });
    inputEl.value = '';
    bgLoopSignature = '';
    refreshTanpuraStatusNote();
    if (isPlaying && tanpuraSourceMode === 'audio_file') syncBackgroundTanpuraAudio(true);
  } catch (e) {
    setTanpuraStatusText('Could not decode audio file — try .mp3, .wav, or .m4a.', true);
  }
}

async function onCustomTanpuraBaseSaChange(val) {
  customTanpuraBaseSaHz = parseFloat(val) || 130.81;
  bgLoopBaseSaHz = customTanpuraBaseSaHz;
  syncCustomTanpuraPlaybackRate();
  try {
    const clips = await getAllClipsFromDB();
    const rec = clips.find(c => c.id === '__master_tanpura_sample__');
    if (rec) {
      rec.baseSaHz = customTanpuraBaseSaHz;
      await saveClipToDB(rec);
    }
  } catch (_) {}
}

async function initTanpuraSourceOnBoot() {
  const savedSa = localStorage.getItem('dmf_student_sa');
  const selSa = document.getElementById('selSa');
  if (savedSa && selSa && Array.from(selSa.options).some(o => o.value === savedSa)) {
    selSa.value = savedSa;
    onFineChange();
    renderRagaTable();
    renderSwarMandal();
    renderKharajLadder();
    updateGamakLabels();
    drawShrutiCanvas();
  }

  // Hydrate voicing synchronously BEFORE awaiting IndexedDB so early user taps are never clobbered asynchronously
  const savedVoicing = localStorage.getItem('dmf_miraj_voicing') || 'meditative';
  const sel = document.getElementById('selTanpuraSource');
  if (sel && Array.from(sel.options).some(o => o.value === savedVoicing)) {
    sel.value = savedVoicing;
    onTanpuraSourceChange(savedVoicing, true);
  } else {
    onTanpuraSourceChange('meditative', true);
  }

  try {
    const clips = await getAllClipsFromDB();
    const savedSample = clips.find(c => c.id === '__master_tanpura_sample__');
    if (savedSample && savedSample.blob) {
      customTanpuraTitle = savedSample.title || 'Saved Tanpura';
      customTanpuraBaseSaHz = savedSample.baseSaHz || 130.81;
      const selBase = document.getElementById('selCustomTanpuraBaseSa');
      if (selBase) selBase.value = String(customTanpuraBaseSaHz.toFixed(2));
      const OffCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (OffCtx) {
        const off = new OffCtx(1, 1, 44100);
        const arr = await savedSample.blob.arrayBuffer();
        customTanpuraBuffer = await off.decodeAudioData(arr.slice(0));
      }
      if (tanpuraSourceMode === 'audio_file') {
        refreshTanpuraStatusNote();
        if (isPlaying) {
          bgLoopSignature = '';
          syncBackgroundTanpuraAudio(true);
        }
      }
    }
  } catch (_) {}
}

// Foreground-only visual string pluck animation synced directly to native <audio>.currentTime
function scheduleTanpura() {
  if (!isPlaying) return;
  checkDualDeckOverlapHandoff();
  if (document.visibilityState === 'hidden') return;
  const el = getBgTanpuraAudioEl();
  if (!el || el.paused || bgLoopDurationSec <= 0 || !bgLoopPluckEvents.length) return;
  if (!document.getElementById('chkTanpura')?.checked) return;

  const cur = el.currentTime % bgLoopDurationSec;
  const prev = bgLastUiCursorSec;
  if (prev >= 0) {
    for (let i = 0; i < bgLoopPluckEvents.length; i++) {
      const ev = bgLoopPluckEvents[i];
      const hit = cur >= prev ? (ev.timeSec > prev && ev.timeSec <= cur) : (ev.timeSec > prev || ev.timeSec <= cur);
      if (hit) flashStringUI(ev.side, ev.strIdx, 0);
    }
  }
  bgLastUiCursorSec = cur;
}

function playSingleStroke(type, time, vel = 1.0) {
  if (!ctx || type === '-') return;
  const sa = getSaHz();
  const dayanHz = sa < 170 ? sa * 2 : sa;
  const bayanHz = sa < 150 ? sa * 0.75 : sa * 0.5;

  if (type === 'MANJIRA') {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = vel > 1.05 ? 2093 : 1568;
    g.gain.setValueAtTime(0.08 * vel, time);
    g.gain.exponentialRampToValueAtTime(0.0005, time + 0.09);
    osc.connect(g); g.connect(pakhawajGain);
    osc.start(time); osc.stop(time + 0.1);
    return;
  }
  if (type === 'BASS_OPEN' || type === 'BASS_GA') {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(type === 'BASS_OPEN' ? bayanHz * 1.24 : bayanHz * 1.12, time);
    osc.frequency.exponentialRampToValueAtTime(type === 'BASS_OPEN' ? bayanHz * 0.94 : bayanHz * 0.85, time + 0.11);
    const dur = type === 'BASS_OPEN' ? 0.48 : 0.24;
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(0.42 * vel, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g); g.connect(pakhawajGain);
    osc.start(time); osc.stop(time + dur + 0.02);
  }
  if (type === 'DAYAN_TA' || type === 'DAYAN_DIN') {
    [1, 2.0, 3.01].forEach((mult, i) => {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(dayanHz * mult, time);
      const amp = (i === 0 ? 0.24 : i === 1 ? 0.11 : 0.04) * vel;
      const dur = type === 'DAYAN_DIN' ? (0.44 / (i + 1)) : (0.32 / (i + 0.8));
      g.gain.setValueAtTime(0.001, time);
      g.gain.linearRampToValueAtTime(amp, time + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
      osc.connect(g); g.connect(pakhawajGain);
      osc.start(time); osc.stop(time + dur + 0.02);
    });
  }
  if (type === 'CLOSED') {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(dayanHz * 1.35, time);
    osc.frequency.exponentialRampToValueAtTime(dayanHz * 0.75, time + 0.055);
    g.gain.setValueAtTime(0.24 * vel, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.075);
    osc.connect(g); g.connect(pakhawajGain);
    osc.start(time); osc.stop(time + 0.085);
  }
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.02), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 170);
  const noise = ctx.createBufferSource(); noise.buffer = buf;
  const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = type === 'CLOSED' ? 1400 : 950; nf.Q.value = 1.1;
  const ng = ctx.createGain(); ng.gain.value = 0.2 * vel;
  noise.connect(nf); nf.connect(ng); ng.connect(pakhawajGain);
  noise.start(time);
}

function triggerPakhawajBol(bol, time, beatSec, isSam, taalKey = '') {
  if (taalKey === 'pulse16') {
    playSingleStroke('MANJIRA', time, isSam ? 1.3 : (bol === 'Taal' ? 1.0 : 0.55));
    return;
  }
  const v = isSam ? 1.18 : 0.92, half = beatSec * 0.5;
  switch (bol) {
    case 'Dha':  playSingleStroke('BASS_OPEN', time, v); playSingleStroke('DAYAN_TA', time, v); break;
    case 'Din':
    case 'Dhi':  playSingleStroke('BASS_OPEN', time, v * 0.95); playSingleStroke('DAYAN_DIN', time, v * 0.85); break;
    case 'Ta':
    case 'Na':   playSingleStroke('DAYAN_TA', time, v); break;
    case 'Ti':
    case 'Ka':   playSingleStroke('CLOSED', time, v * 0.9); break;
    case 'Ga':   playSingleStroke('BASS_GA', time, v); break;
    case 'KiTa':
    case 'TiTa':
    case 'KaTa': playSingleStroke('CLOSED', time, v * 0.85); playSingleStroke('DAYAN_TA', time + half, v * 0.8); break;
    case 'GaDi': playSingleStroke('BASS_GA', time, v); playSingleStroke('CLOSED', time + half, v * 0.9); break;
    case 'GaNa': playSingleStroke('BASS_GA', time, v * 0.95); playSingleStroke('DAYAN_TA', time + half, v); break;
  }
}

// Gamak Pa->Sa vocal-formant syllable bounce for Chhand & Gamak guides
function triggerGamakSyllableTone(time, durSec, isHeadAccent) {
  if (!ctx) return;
  const sa = getSaHz();
  const paLow = swaraHz('Pa', -1);
  const osc = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  osc.type = 'sawtooth';
  f.type = 'bandpass'; f.frequency.value = 640; f.Q.value = 1.8;
  // Diaphragm Gamak bounce from Mandra Pa up into Madhya Sa
  osc.frequency.setValueAtTime(isHeadAccent ? paLow : sa * 0.94, time);
  osc.frequency.exponentialRampToValueAtTime(sa, time + Math.min(0.085, durSec * 0.45));
  const peak = isHeadAccent ? 0.13 : 0.065;
  g.gain.setValueAtTime(0.001, time);
  g.gain.linearRampToValueAtTime(peak, time + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, time + Math.min(0.35, durSec * 0.9));
  osc.connect(f); f.connect(g); g.connect(masterBus);
  osc.start(time); osc.stop(time + Math.min(0.38, durSec * 0.95));
}

function playLayakariTick(time) {
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = 'sine'; osc.frequency.value = 1320;
  g.gain.setValueAtTime(0.045, time);
  g.gain.exponentialRampToValueAtTime(0.0005, time + 0.03);
  osc.connect(g); g.connect(pakhawajGain);
  osc.start(time); osc.stop(time + 0.035);
}

function getActiveTaalKey() {
  if (isChhandSyncPlaying) return document.getElementById('selChhandTaal').value;
  return document.getElementById('selTaal').value;
}

function getActiveBpm() {
  if (isChhandSyncPlaying) return parseFloat(document.getElementById('rngChhandBpm').value);
  return parseFloat(document.getElementById('rngLaya').value);
}

function schedulePakhawaj() {
  if ((!isPakhawajOn && !isChhandSyncPlaying) || !ctx) return;
  const taalKey = getActiveTaalKey();
  const taal = TAALS[taalKey];
  const bpm = getActiveBpm();
  const beatSec = 60 / bpm;
  const div = parseInt(document.getElementById('selLayakari').value, 10);

  if (nextMatraTime < ctx.currentTime - 0.25) {
    nextMatraTime = ctx.currentTime + 0.04;
  }

  while (nextMatraTime < ctx.currentTime + 0.12) {
    const m = curMatra % taal.matras;
    const bol = taal.bols[m], sign = taal.signs[m];

    // Check auto-advance across the 11 Chhands right on Sam (m === 0)
    if (isChhandSyncPlaying && taal.matras === 16 && m === 0 && chhandAvartanCounter > 0) {
      const modeVal = parseInt(document.getElementById('selChhandAdvance').value, 10);
      if (modeVal > 0 && chhandAvartanCounter % modeVal === 0) {
        activeChhandIdx = (activeChhandIdx + 1) % CHHANDS_11.length;
        const targetIdx = activeChhandIdx;
        const dMs = Math.max(0, (nextMatraTime - ctx.currentTime) * 1000);
        setTimeout(() => selectChhandLine(targetIdx, false), dMs);
      }
    }

    triggerPakhawajBol(bol, nextMatraTime, beatSec, m === 0, taalKey);

    if (isChhandSyncPlaying && isChhandVoiceGuide && taal.matras === 16) {
      const sylInfo = CHHANDS_11[activeChhandIdx].syllables16[m];
      triggerGamakSyllableTone(nextMatraTime, beatSec, sylInfo.isHead);
    }

    if (!isChhandSyncPlaying && div > 1) {
      for (let s = 1; s < div; s++) playLayakariTick(nextMatraTime + (beatSec * s) / div);
    }

    const delayMs = Math.max(0, (nextMatraTime - ctx.currentTime) * 1000);
    const snapChhandIdx = activeChhandIdx;
    setTimeout(() => {
      highlightMatra(m, bol, sign, taal.matras);
      if (taal.matras === 16) highlightChhandBeat(m, snapChhandIdx);
    }, delayMs);

    if (m === taal.matras - 1 && isChhandSyncPlaying) chhandAvartanCounter++;
    curMatra = (m + 1) % taal.matras;
    nextMatraTime += beatSec;
  }
}

function highlightMatra(idx, bol, sign, total) {
  const tag = sign === 'X' ? 'SAM (X)' : sign === '0' ? 'Khaali (0)' : sign ? `Taali (${sign})` : 'Matra';
  document.getElementById('lblActiveBol').textContent = `${bol} • ${tag}`;
  document.getElementById('lblVibhagInfo').textContent = `Matra ${idx + 1} / ${total}`;
  for (let i = 0; i < total; i++) {
    const cell = document.getElementById(`mcell-${i}`);
    if (!cell) continue;
    cell.classList.remove('current-sam', 'current-beat');
    if (i === idx) cell.classList.add(i === 0 ? 'current-sam' : 'current-beat');
  }
}

function renderMatraGrid() {
  const taal = TAALS[document.getElementById('selTaal').value];
  const grid = document.getElementById('matraGrid');
  grid.innerHTML = '';
  taal.bols.forEach((bol, i) => {
    const sign = taal.signs[i];
    const div = document.createElement('div');
    div.id = `mcell-${i}`;
    div.className = 'matra-tile' + (i === 0 ? ' sam-tile' : '');
    div.onclick = () => auditionBol(bol);
    div.innerHTML = `<div class="matra-top mono"><span>${i + 1}</span><strong>${sign}</strong></div><div class="matra-bol mono">${bol}</div>`;
    grid.appendChild(div);
  });
}

function auditionBol(bol) { initAudio(); triggerPakhawajBol(bol, ctx.currentTime + 0.01, 0.45, bol === 'Dha'); }

// --- 4. CHHAND PRACTICE ENGINE (11 × 16-BEAT VISUAL SYNCHRONIZER) ---
function renderChhandMatrix() {
  const ch = CHHANDS_11[activeChhandIdx];
  const nextCh = CHHANDS_11[(activeChhandIdx + 1) % CHHANDS_11.length];
  const taalKey = document.getElementById('selChhandTaal').value;
  const taal = TAALS[taalKey];

  document.getElementById('lblChhandNum').textContent = `Chhand ${ch.num} of 11 • Grouping (${ch.formula}) = 16 Matras`;
  document.getElementById('lblChhandHero').textContent = ch.text;
  document.getElementById('lblChhandNext').textContent = `Up Next (#${nextCh.num}): ${nextCh.text}`;

  const wbRow = document.getElementById('chhandWordBlocks');
  wbRow.innerHTML = '';
  ch.blocks.forEach((b, idx) => {
    const div = document.createElement('div');
    div.id = `cwblock-${idx}`;
    div.className = 'word-span-block' + (b.word === 'Hari' ? ' hari' : '');
    div.style.gridColumn = `span ${b.beats}`;
    div.textContent = `${b.word} (${b.beats})`;
    wbRow.appendChild(div);
  });

  const sylRow = document.getElementById('chhandSyllables16');
  sylRow.innerHTML = '';
  ch.syllables16.forEach((s, mIdx) => {
    const cell = document.createElement('div');
    cell.id = `csyl-${mIdx}`;
    cell.className = 'syl-cell' + (mIdx % 4 === 0 ? ' vibhag-start' : '');
    cell.innerHTML = `<span class="syl-num mono">${mIdx + 1}</span><span class="syl-txt">${s.syllable}</span><span class="syl-bol mono">${taal.bols[mIdx]}</span>`;
    sylRow.appendChild(cell);
  });

  // Update 11-item selector buttons
  for (let i = 0; i < CHHANDS_11.length; i++) {
    const btn = document.getElementById(`chbtn-${i}`);
    if (btn) btn.className = 'chhand-item-btn' + (i === activeChhandIdx ? ' selected' : '');
  }
}

function renderChhandList() {
  const box = document.getElementById('chhandList11');
  box.innerHTML = '';
  CHHANDS_11.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.id = `chbtn-${idx}`;
    btn.className = 'chhand-item-btn' + (idx === activeChhandIdx ? ' selected' : '');
    btn.onclick = () => selectChhandLine(idx, true);
    btn.innerHTML = `<span><strong class="mono" style="color:var(--gold);margin-right:6px;">${c.num}.</strong>${c.text}</span><span class="mono" style="font-size:11px;color:var(--text-muted);">${c.formula}</span>`;
    box.appendChild(btn);
  });
}

function selectChhandLine(idx, resetCounter) {
  activeChhandIdx = idx;
  if (resetCounter) chhandAvartanCounter = 0;
  renderChhandMatrix();
}

function highlightChhandBeat(mIdx, chIdx) {
  const ch = CHHANDS_11[chIdx];
  for (let i = 0; i < 16; i++) {
    const el = document.getElementById(`csyl-${i}`);
    if (!el) continue;
    el.classList.remove('active-beat', 'active-sam');
    if (i === mIdx) el.classList.add(i === 0 ? 'active-sam' : 'active-beat');
  }
  const activeWordIdx = ch.syllables16[mIdx]?.wordIndex;
  ch.blocks.forEach((_, wIdx) => {
    const wb = document.getElementById(`cwblock-${wIdx}`);
    if (wb) wb.classList.toggle('active-word', wIdx === activeWordIdx);
  });
}

function toggleChhandSync() {
  initAudio();
  if (!isPlaying) toggleMasterPlay();
  isChhandSyncPlaying = !isChhandSyncPlaying;
  const btn = document.getElementById('btnChhandPlay');
  if (isChhandSyncPlaying) {
    isPakhawajOn = false;
    document.getElementById('btnPakhawaj').textContent = 'Start Pakhawaj';
    document.getElementById('btnPakhawaj').className = 'btn btn-sm';
    curMatra = 0;
    chhandAvartanCounter = 0;
    nextMatraTime = ctx.currentTime + 0.05;
    if (!pakhawajTimer) pakhawajTimer = setInterval(schedulePakhawaj, 35);
    btn.textContent = '■ Stop 16-Beat Chhand Taal';
    btn.className = 'btn btn-crimson';
  } else {
    btn.textContent = '▶ Start Synchronized 16-Beat Taal';
    btn.className = 'btn btn-gold';
  }
}

function toggleChhandVoiceGuide() {
  isChhandVoiceGuide = !isChhandVoiceGuide;
  const btn = document.getElementById('btnChhandVoice');
  btn.className = isChhandVoiceGuide ? 'btn btn-gold btn-sm' : 'btn btn-sm';
  btn.textContent = isChhandVoiceGuide ? 'Gamak Accent Guide: ON' : 'Gamak Accent Guide: OFF';
}

// --- 5. KHARAJ MANDRA SADHANA & GAMAK (PA-SA) ENGINE ---
function renderKharajLadder() {
  const box = document.getElementById('kharajLadderGrid');
  box.innerHTML = '';
  KHARAJ_STEPS.forEach((st) => {
    const hz = swaraHz(st.sw, st.oct).toFixed(1);
    const btn = document.createElement('button');
    btn.id = `kstep-${st.id}`;
    btn.className = 'kharaj-step' + (activeKharajId === st.id ? ' active' : '');
    btn.onclick = () => toggleKharajReferenceTone(st);
    btn.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="font-size:13.5px;">${st.label}</strong><span class="mono" style="font-size:12px;color:var(--gold);">${hz} Hz</span></div><div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">${st.tip}</div>`;
    box.appendChild(btn);
  });
}

function stopActiveKharajTone() {
  if (activeKharajOsc) {
    const oscToStop = activeKharajOsc;
    const gainToFade = activeKharajGain;
    activeKharajOsc = null;
    activeKharajFilter = null;
    activeKharajGain = null;
    try {
      if (gainToFade && ctx) {
        gainToFade.gain.cancelScheduledValues(ctx.currentTime);
        gainToFade.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.018);
      }
      oscToStop.stop(ctx ? ctx.currentTime + 0.08 : 0);
    } catch (_) {
      try { oscToStop.stop(); } catch (__) {}
    }
  }
}

function syncActiveKharajToneFrequency() {
  if (!activeKharajOsc || !activeKharajStep || !ctx) return;
  const freq = swaraHz(activeKharajStep.sw, activeKharajStep.oct);
  activeKharajOsc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.025);
  if (activeKharajFilter) {
    activeKharajFilter.frequency.setTargetAtTime(freq * 4.5, ctx.currentTime, 0.025);
  }
}

function toggleKharajReferenceTone(step) {
  initAudio();
  stopActiveKharajTone();
  if (activeKharajId === step.id) {
    activeKharajId = null;
    activeKharajStep = null;
    renderKharajLadder();
    return;
  }
  activeKharajId = step.id;
  activeKharajStep = step;
  const freq = swaraHz(step.sw, step.oct);
  const osc = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  osc.setPeriodicWave(bodyWave);
  osc.frequency.value = freq;
  f.type = 'lowpass'; f.frequency.value = freq * 4.5;
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.setTargetAtTime(0.16, ctx.currentTime, 0.02);
  osc.connect(f); f.connect(g); g.connect(masterBus);
  osc.start();
  activeKharajOsc = osc;
  activeKharajFilter = f;
  activeKharajGain = g;
  renderKharajLadder();
}

function getGamakBpm() {
  const raw = parseFloat(document.getElementById('rngGamakBpm')?.value || '6');
  return Math.min(40, Math.max(0.2, Number.isFinite(raw) ? raw : 6));
}

function formatGamakNoteHold(bpm) {
  const holdSec = 30 / bpm;
  return holdSec >= 10 ? `${holdSec.toFixed(0)}s / note` : `${holdSec.toFixed(1)}s / note`;
}

function onGamakBpmInput(val) {
  const bpm = Math.min(40, Math.max(0.2, parseFloat(val) || 6));
  const lbl = document.getElementById('lblGamakBpm');
  if (lbl) lbl.textContent = `${bpm.toFixed(1)} BPM (${formatGamakNoteHold(bpm)})`;
  if (isGamakPulseOn && gamakRunTickFn) {
    if (gamakTimer) clearTimeout(gamakTimer);
    const newStepMs = (60 / bpm) * 500;
    const elapsed = performance.now() - gamakLastTickAt;
    const remaining = Math.max(25, newStepMs - elapsed);
    gamakTimer = setTimeout(gamakRunTickFn, remaining);
  }
}

function setGamakBpmPreset(val) {
  const rng = document.getElementById('rngGamakBpm');
  if (rng) rng.value = String(val);
  onGamakBpmInput(val);
}

function stopGamakSustainedTone() {
  if (activeGamakOsc) {
    try { activeGamakOsc.stop(); } catch (_) {}
    activeGamakOsc = null;
    activeGamakFilter = null;
    activeGamakGain = null;
  }
}

function syncGamakSoundMute() {
  const soundOn = document.getElementById('chkGamakSound')?.checked;
  if (!isGamakPulseOn || !soundOn) {
    stopGamakSustainedTone();
  } else if (ctx && !activeGamakOsc) {
    const reg = document.getElementById('selGamakReg')?.value || 'mandra';
    const paFreq = reg === 'mandra' ? swaraHz('Pa', -1) : swaraHz('Pa', 0);
    const saFreq = reg === 'taar' ? swaraHz('Sa', 1) : swaraHz('Sa', 0);
    const targetHz = gamakBeatToggle ? paFreq : saFreq;
    ensureAndGlideGamakTone(targetHz, 0.08);
  }
}

function ensureAndGlideGamakTone(targetHz, stepSec) {
  if (!ctx) return;
  const now = ctx.currentTime + 0.005;
  if (!activeGamakOsc) {
    const osc = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    osc.setPeriodicWave(bodyWave);
    osc.frequency.setValueAtTime(targetHz, now);
    f.type = 'lowpass';
    f.frequency.setValueAtTime(targetHz * 4.5, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.15, now + 0.05);
    osc.connect(f); f.connect(g); g.connect(masterBus);
    osc.start(now);
    activeGamakOsc = osc;
    activeGamakFilter = f;
    activeGamakGain = g;
    return;
  }
  const glideSec = Math.min(0.16, Math.max(0.04, stepSec * 0.2));
  activeGamakOsc.frequency.cancelScheduledValues(now);
  activeGamakOsc.frequency.setValueAtTime(Math.max(40, activeGamakOsc.frequency.value), now);
  activeGamakOsc.frequency.exponentialRampToValueAtTime(targetHz, now + glideSec);
  activeGamakFilter.frequency.setTargetAtTime(targetHz * 4.5, now, 0.05);
  activeGamakGain.gain.cancelScheduledValues(now);
  activeGamakGain.gain.setValueAtTime(0.19, now);
  activeGamakGain.gain.exponentialRampToValueAtTime(0.13, now + Math.min(0.35, stepSec * 0.5));
}

function toggleGamakPulse() {
  initAudio();
  if (!isPlaying) toggleMasterPlay();
  isGamakPulseOn = !isGamakPulseOn;
  const btn = document.getElementById('btnGamakStart');
  if (!isGamakPulseOn) {
    if (gamakTimer) clearTimeout(gamakTimer);
    gamakTimer = null;
    gamakRunTickFn = null;
    stopGamakSustainedTone();
    btn.textContent = '▶ Start Pa–Sa Gamak Guide';
    btn.className = 'btn btn-gold';
    document.getElementById('gamakNodePa').classList.remove('pulsing');
    document.getElementById('gamakNodeSa').classList.remove('pulsing');
    return;
  }
  btn.textContent = '■ Stop Pa–Sa Gamak';
  btn.className = 'btn btn-crimson';

  const runTick = () => {
    if (!isGamakPulseOn || !ctx) return;
    gamakLastTickAt = performance.now();
    const reg = document.getElementById('selGamakReg').value;
    const paFreq = reg === 'mandra' ? swaraHz('Pa', -1) : swaraHz('Pa', 0);
    const saFreq = reg === 'taar' ? swaraHz('Sa', 1) : swaraHz('Sa', 0);
    const bpm = getGamakBpm();
    const stepMs = (60 / bpm) * 500; // Pa on half-cycle, Sa on half-cycle (0.2 BPM = 150s each, 40 BPM = 0.75s each)

    gamakBeatToggle = !gamakBeatToggle;
    const targetHz = gamakBeatToggle ? paFreq : saFreq;
    document.getElementById('gamakNodePa').classList.toggle('pulsing', gamakBeatToggle);
    document.getElementById('gamakNodeSa').classList.toggle('pulsing', !gamakBeatToggle);
    if (!gamakBeatToggle) {
      gamakCycles++;
      document.getElementById('lblGamakCount').textContent = `${gamakCycles} Pa–Sa oscillations`;
    }

    if (document.getElementById('chkGamakSound').checked) {
      ensureAndGlideGamakTone(targetHz, stepMs / 1000);
    } else {
      stopGamakSustainedTone();
    }
    gamakTimer = setTimeout(runTick, stepMs);
  };
  gamakRunTickFn = runTick;
  runTick();
}

function transitionGamakToChhand() {
  if (isGamakPulseOn) toggleGamakPulse();
  if (!isChhandVoiceGuide) toggleChhandVoiceGuide();
  switchTab('chhand');
  if (!isChhandSyncPlaying) toggleChhandSync();
}

// --- 6. PERSISTENT INDEXEDDB TEACHER MINI-RECORDINGS & BANDISH AUTO-SWARA STUDIO ---
const DB_NAME = 'dmf_dhrupad_student_db';
const STORE_CLIPS = 'teacher_clips';
let dbInstance = null;
const activeAudioPlayers = new Map(); // clipId -> { audio, timer, animFrame }

function openClipsDB() {
  if (dbInstance) return Promise.resolve(dbInstance);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_CLIPS)) {
        db.createObjectStore(STORE_CLIPS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => { dbInstance = req.result; resolve(dbInstance); };
    req.onerror = () => reject(req.error);
  });
}

async function saveClipToDB(clip) {
  const db = await openClipsDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CLIPS, 'readwrite');
    tx.objectStore(STORE_CLIPS).put(clip);
    tx.oncomplete = () => resolve(clip);
    tx.onerror = () => reject(tx.error);
  });
}

async function getAllClipsFromDB() {
  const db = await openClipsDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CLIPS, 'readonly');
    const req = tx.objectStore(STORE_CLIPS).getAll();
    req.onsuccess = () => resolve((req.result || []).sort((a, b) => b.createdAt - a.createdAt));
    req.onerror = () => reject(req.error);
  });
}

async function deleteClipFromDB(id) {
  stopClipPlayback(id);
  const db = await openClipsDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_CLIPS, 'readwrite');
    tx.objectStore(STORE_CLIPS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function handleTeacherFileUpload(category, inputEl) {
  const files = Array.from(inputEl.files || []);
  if (!files.length) return;
  const ragaId = document.getElementById('selRaga').value;
  for (const file of files) {
    const clip = {
      id: 'clip-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      category,
      ragaId,
      section: category === 'bandish' ? document.getElementById('selBandishPart').value : category,
      title: file.name.replace(/\.[^.]+$/, ''),
      blob: file,
      mimeType: file.type || 'audio/ogg',
      loopMode: 'loop', // 'once' | 'loop' | 'call_response'
      speed: 1.0,
      lyrics: '',
      sargam: '',
      createdAt: Date.now()
    };
    await saveClipToDB(clip);
  }
  inputEl.value = '';
  await renderAllClipShelves();
}

// Synthesize a clean WAV Blob so students can test Guruji reference clips & Auto-Swara DSP immediately
function buildWavBlobFromMelody(notesSeq, baseSaHz, beatDurSec = 0.36) {
  const sr = 24000;
  let totalSec = 0.12;
  notesSeq.forEach((item) => {
    const beats = item[2] ?? 1;
    const pause = item[3] ?? 0.04;
    totalSec += beats * beatDurSec + pause;
  });
  totalSec += 0.12;

  const pcm = new Float32Array(Math.ceil(totalSec * sr));
  let cursorSec = 0.12;
  let p1 = 0, p2 = 0, p3 = 0;

  notesSeq.forEach((item) => {
    const sw = item[0], oct = item[1], beats = item[2] ?? 1, pause = item[3] ?? 0.04;
    const durSec = beats * beatDurSec;
    const f0 = swaraHz(sw, oct, baseSaHz);
    const start = Math.floor(cursorSec * sr);
    const len = Math.floor(durSec * sr);
    for (let i = 0; i < len && start + i < pcm.length; i++) {
      const t = i / sr;
      const att = 0.35 + 0.65 * Math.min(1, t / 0.032);
      const rel = 0.35 + 0.65 * Math.min(1, (durSec - t) / 0.035);
      const env = Math.min(att, rel);
      const instF = f0 * (1 + 0.0025 * Math.sin(2 * Math.PI * 5.2 * t));
      p1 += (2 * Math.PI * instF) / sr;
      p2 += (2 * Math.PI * instF * 2) / sr;
      p3 += (2 * Math.PI * instF * 3) / sr;
      pcm[start + i] = env * (0.46 * Math.sin(p1) + 0.24 * Math.sin(p2) + 0.12 * Math.sin(p3));
    }
    cursorSec += durSec + pause;
  });

  const wavBuf = new ArrayBuffer(44 + pcm.length * 2);
  const view = new DataView(wavBuf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcm.length * 2, true);
  writeStr(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) {
    const s = Math.max(-1, Math.min(1, pcm[i]));
    view.setInt16(44 + i * 2, s * 0x7fff, true);
  }
  return new Blob([wavBuf], { type: 'audio/wav' });
}

async function addBhajoReExampleClip() {
  const cSharpSa = 138.59;
  // Ground-truth Raga Charukeshi example Bandish:
  // Lyrics: "Bha-jo-o re-e-e\nra-aa-m na-aa-m."
  // Sargam (C#): "dha - ni - sa - re - re - re\nga - ma - re re- re -sa"
  // In Raga Charukeshi, Mandra dha & ni are Komal (d1 = 128/81, n1 = 16/9), Poorvang is Shuddha (R2, G1, M1)
  document.getElementById('selRaga').value = 'charukeshi';
  onRagaChange();
  const score = [
    ['d1', -1, 2, 0.01],
    ['n1', -1, 2, 0.01],
    ['Sa',  0, 2, 0.01],
    ['R2',  0, 2, 0.01],
    ['R2',  0, 2, 0.01],
    ['R2',  0, 2, 0.42],
    ['G1',  0, 2, 0.01],
    ['M1',  0, 2, 0.01],
    ['R2',  0, 1, 0.01],
    ['R2',  0, 2, 0.01],
    ['R2',  0, 2, 0.01],
    ['Sa',  0, 2, 0.04]
  ];
  const blob = buildWavBlobFromMelody(score, cSharpSa, 0.34);
  const clip = {
    id: 'clip-bhajo-' + Date.now(),
    category: 'bandish',
    ragaId: 'charukeshi',
    section: 'Sthayi',
    title: 'Bhajo Re Ram Naam (Raga Charukeshi • C#)',
    blob,
    mimeType: 'audio/wav',
    loopMode: 'loop',
    speed: 1.0,
    lyrics: 'Bha-jo-o re-e-e\nra-aa-m na-aa-m.',
    sargam: 'dha - ni - sa - re - re - re\nga - ma - re re - re - sa',
    createdAt: Date.now()
  };
  await saveClipToDB(clip);
  await renderAllClipShelves();
}

async function addSampleGuruClip(category) {
  const ragaId = document.getElementById('selRaga').value;
  const raga = RAGAS[ragaId];
  const sa = getSaHz();
  let title = '', seq = [], lyrics = '', sargam = '';

  if (category === 'kharaj') {
    title = 'Sample Guruji Kharaj Descent (Sa → Pạ → Sạ)';
    seq = [['Sa',0,2],['N1',-1,2],['D2',-1,2],['Pa',-1,2],['M1',-1,2],['G1',-1,2],['R2',-1,2],['Sa',-1,4]];
    lyrics = 'आ — — (Madhya Sa down to Lower Sạ)';
  } else if (category === 'gamak') {
    title = 'Sample Guruji Pạ–Sa Gamak Phrase';
    seq = [['Pa',-1,1],['Sa',0,1],['Pa',-1,1],['Sa',0,1],['Pa',-1,1],['Sa',0,1],['Pa',-1,1],['Sa',0,1]];
    lyrics = 'ना रा य ण (Pạ–Sa Gamak Weight)';
  } else if (category === 'chhand') {
    const ch = CHHANDS_11[activeChhandIdx];
    title = `Sample Chhand #${ch.num}: ${ch.text}`;
    seq = ch.syllables16.map(s => [s.isHead ? 'Pa' : 'Sa', s.isHead ? -1 : 0, 1]);
    lyrics = ch.text;
  } else {
    title = `${raga.title} — Sthayi Bandish Fragment (Demo)`;
    seq = raga.sampleMelody.map(([sw, oct]) => [sw, oct, 2]);
    lyrics = raga.sampleLyrics;
    sargam = raga.sampleMelody.map(([sw]) => PLAIN_SARGAM_TOKEN[sw] || SWARAS[sw].sargam.toLowerCase()).join(' - ');
  }

  const blob = buildWavBlobFromMelody(seq, sa, category === 'chhand' ? 0.28 : 0.34);
  const clip = {
    id: 'clip-' + Date.now(),
    category,
    ragaId,
    section: category === 'bandish' ? 'Sthayi' : category,
    title,
    blob,
    mimeType: 'audio/wav',
    loopMode: 'loop',
    speed: 1.0,
    lyrics,
    sargam,
    createdAt: Date.now()
  };
  await saveClipToDB(clip);
  await renderAllClipShelves();
}

function stopClipPlayback(clipId) {
  const entry = activeAudioPlayers.get(clipId);
  if (!entry) return;
  if (entry.timer) clearTimeout(entry.timer);
  if (entry.anim) cancelAnimationFrame(entry.anim);
  try { entry.audio.pause(); entry.audio.currentTime = 0; } catch (_) {}
  if (entry.url) URL.revokeObjectURL(entry.url);
  activeAudioPlayers.delete(clipId);
  const card = document.getElementById(`clipcard-${clipId}`);
  if (card) card.classList.remove('playing');
  const btn = document.getElementById(`clipplay-${clipId}`);
  if (btn) { btn.textContent = '▶ Play'; btn.className = 'btn btn-gold btn-sm'; }
  const status = document.getElementById(`clipstatus-${clipId}`);
  if (status) status.textContent = '';
}

async function toggleClipPlayback(clipId) {
  if (activeAudioPlayers.has(clipId)) {
    stopClipPlayback(clipId);
    return;
  }
  initAudio();
  const clips = await getAllClipsFromDB();
  const clip = clips.find(c => c.id === clipId);
  if (!clip) return;

  const url = URL.createObjectURL(clip.blob);
  const audio = new Audio(url);
  audio.preservesPitch = true;
  audio.playbackRate = clip.speed || 1.0;

  const state = { audio, url, timer: null, anim: null };
  activeAudioPlayers.set(clipId, state);

  const card = document.getElementById(`clipcard-${clipId}`);
  if (card) card.classList.add('playing');
  const btn = document.getElementById(`clipplay-${clipId}`);
  if (btn) { btn.textContent = '■ Stop'; btn.className = 'btn btn-crimson btn-sm'; }

  audio.onended = () => {
    if (!activeAudioPlayers.has(clipId)) return;
    if (clip.loopMode === 'once') {
      stopClipPlayback(clipId);
    } else if (clip.loopMode === 'loop') {
      audio.currentTime = 0;
      audio.play().catch(() => stopClipPlayback(clipId));
    } else if (clip.loopMode === 'call_response') {
      // Call & Response: pause for 1x fragment duration so student sings back over drone!
      const waitMs = Math.max(1800, ((audio.duration || 3) / (clip.speed || 1)) * 1000);
      const stEl = document.getElementById(`clipstatus-${clipId}`);
      if (stEl) stEl.textContent = '🎤 Your Turn — Repeat over Tanpura...';
      state.timer = setTimeout(() => {
        if (!activeAudioPlayers.has(clipId)) return;
        if (stEl) stEl.textContent = '👂 Guruji Playing...';
        audio.currentTime = 0;
        audio.play().catch(() => stopClipPlayback(clipId));
      }, waitMs);
    }
  };

  const stEl = document.getElementById(`clipstatus-${clipId}`);
  if (stEl) stEl.textContent = clip.loopMode === 'call_response' ? '👂 Guruji Playing...' : '';
  audio.play().catch(() => stopClipPlayback(clipId));
}

async function updateClipField(clipId, patch, rerender = true) {
  const clips = await getAllClipsFromDB();
  const clip = clips.find(c => c.id === clipId);
  if (!clip) return;
  Object.assign(clip, patch);
  await saveClipToDB(clip);
  if (activeAudioPlayers.has(clipId) && patch.speed) {
    activeAudioPlayers.get(clipId).audio.playbackRate = patch.speed;
  }
  if (rerender) await renderAllClipShelves();
}

// --- LIVE MICROPHONE PITCH TRACKER (KHARAJ DOWN TO LOWER SA + 22-SHRUTI GRAPH) ---
const PLAIN_SARGAM_TOKEN = {
  Sa: 'sa', r1: 're', r2: 're', R1: 're', R2: 're',
  g1: 'ga', g2: 'ga', G1: 'ga', G2: 'ga',
  M1: 'ma', M2: 'ma',
  Pa: 'pa',
  d1: 'dha', d2: 'dha', D2: 'dha',
  n1: 'ni', N1: 'ni'
};

function prefilterVocalPCM(pcm, sr) {
  const n = pcm.length;
  const out = new Float32Array(n);
  if (!n) return out;
  const dt = 1 / sr;
  // 1st-order High-pass at 48 Hz (removes mic handling thumps while preserving Lower Sạ down to 55–69 Hz)
  const rcHp = 1 / (2 * Math.PI * 48);
  const alphaHp = rcHp / (rcHp + dt);
  let prevX = pcm[0], prevY = 0;
  for (let i = 0; i < n; i++) {
    const y = alphaHp * (prevY + pcm[i] - prevX);
    prevX = pcm[i];
    prevY = y;
    out[i] = y;
  }
  // 2-pass cascaded low-pass at 560 Hz (-12 dB/oct roll-off: suppresses 500–900 Hz F1/F2 vowel formants)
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

function estimatePitchNSDF(buf, sr, minHz = 50, maxHz = 680, rmsGate = 0.008) {
  let sumSq = 0;
  for (let i = 0; i < buf.length; i++) sumSq += buf[i] * buf[i];
  if (Math.sqrt(sumSq / buf.length) < rmsGate) return null;

  const minLag = Math.max(2, Math.floor(sr / maxHz));
  const maxLag = Math.min(Math.floor(buf.length * 0.62), Math.ceil(sr / minHz));
  const win = Math.min(1800, buf.length - maxLag - 1);
  if (win <= 32 || maxLag <= minLag + 2) return null;

  const nsdf = new Float32Array(maxLag + 2);
  for (let lag = minLag; lag <= maxLag + 1; lag++) {
    let num = 0, den = 0;
    for (let i = 0; i < win; i++) {
      const a = buf[i], b = buf[i + lag];
      num += a * b;
      den += a * a + b * b;
    }
    nsdf[lag] = den > 0 ? (2 * num) / den : 0;
  }

  const keyMaxima = [];
  let inPos = false, lobeLag = -1, lobeVal = 0;
  let startLag = minLag;
  while (startLag < maxLag && nsdf[startLag] > 0 && nsdf[startLag + 1] <= nsdf[startLag]) startLag++;

  for (let lag = startLag; lag <= maxLag; lag++) {
    const v = nsdf[lag];
    if (v > 0) {
      if (!inPos) { inPos = true; lobeLag = lag; lobeVal = v; }
      else if (v > lobeVal) { lobeVal = v; lobeLag = lag; }
    } else if (inPos) {
      if (lobeLag > minLag && lobeLag < maxLag) keyMaxima.push({ lag: lobeLag, val: lobeVal });
      inPos = false;
    }
  }
  if (inPos && lobeLag > minLag && lobeLag < maxLag && nsdf[lobeLag] >= nsdf[lobeLag + 1]) {
    keyMaxima.push({ lag: lobeLag, val: lobeVal });
  }
  if (!keyMaxima.length) return null;

  let globalMax = 0;
  for (const m of keyMaxima) if (m.val > globalMax) globalMax = m.val;
  if (globalMax < 0.46) return null;

  const cutoff = Math.max(0.46, 0.86 * globalMax);
  let chosen = keyMaxima.find(m => m.val >= cutoff) || keyMaxima[0];

  for (const mult of [4, 3, 2]) {
    const targetLag = chosen.lag * mult;
    if (targetLag <= maxLag) {
      const tol = Math.max(3, Math.round(targetLag * 0.04));
      const sub = keyMaxima.find(m => Math.abs(m.lag - targetLag) <= tol);
      if (sub && sub.val > chosen.val + 0.045) {
        chosen = sub;
        break;
      }
    }
  }

  const bestLag = chosen.lag;
  const y1 = nsdf[bestLag - 1], y2 = nsdf[bestLag], y3 = nsdf[bestLag + 1];
  const denom = y1 - 2 * y2 + y3;
  const delta = Math.abs(denom) > 1e-9 ? (0.5 * (y1 - y3)) / denom : 0;
  return sr / (bestLag + Math.max(-0.5, Math.min(0.5, delta)));
}

async function renderAllClipShelves() {
  const allClips = await getAllClipsFromDB();
  ['kharaj', 'gamak', 'chhand', 'bandish'].forEach(cat => {
    const container = document.getElementById(`shelf-${cat}`);
    if (!container) return;
    let list = allClips.filter(c => c.category === cat);
    if (cat === 'bandish') {
      const filterRaga = document.getElementById('selBandishFilter')?.value || 'all';
      if (filterRaga !== 'all') list = list.filter(c => c.ragaId === filterRaga);
    }
    if (list.length === 0) {
      container.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:10px;border:1px dashed var(--border-subtle);border-radius:8px;text-align:center;">No Guruji voice clips added in this section yet. Tap <strong>+ Add WhatsApp Audio</strong> or <strong>Load Sample Phrase</strong> above.</div>`;
      return;
    }

    container.innerHTML = '';
    list.forEach(clip => {
      const isAct = activeAudioPlayers.has(clip.id);
      const ragaTitle = (RAGAS[clip.ragaId] || RAGAS.bhupali).title;
      const div = document.createElement('div');
      div.id = `clipcard-${clip.id}`;
      div.className = 'clip-card' + (isAct ? ' playing' : '');

      let bandishExtra = '';
      if (cat === 'bandish') {
        const ragaOpts = Object.keys(RAGAS)
          .map(rk => `<option value="${rk}" ${clip.ragaId === rk ? 'selected' : ''}>${RAGAS[rk].title}</option>`)
          .join('');
        bandishExtra = `
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:11.5px;color:var(--text-muted);">Raga:</span>
            <select class="select-input" style="width:auto;padding:4px 8px;font-size:11.5px;" onchange="updateClipField('${clip.id}', {ragaId: this.value}, true)">
              ${ragaOpts}
            </select>
          </div>
          <div class="controls-2col" style="margin-bottom:0;">
            <div>
              <label class="field-label"><span>Bandish Lyrics (Sahitya)</span></label>
              <textarea class="textarea-input" placeholder="Write Braj / Hindi / Sanskrit Bandish lyrics..." onchange="updateClipField('${clip.id}', {lyrics: this.value}, false)">${clip.lyrics || ''}</textarea>
            </div>
            <div>
              <label class="field-label"><span>Swara Lipi (Sargam Notation)</span></label>
              <textarea class="textarea-input mono" placeholder="Write Sargam notation (e.g. dha - ni - sa - re - re - re)..." onchange="updateClipField('${clip.id}', {sargam: this.value}, false)">${clip.sargam || ''}</textarea>
            </div>
          </div>
        `;
      }

      div.innerHTML = `
        <div class="clip-header">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="clip-title">${clip.title}</span>
            <span class="clip-badge">${ragaTitle}${clip.section && cat === 'bandish' ? ' • ' + clip.section : ''}</span>
            <span id="clipstatus-${clip.id}" style="font-size:11.5px;color:var(--gold);font-weight:600;"></span>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <button id="clipplay-${clip.id}" class="btn ${isAct ? 'btn-crimson' : 'btn-gold'} btn-sm" onclick="toggleClipPlayback('${clip.id}')">${isAct ? '■ Stop' : '▶ Play'}</button>
            <select class="select-input" style="width:auto;padding:4px 8px;font-size:11.5px;" onchange="updateClipField('${clip.id}', {loopMode: this.value}, false)">
              <option value="once" ${clip.loopMode === 'once' ? 'selected' : ''}>1x Play Once</option>
              <option value="loop" ${clip.loopMode === 'loop' ? 'selected' : ''}>∞ Loop Continuously</option>
              <option value="call_response" ${clip.loopMode === 'call_response' ? 'selected' : ''}>🎤 Guru → You Loop</option>
            </select>
            <select class="select-input mono" style="width:auto;padding:4px 7px;font-size:11.5px;" onchange="updateClipField('${clip.id}', {speed: parseFloat(this.value)}, false)">
              <option value="1" ${(clip.speed || 1) === 1 ? 'selected' : ''}>1.0x</option>
              <option value="0.75" ${clip.speed === 0.75 ? 'selected' : ''}>0.75x Slow</option>
            </select>
            <button class="btn btn-sm" title="Remove clip" onclick="deleteClipFromDB('${clip.id}').then(renderAllClipShelves)">✕</button>
          </div>
        </div>
        ${bandishExtra}
      `;
      container.appendChild(div);
    });
  });
}

// --- 7. GLOBAL TRANSPORT, PITCH TRACKER & RECORDER ---
function setMasterPlayButtonUI(playing) {
  const btn = document.getElementById('btnMasterPlay');
  if (!btn) return;
  document.getElementById('masterPlayIcon').textContent = playing ? '■' : '▶';
  document.getElementById('masterPlayLabel').textContent = playing ? 'Stop Drone' : 'Start Manual Tanpura';
  btn.className = playing ? 'btn btn-crimson' : 'btn btn-gold';
}

function toggleMasterPlay() {
  const bgEl = getBgTanpuraAudioEl();
  const tanpuraChecked = document.getElementById('chkTanpura')?.checked !== false;

  // Smart 1-tap resume if an external call or Bluetooth disconnect paused the OS player while transport was active
  if (isPlaying && tanpuraChecked && (tanpuraWasInterrupted || bgEl.paused)) {
    userStoppedTanpuraIntentionally = false;
    tanpuraWasInterrupted = false;
    healAudioPipeline(true);
    refreshTanpuraStatusNote();
    return;
  }

  initAudio();
  isPlaying = !isPlaying;
  setMasterPlayButtonUI(isPlaying);
  requestConcertWakeLock(isPlaying);
  if (isPlaying) {
    userStoppedTanpuraIntentionally = false;
    tanpuraWasInterrupted = false;
    bgLastUiCursorSec = -1;
    if (!tanpuraTimer) tanpuraTimer = setInterval(scheduleTanpura, 45);
    startActiveTanpuraSource();
  } else {
    userStoppedTanpuraIntentionally = true;
    tanpuraWasInterrupted = false;
    stopActiveTanpuraSource();
    refreshTanpuraStatusNote();
    if (isPakhawajOn) togglePakhawaj();
    if (isChhandSyncPlaying) toggleChhandSync();
    if (isGamakPulseOn) toggleGamakPulse();
  }
}

function togglePakhawaj() {
  initAudio();
  verifyOrRebuildAudioContext(true);
  if (!isPlaying) toggleMasterPlay();
  isPakhawajOn = !isPakhawajOn;
  if (isPakhawajOn && isChhandSyncPlaying) {
    isChhandSyncPlaying = false;
    document.getElementById('btnChhandPlay').textContent = '▶ Start Synchronized 16-Beat Taal';
    document.getElementById('btnChhandPlay').className = 'btn btn-gold';
  }
  const btn = document.getElementById('btnPakhawaj');
  btn.textContent = isPakhawajOn ? 'Stop Pakhawaj' : 'Start Pakhawaj';
  btn.className = isPakhawajOn ? 'btn btn-gold btn-sm' : 'btn btn-sm';
  if (isPakhawajOn && ctx) {
    curMatra = 0;
    nextMatraTime = ctx.currentTime + 0.05;
    if (!pakhawajTimer) pakhawajTimer = setInterval(schedulePakhawaj, 35);
  }
}

function syncEngines() {
  if (isPlaying) {
    syncBackgroundTanpuraAudio(true);
  }
}
function onSaChange() {
  localStorage.setItem('dmf_student_sa', document.getElementById('selSa').value);
  onFineChange();
  renderRagaTable();
  renderKharajLadder();
  updateGamakLabels();
  drawShrutiCanvas();
  refreshTanpuraStatusNote();
  if (isPlaying) syncBackgroundTanpuraAudio(true);
}
function onFineChange() {
  const c = document.getElementById('rngFine').value;
  document.getElementById('lblFine').textContent = `${c > 0 ? '+' : ''}${c} c • ${getSaHz().toFixed(1)} Hz`;
  renderRagaTable();
  renderKharajLadder();
  syncActiveKharajToneFrequency();
  updateGamakLabels();
  syncCustomTanpuraPlaybackRate();
}
function setTemperament(mode) {
  temperament = mode;
  document.getElementById('btnJI').className = 'seg-btn' + (mode === 'JI' ? ' active' : '');
  document.getElementById('btnTET').className = 'seg-btn' + (mode === 'TET' ? ' active' : '');
  renderRagaTable(); renderSwarMandal(); renderKharajLadder(); syncActiveKharajToneFrequency(); drawShrutiCanvas();
  if (isPlaying) syncBackgroundTanpuraAudio(true);
}
function onRagaChange() {
  const r = RAGAS[document.getElementById('selRaga').value];
  document.getElementById('selStr1').value = r.str1;
  updateTanpuraUI(); renderRagaTable(); renderSwarMandal(); drawShrutiCanvas();
}
function updateTanpuraUI() {
  const s1 = document.getElementById('selStr1').value;
  const s1R = document.getElementById('selStr1R').value;
  document.getElementById('tag-L-0').textContent = s1;
  document.getElementById('tag-R-0').textContent = s1R === 'same' ? s1 : (s1R === 'SaOct' ? 'Sȧ' : s1R);
  document.getElementById('lblStr1L').textContent = `${s1} · Sa · Sa · Sạ`;
  refreshTanpuraStatusNote();
  if (isPlaying) syncBackgroundTanpuraAudio(true);
}
function onTaalChange() { curMatra = 0; renderMatraGrid(); }
function onLayaChange() {
  const v = parseInt(document.getElementById('rngLaya').value, 10);
  document.getElementById('lblLaya').textContent = `${v} BPM (${v < 55 ? 'Vilambit' : v < 110 ? 'Madhya' : 'Drut'})`;
}
function updateGamakLabels() {
  const reg = document.getElementById('selGamakReg')?.value || 'mandra';
  const paNum = reg === 'mandra' ? swaraHz('Pa', -1) : swaraHz('Pa', 0);
  const saNum = reg === 'taar' ? swaraHz('Sa', 1) : swaraHz('Sa', 0);
  const elPa = document.getElementById('lblGamakPaHz');
  const elSa = document.getElementById('lblGamakSaHz');
  if (elPa) elPa.textContent = `${reg === 'mandra' ? 'Mandra Pạ' : 'Madhya Pa'} (${paNum.toFixed(1)} Hz)`;
  if (elSa) elSa.textContent = `${reg === 'taar' ? 'Taar Sȧ' : 'Madhya Sa'} (${saNum.toFixed(1)} Hz)`;
  if (isGamakPulseOn && activeGamakOsc && ctx) {
    const targetHz = gamakBeatToggle ? paNum : saNum;
    activeGamakOsc.frequency.setTargetAtTime(targetHz, ctx.currentTime, 0.04);
    if (activeGamakFilter) activeGamakFilter.frequency.setTargetAtTime(targetHz * 4.5, ctx.currentTime, 0.04);
  }
}

// Live Mic & 22-Shruti Graph
let micStream = null, analyser = null, micBuf = null, isMicOn = false;
let isSimAalap = false, simOsc = null, simGain = null, simPhase = 0;
const pitchHistory = new Array(140).fill(null);

function releaseLiveMicForPlayback() {
  if (!isMicOn) return;
  isMicOn = false;
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop());
    micStream = null;
  }
  document.querySelectorAll('.mic-toggle-btn').forEach(b => b.textContent = 'Enable Live Mic');
  enforcePlaybackAudioSession();
  if (isPlaying) syncBackgroundTanpuraAudio(true);
}

async function toggleMic() {
  initAudio();
  if (isMicOn) {
    releaseLiveMicForPlayback();
    return;
  }
  try {
    if (navigator.audioSession) {
      try { navigator.audioSession.type = 'play-and-record'; } catch (_) {}
    }
    micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
    });
    const src = ctx.createMediaStreamSource(micStream);
    analyser = ctx.createAnalyser(); analyser.fftSize = 4096;
    micBuf = new Float32Array(analyser.fftSize);
    src.connect(analyser);
    const recMicGain = ctx.createGain(); recMicGain.gain.value = 0.95;
    src.connect(recMicGain); recMicGain.connect(recDest);
    isMicOn = true;
    if (isSimAalap) toggleSimAalap();
    document.querySelectorAll('.mic-toggle-btn').forEach(b => b.textContent = 'Stop Live Mic');
  } catch (e) {
    enforcePlaybackAudioSession();
    document.getElementById('lblDetCents').textContent = 'Mic blocked — use Demo Aalap';
  }
}

function toggleSimAalap() {
  initAudio();
  isSimAalap = !isSimAalap;
  document.getElementById('btnSimAalap').textContent = isSimAalap ? 'Stop Demo Aalap' : 'Demo Aalap Meend';
  if (isSimAalap) {
    if (!isPlaying) toggleMasterPlay();
    simOsc = ctx.createOscillator();
    const f = ctx.createBiquadFilter(); simGain = ctx.createGain();
    simOsc.type = 'sawtooth';
    f.type = 'lowpass'; f.frequency.value = 680; f.Q.value = 2.2;
    simGain.gain.value = 0.09;
    simOsc.connect(f); f.connect(simGain); simGain.connect(masterBus);
    simOsc.start(); simPhase = 0;
  } else if (simOsc) {
    try { simOsc.stop(); } catch (_) {}
    simOsc = null;
  }
}

function updatePitchFrame() {
  let hz = null;
  const raga = RAGAS[document.getElementById('selRaga').value];
  if (isMicOn && analyser) {
    analyser.getFloatTimeDomainData(micBuf);
    hz = estimatePitchNSDF(prefilterVocalPCM(micBuf, ctx.sampleRate), ctx.sampleRate);
  } else if (isSimAalap && simOsc) {
    simPhase += 0.014;
    const notes = raga.notes;
    const pos = ((Math.sin(simPhase * 0.7) + 1) * 0.5) * (notes.length - 1);
    const i0 = Math.floor(pos), i1 = Math.min(notes.length - 1, i0 + 1);
    const frac = pos - i0, smooth = frac * frac * (3 - 2 * frac);
    const meendCents = swaraCents(notes[i0]) + (swaraCents(notes[i1]) - swaraCents(notes[i0])) * smooth + Math.sin(simPhase * 5.5) * 3.5;
    hz = getSaHz() * Math.pow(2, meendCents / 1200);
    simOsc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.03);
  }

  if (hz) {
    const relCents = 1200 * Math.log2(hz / getSaHz());
    pitchHistory.push(relCents);
    if (pitchHistory.length > 140) pitchHistory.shift();
    let best = null, minDiff = 9999;
    [-1200, 0, 1200].forEach(octC => {
      raga.notes.forEach(k => {
        const diff = relCents - (swaraCents(k) + octC);
        if (Math.abs(diff) < Math.abs(minDiff)) { minDiff = diff; best = { key: k, oct: octC / 1200 }; }
      });
    });
    if (best) {
      const s = SWARAS[best.key];
      const octMark = best.oct < 0 ? ' (Mandra)' : best.oct > 0 ? ' (Taar)' : '';
      const err = Math.round(minDiff);
      const inShruti = Math.abs(err) <= 10;
      document.getElementById('lblDetSwara').textContent = s.name + octMark;
      document.getElementById('lblDetRatio').textContent = `${s.num}/${s.den} • ${hz.toFixed(1)} Hz`;
      const el = document.getElementById('lblDetCents');
      el.textContent = `${err > 0 ? '+' : ''}${err} cents ${inShruti ? '✓ Pure Shruti' : ''}`;
      el.style.color = inShruti ? '#00d084' : '#fcb900';

      // Update Kharaj Mandra readout too
      const kRead = document.getElementById('lblKharajLivePitch');
      if (kRead) {
        if (best.oct <= 0 && inShruti) kharajHoldSec += 1 / 60;
        kRead.textContent = `${s.short}${best.oct < 0 ? '̣' : ''} (${hz.toFixed(1)} Hz • ${err > 0 ? '+' : ''}${err}c) • Mandra Hold: ${kharajHoldSec.toFixed(1)}s`;
      }
    }
  } else if (isMicOn || isSimAalap) {
    pitchHistory.push(null);
    if (pitchHistory.length > 140) pitchHistory.shift();
  }
  if (!document.getElementById('panel-studio').classList.contains('hidden')) drawShrutiCanvas();
  requestAnimationFrame(updatePitchFrame);
}

function drawShrutiCanvas() {
  const cvs = document.getElementById('shrutiCanvas');
  if (!cvs) return;
  const g = cvs.getContext('2d'), W = cvs.width, H = cvs.height;
  g.clearRect(0, 0, W, H);
  const minC = -1260, maxC = 1320;
  const yOf = c => H - 18 - ((c - minC) / (maxC - minC)) * (H - 36);
  const raga = RAGAS[document.getElementById('selRaga').value];
  g.font = '12px ui-monospace, monospace';
  [-1200, 0, 1200].forEach(octC => {
    raga.notes.forEach(k => {
      const c = swaraCents(k) + octC;
      if (c < minC || c > maxC) return;
      const y = yOf(c), isSaPa = k === 'Sa' || k === 'Pa';
      g.strokeStyle = isSaPa ? 'rgba(252,185,0,0.62)' : 'rgba(40,100,125,0.6)';
      g.lineWidth = isSaPa ? 1.6 : 1;
      g.beginPath(); g.moveTo(84, y); g.lineTo(W - 10, y); g.stroke();
      g.fillStyle = isSaPa ? '#faf8f2' : '#9cc2ce';
      const suffix = octC < 0 ? '̣' : octC > 0 ? '̇' : '';
      g.fillText(`${SWARAS[k].short}${suffix} (${SWARAS[k].num}/${SWARAS[k].den})`, 8, y + 4);
    });
  });

  g.strokeStyle = '#cf2e2e';
  g.lineWidth = 2.8;
  g.beginPath();
  let started = false;
  for (let i = 0; i < pitchHistory.length; i++) {
    const val = pitchHistory[i];
    if (val === null || val < minC || val > maxC) { started = false; continue; }
    const x = 88 + (i / (pitchHistory.length - 1)) * (W - 102), y = yOf(val);
    if (!started) { g.moveTo(x, y); started = true; } else g.lineTo(x, y);
  }
  g.stroke();
}

// Breath Pacer & Timers
let breathTimer = null, breathActive = false, breathSec = 0, sessionSec = 0;
setInterval(() => {
  if (isPlaying || breathActive || isGamakPulseOn || activeKharajId) {
    sessionSec++;
    const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    document.getElementById('lblSessionClock').textContent = fmt(sessionSec);
    if (isGamakPulseOn) {
      gamakSeconds++;
      document.getElementById('lblGamakTimer').textContent = fmt(gamakSeconds);
    }
  }
}, 1000);

function toggleBreathPacer() {
  breathActive = !breathActive;
  document.getElementById('btnBreath').textContent = breathActive ? 'Stop Pacer' : 'Start Breath Pacer';
  if (!breathActive) {
    clearInterval(breathTimer);
    document.getElementById('breathBar').style.width = '0%';
    document.getElementById('lblBreathPhase').textContent = 'Pacer paused';
    return;
  }
  breathSec = 0;
  breathTimer = setInterval(() => {
    breathSec = (breathSec + 0.15) % 24;
    const bar = document.getElementById('breathBar'), lbl = document.getElementById('lblBreathPhase');
    if (breathSec < 4) {
      lbl.textContent = `Inhale silently into lower abdomen • ${(4 - breathSec).toFixed(0)}s`;
      bar.style.width = ((breathSec / 4) * 100) + '%';
    } else if (breathSec < 20) {
      lbl.textContent = `Sustain Mandra Kharaj Swara effortlessly • ${(20 - breathSec).toFixed(0)}s`;
      bar.style.width = '100%';
    } else {
      lbl.textContent = `Release & listen deeply to Kharaj Jawari • ${(24 - breathSec).toFixed(0)}s`;
      bar.style.width = (((24 - breathSec) / 4) * 100) + '%';
    }
  }, 150);
}

// Student Practice Session Recorder
function toggleRecording() {
  initAudio();
  if (!isPlaying) toggleMasterPlay();
  if (!isRecording) {
    recChunks = [];
    try {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) recMime = 'audio/webm;codecs=opus';
      else if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/mp4')) recMime = 'audio/mp4';
      else recMime = '';
      mediaRecorder = recMime ? new MediaRecorder(recDest.stream, { mimeType: recMime }) : new MediaRecorder(recDest.stream);
    } catch (e) { return; }
    mediaRecorder.ondataavailable = ev => { if (ev.data.size > 0) recChunks.push(ev.data); };
    mediaRecorder.onstop = () => {
      const ext = recMime.includes('mp4') ? 'm4a' : 'webm';
      const blob = new Blob(recChunks, { type: recMime || 'audio/webm' });
      const url = URL.createObjectURL(blob);
      document.getElementById('recAudio').src = url;
      const dl = document.getElementById('recDownload');
      dl.href = url;
      dl.download = `dmf-dhrupad-riyaaz.${ext}`;
      document.getElementById('recordingBox').classList.remove('hidden');
    };
    isRecording = true;
    syncRecorderTanpuraMirror();
    mediaRecorder.start();
    document.getElementById('recDot').classList.add('active');
    document.getElementById('recLabel').textContent = 'Stop Recording';
  } else {
    mediaRecorder.stop();
    isRecording = false;
    syncRecorderTanpuraMirror();
    document.getElementById('recDot').classList.remove('active');
    document.getElementById('recLabel').textContent = 'Record Riyaaz';
  }
}

function healAudioPipeline(fromUserGesture = false) {
  enforcePlaybackAudioSession();
  if (isPlaying && !userStoppedTanpuraIntentionally) {
    const bgEl = getBgTanpuraAudioEl();
    const enabled = document.getElementById('chkTanpura')?.checked !== false;
    if (enabled && (!bgLoopDataUri || bgEl.error)) {
      bgLoopSignature = '';
      syncBackgroundTanpuraAudio(true);
    } else if (enabled && bgEl.paused) {
      bgEl.play().then(() => {
        if (tanpuraWasInterrupted) {
          tanpuraWasInterrupted = false;
          refreshTanpuraStatusNote();
        }
      }).catch(() => {});
    }
    requestConcertWakeLock(true);
  }
  verifyOrRebuildAudioContext(fromUserGesture);
}

function registerBackgroundAndBluetoothRecovery() {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      // Release live pitch-tracker mic when switching apps (unless recording) so iOS/Bluetooth keeps A2DP background playback alive
      if (isMicOn && !isRecording) {
        releaseLiveMicForPlayback();
      }
      if (isPlaying && !userStoppedTanpuraIntentionally) {
        const bgEl = getBgTanpuraAudioEl();
        if (bgEl && bgEl.paused && document.getElementById('chkTanpura')?.checked !== false) {
          bgEl.play().catch(() => {});
        }
      }
    } else {
      healAudioPipeline(false);
    }
  });

  window.addEventListener('pageshow', () => healAudioPipeline(false));
  window.addEventListener('focus', () => healAudioPipeline(false));

  if (navigator.mediaDevices && typeof navigator.mediaDevices.addEventListener === 'function') {
    navigator.mediaDevices.addEventListener('devicechange', () => {
      setTimeout(() => healAudioPipeline(false), 120);
      setTimeout(() => healAudioPipeline(false), 650);
    });
  }

  // Passive first-touch / keypress recovery if OS or Car Bluetooth disconnect required a user gesture to resume
  const onPassiveGesture = () => {
    const bgEl = getBgTanpuraAudioEl();
    const bgNeedsResume =
      isPlaying &&
      !userStoppedTanpuraIntentionally &&
      document.getElementById('chkTanpura')?.checked !== false &&
      (tanpuraWasInterrupted || !bgEl || bgEl.paused);
    const ctxNeedsResume =
      ctx && (ctx.state === 'suspended' || ctx.state === 'interrupted' || ctx.state === 'closed');
    if (bgNeedsResume || ctxNeedsResume) {
      healAudioPipeline(true);
    }
  };
  ['pointerdown', 'touchstart', 'keydown'].forEach((evName) => {
    window.addEventListener(evName, onPassiveGesture, { passive: true });
  });
}

function renderRagaTable() {
  const r = RAGAS[document.getElementById('selRaga').value];
  const elScale = document.getElementById('lblRagaScale');
  if (elScale) elScale.textContent = `${r.title}: ${r.desc}`;
}

function switchTab(id) {
  ['kharaj', 'gamak', 'chhand', 'bandish', 'studio'].forEach(t => {
    document.getElementById(`panel-${t}`).classList.toggle('hidden', t !== id);
    document.getElementById(`tab-${t}`).className = 'tab-btn' + (t === id ? ' active' : '');
  });
  if (id === 'studio') drawShrutiCanvas();
}

// Boot Studio
window.addEventListener('DOMContentLoaded', () => {
  getBgTanpuraAudioEl();
  registerBackgroundAndBluetoothRecovery();
  onRagaChange();
  onFineChange();
  renderMatraGrid();
  renderKharajLadder();
  updateGamakLabels();
  onGamakBpmInput(document.getElementById('rngGamakBpm')?.value || '6.0');
  renderChhandList();
  renderChhandMatrix();
  renderAllClipShelves();
  initTanpuraSourceOnBoot();
  requestAnimationFrame(updatePitchFrame);
});
