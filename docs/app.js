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
  { id: 'pa-1', label: 'Pạ (Mandra)',      sw: 'Pa', oct: -1, tip: 'Rest effortlessly on Mandra Pancham; listen to overtones locking with your Kharaj string.' }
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
let activeKharajOsc = null, activeKharajGain = null, activeKharajId = null;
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

function initAudio() {
  if (navigator.audioSession && !isMicOn) {
    try { navigator.audioSession.type = 'playback'; } catch (_) {}
  }
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  ctx = new AC();
  if (ctx.state === 'suspended') ctx.resume();

  masterBus = ctx.createGain();
  masterBus.gain.value = 0.92;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10; comp.ratio.value = 4;
  tanpuraGain = ctx.createGain();
  pakhawajGain = ctx.createGain();
  recDest = ctx.createMediaStreamDestination();

  const tumba = ctx.createBiquadFilter();
  tumba.type = 'peaking'; tumba.frequency.value = 210; tumba.Q.value = 1.2; tumba.gain.value = 3.5;

  tanpuraGain.connect(tumba);
  tumba.connect(comp);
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

function updateVolumes() {
  const tv = document.getElementById('rngTanpuraVol').value;
  const pv = document.getElementById('rngPakhawajVol').value;
  document.getElementById('lblTanpuraVol').textContent = tv + '%';
  document.getElementById('lblPakhawajVol').textContent = pv + '%';
  if (tanpuraGain) tanpuraGain.gain.setTargetAtTime((tv / 100) * 0.65, ctx.currentTime, 0.04);
  if (pakhawajGain) pakhawajGain.gain.setTargetAtTime((pv / 100) * 0.85, ctx.currentTime, 0.04);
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

// --- 3. JODI TANPURA & PAKHAWAJ ---
function stringFreq(strIdx, isRight) {
  const s1L = document.getElementById('selStr1').value;
  const s1RMode = document.getElementById('selStr1R').value;
  const oct = (isRight && s1RMode === 'SaOct') ? 1 : 0;
  const mapKey = { Pa: 'Pa', Ma: 'M1', Ni: 'N1', ni: 'n1', Dha: 'D2', Sa: 'Sa' };
  if (strIdx === 0) {
    const chosen = (isRight && s1RMode !== 'same' && s1RMode !== 'SaOct') ? s1RMode : s1L;
    return swaraHz(mapKey[chosen] || 'Pa', -1 + oct);
  }
  if (strIdx === 1) return swaraHz('Sa', 0 + oct);
  if (strIdx === 2) return swaraHz('Sa', 0 + oct) * 1.0005;
  return swaraHz('Sa', -1 + oct);
}

function pluckString(freq, time, panVal, isKharaj) {
  if (!ctx) return;
  const jawariAmt = parseFloat(document.getElementById('rngJawari').value) / 100;
  const dur = isKharaj ? 6.4 : 5.4;
  const panner = ctx.createStereoPanner();
  panner.pan.setValueAtTime(panVal, time);
  panner.connect(tanpuraGain);

  const osc1 = ctx.createOscillator(), g1 = ctx.createGain();
  osc1.setPeriodicWave(bodyWave);
  osc1.frequency.setValueAtTime(freq, time);
  g1.gain.setValueAtTime(0.0001, time);
  g1.gain.linearRampToValueAtTime(isKharaj ? 0.24 : 0.19, time + 0.045);
  g1.gain.exponentialRampToValueAtTime(0.001, time + dur);
  osc1.connect(g1); g1.connect(panner);
  osc1.start(time); osc1.stop(time + dur + 0.05);

  const osc2 = ctx.createOscillator(), jFilter = ctx.createBiquadFilter(), g2 = ctx.createGain();
  osc2.setPeriodicWave(jawariWave);
  osc2.frequency.setValueAtTime(freq * 1.0011, time);
  jFilter.type = 'bandpass';
  jFilter.Q.setValueAtTime(1.4 + jawariAmt * 1.6, time);
  const fBase = Math.min(3200, Math.max(420, freq * (3.5 + jawariAmt * 5)));
  jFilter.frequency.setValueAtTime(fBase * 0.65, time);
  jFilter.frequency.exponentialRampToValueAtTime(fBase * 1.45, time + 0.75);
  jFilter.frequency.exponentialRampToValueAtTime(fBase * 0.7, time + dur * 0.85);
  g2.gain.setValueAtTime(0.0001, time);
  g2.gain.linearRampToValueAtTime(0.03 + jawariAmt * 0.16, time + 0.52);
  g2.gain.exponentialRampToValueAtTime(0.0008, time + dur * 0.95);
  osc2.connect(jFilter); jFilter.connect(g2); g2.connect(panner);
  osc2.start(time); osc2.stop(time + dur + 0.05);
}

function flashStringUI(side, strIdx, delayMs) {
  setTimeout(() => {
    const el = document.getElementById(`str-${side}-${strIdx}`);
    if (!el) return;
    el.classList.add('plucked');
    setTimeout(() => el.classList.remove('plucked'), 380);
  }, Math.max(0, delayMs));
}

function scheduleTanpura() {
  if (!isPlaying || !ctx) return;
  const enabled = document.getElementById('chkTanpura').checked;
  const jodiOn = document.getElementById('chkJodi').checked;
  const bpm = parseFloat(document.getElementById('rngTanpuraTempo').value);
  const beatSec = 60 / bpm;
  const cycleLen = parseInt(document.getElementById('selPluckCycle').value, 10);

  while (nextPluckL < ctx.currentTime + 0.12) {
    if (enabled && idxL < 4) {
      pluckString(stringFreq(idxL, false), nextPluckL, jodiOn ? -0.36 : 0, idxL === 3);
      flashStringUI('L', idxL, (nextPluckL - ctx.currentTime) * 1000);
    }
    idxL = (idxL + 1) % cycleLen;
    nextPluckL += beatSec;
  }
  while (nextPluckR < ctx.currentTime + 0.12) {
    if (enabled && jodiOn && idxR < 4) {
      pluckString(stringFreq(idxR, true), nextPluckR, 0.36, idxR === 3);
      flashStringUI('R', idxR, (nextPluckR - ctx.currentTime) * 1000);
    }
    idxR = (idxR + 1) % cycleLen;
    nextPluckR += beatSec * 1.022;
  }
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

function toggleKharajReferenceTone(step) {
  initAudio();
  if (!isPlaying) toggleMasterPlay();
  if (activeKharajOsc) {
    try { activeKharajOsc.stop(); } catch (_) {}
    activeKharajOsc = null;
  }
  if (activeKharajId === step.id) {
    activeKharajId = null;
    renderKharajLadder();
    return;
  }
  activeKharajId = step.id;
  const freq = swaraHz(step.sw, step.oct);
  const osc = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  osc.setPeriodicWave(bodyWave);
  osc.frequency.value = freq;
  f.type = 'lowpass'; f.frequency.value = freq * 4.5;
  g.gain.value = 0.16;
  osc.connect(f); f.connect(g); g.connect(masterBus);
  osc.start();
  activeKharajOsc = osc;
  activeKharajGain = g;
  renderKharajLadder();
}

function toggleGamakPulse() {
  initAudio();
  if (!isPlaying) toggleMasterPlay();
  isGamakPulseOn = !isGamakPulseOn;
  const btn = document.getElementById('btnGamakStart');
  if (!isGamakPulseOn) {
    clearInterval(gamakTimer);
    gamakTimer = null;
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
    const reg = document.getElementById('selGamakReg').value;
    const paFreq = reg === 'mandra' ? swaraHz('Pa', -1) : swaraHz('Pa', 0);
    const saFreq = reg === 'taar' ? swaraHz('Sa', 1) : swaraHz('Sa', 0);
    const bpm = parseFloat(document.getElementById('rngGamakBpm').value);
    const stepMs = (60 / bpm) * 500; // Pa on half-beat, Sa on beat

    gamakBeatToggle = !gamakBeatToggle;
    const targetHz = gamakBeatToggle ? paFreq : saFreq;
    document.getElementById('gamakNodePa').classList.toggle('pulsing', gamakBeatToggle);
    document.getElementById('gamakNodeSa').classList.toggle('pulsing', !gamakBeatToggle);
    if (!gamakBeatToggle) {
      gamakCycles++;
      document.getElementById('lblGamakCount').textContent = `${gamakCycles} Pa–Sa oscillations`;
    }

    if (document.getElementById('chkGamakSound').checked) {
      const now = ctx.currentTime + 0.005;
      const osc = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      osc.type = 'sawtooth';
      f.type = 'lowpass'; f.frequency.value = 600; f.Q.value = 2.0;
      osc.frequency.setValueAtTime(gamakBeatToggle ? saFreq * 0.96 : paFreq, now);
      osc.frequency.exponentialRampToValueAtTime(targetHz, now + 0.055);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.35, stepMs / 1000 * 0.9));
      osc.connect(f); f.connect(g); g.connect(masterBus);
      osc.start(now); osc.stop(now + 0.36);
    }
    gamakTimer = setTimeout(runTick, stepMs);
  };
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
      guruSaHz: parseFloat(document.getElementById('selGuruSa')?.value || '138.59'),
      lyrics: '',
      sargam: '',
      extractedNotes: [],
      createdAt: Date.now()
    };
    await saveClipToDB(clip);
    // Automatically run offline DSP Swara extraction on uploaded Bandish clips!
    if (category === 'bandish') {
      await autoExtractSwarasForClip(clip.id, false);
    }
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
    guruSaHz: cSharpSa,
    lyrics: 'Bha-jo-o re-e-e\nra-aa-m na-aa-m.',
    sargam: '',
    extractedNotes: [],
    createdAt: Date.now()
  };
  const saSel = document.getElementById('selGuruSa');
  if (saSel) saSel.value = '138.59';
  await saveClipToDB(clip);
  await autoExtractSwarasForClip(clip.id, false);
  await renderAllClipShelves();
}

async function addSampleGuruClip(category) {
  const ragaId = document.getElementById('selRaga').value;
  const raga = RAGAS[ragaId];
  const sa = getSaHz();
  let title = '', seq = [], lyrics = '';

  if (category === 'kharaj') {
    title = 'Sample Guruji Kharaj Descent (Sa → Pạ → Sa)';
    seq = [['Sa',0,2],['N1',-1,2],['D2',-1,2],['Pa',-1,3],['D2',-1,2],['N1',-1,2],['Sa',0,3]];
    lyrics = 'आ — — (Mandra Shadja to Pancham)';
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
    guruSaHz: sa,
    lyrics,
    sargam: '',
    extractedNotes: [],
    createdAt: Date.now()
  };
  await saveClipToDB(clip);
  if (category === 'bandish') {
    await autoExtractSwarasForClip(clip.id, false);
  }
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

  // Live Karaoke highlight on extracted Swara pills!
  const updateKaraoke = () => {
    if (!activeAudioPlayers.has(clipId)) return;
    if (clip.extractedNotes && clip.extractedNotes.length > 0 && !audio.paused) {
      const t = audio.currentTime;
      clip.extractedNotes.forEach((n, idx) => {
        const pill = document.getElementById(`swpill-${clipId}-${idx}`);
        if (!pill) return;
        const on = t >= n.startSec && t <= n.startSec + n.durationSec + 0.05;
        pill.classList.toggle('active-note', on);
      });
    }
    state.anim = requestAnimationFrame(updateKaraoke);
  };
  state.anim = requestAnimationFrame(updateKaraoke);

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

// --- CREATIVE BANDISH AUTO-SWARA DSP EXTRACTOR (MPM + VOCAL PREFILTER + SYLLABIC ONSET SPLIT) ---
const CHROMATIC_12_KEYS = ['Sa', 'r2', 'R2', 'g2', 'G1', 'M1', 'M2', 'Pa', 'd2', 'D2', 'n1', 'N1'];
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
  // 1st-order High-pass at 72 Hz (removes mic handling thumps & plosive air)
  const rcHp = 1 / (2 * Math.PI * 72);
  const alphaHp = rcHp / (rcHp + dt);
  let prevX = pcm[0], prevY = 0;
  for (let i = 0; i < n; i++) {
    const y = alphaHp * (prevY + pcm[i] - prevX);
    prevX = pcm[i];
    prevY = y;
    out[i] = y;
  }
  // 2-pass cascaded low-pass at 560 Hz (-12 dB/oct roll-off: suppresses 500–900 Hz F1/F2 vowel formants
  // while keeping Male C#3 (100–200 Hz) and Female C#4 (220–390 Hz) fundamentals crisp)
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

function medianArr(arr) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : 0.5 * (s[m - 1] + s[m]);
}

function calibrateSaOctaveToVoice(pitchClassSaHz, voicedHzList) {
  if (!voicedHzList.length) return pitchClassSaHz;
  // 20th–80th percentile trimmed median prevents stray harmonic spikes from pulling Sa up an octave
  const sorted = [...voicedHzList].sort((a, b) => a - b);
  const lo = Math.floor(sorted.length * 0.2);
  const hi = Math.max(lo + 1, Math.ceil(sorted.length * 0.8));
  const medHz = medianArr(sorted.slice(lo, hi));
  const idealSa = medHz / 1.12;

  let bestSa = pitchClassSaHz, bestDist = Infinity;
  [0.5, 1, 2, 4].forEach(mult => {
    const cand = pitchClassSaHz * mult;
    if (cand >= 75 && cand <= 440) {
      const d = Math.abs(Math.log2(cand / idealSa));
      if (d < bestDist) { bestDist = d; bestSa = cand; }
    }
  });
  return bestSa;
}

function foldResidualFormantHarmonic(hz, refSaHz) {
  const maxBandishHz = refSaHz * 2.32; // ~Taar Rė/Gȧ (+1455 cents)
  const minBandishHz = refSaHz * 0.58; // ~Mandra Mạ (-940 cents)
  if (hz > maxBandishHz) {
    // 3rd harmonic formant lock first (3*Sa = Pȧ, 3*Re = ḏhȧ, 3*Ga = ni̇, 3*nị = Mȧ)
    if (hz / 3 >= minBandishHz && hz / 3 <= refSaHz * 1.6) return hz / 3;
    if (hz / 4 >= minBandishHz && hz / 4 <= refSaHz * 1.4) return hz / 4;
    if (hz / 2 >= minBandishHz && hz / 2 <= maxBandishHz) return hz / 2;
  }
  return hz;
}

function estimatePitchNSDF(buf, sr, minHz = 75, maxHz = 680, rmsGate = 0.008) {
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

  // McLeod Pitch Method (MPM): record maximum peak in each positive lobe separated by <=0 crossings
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

  // Multi-harmonic subharmonic verification (m = 4, 3, 2): catches 2nd, 3rd, and 4th vowel-formant harmonics!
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

async function decodeClipAudioBuffer(blob) {
  const arrBuf = await blob.arrayBuffer();
  if (ctx) return await ctx.decodeAudioData(arrBuf.slice(0));
  const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (OfflineCtx) {
    const offCtx = new OfflineCtx(1, 1, 44100);
    return await offCtx.decodeAudioData(arrBuf.slice(0));
  }
  initAudio();
  return await ctx.decodeAudioData(arrBuf.slice(0));
}

async function autoExtractSwarasForClip(clipId, rerender = true) {
  const clips = await getAllClipsFromDB();
  const clip = clips.find(c => c.id === clipId);
  if (!clip || !clip.blob) return;

  const audioBuf = await decodeClipAudioBuffer(clip.blob);
  const rawPcm = audioBuf.getChannelData(0);
  const sr = audioBuf.sampleRate;
  const filtered = prefilterVocalPCM(rawPcm, sr);

  const raga = RAGAS[clip.ragaId] || RAGAS[document.getElementById('selRaga').value];
  const guruSaChoice = document.getElementById('selGuruSa')?.value || '138.59';

  const frameSize = Math.min(4096, Math.max(1536, Math.floor(sr * 0.055)));
  const hopSize = Math.max(256, Math.floor(sr * 0.02)); // 20ms hop
  const hopSec = hopSize / sr;

  // 1. Measure raw RMS (for crisp consonant onset dips) and filtered RMS (for pitch gate)
  const rawRms = [];
  const filtRms = [];
  for (let off = 0; off + frameSize <= rawPcm.length; off += hopSize) {
    let sqRaw = 0, sqFilt = 0;
    const win = Math.min(frameSize, Math.floor(sr * 0.025));
    for (let i = 0; i < win; i++) {
      sqRaw += rawPcm[off + i] * rawPcm[off + i];
      sqFilt += filtered[off + i] * filtered[off + i];
    }
    rawRms.push(Math.sqrt(sqRaw / win));
    filtRms.push(Math.sqrt(sqFilt / win));
  }
  const sortedRaw = [...rawRms].sort((a, b) => a - b);
  const p15 = sortedRaw[Math.floor(sortedRaw.length * 0.15)] || 0;
  const p85 = sortedRaw[Math.floor(sortedRaw.length * 0.85)] || 0.05;
  const adaptiveRawGate = Math.max(0.012, Math.min(p85 * 0.24, p15 * 1.9 + 0.004));

  // 2. Multi-harmonic MPM pitch estimation across frames
  const frameHz = [];
  const voicedHz = [];
  let fIdx = 0;
  for (let off = 0; off + frameSize <= filtered.length; off += hopSize) {
    const rRaw = rawRms[fIdx];
    const rFilt = filtRms[fIdx];
    fIdx++;
    if (rRaw < adaptiveRawGate) { frameHz.push(null); continue; }
    const hz = estimatePitchNSDF(filtered.subarray(off, off + frameSize), sr, 75, 680, Math.max(0.003, rFilt * 0.35));
    frameHz.push(hz);
    if (hz !== null) voicedHz.push(hz);
  }

  // 3. Auto-calibrate tonic octave (Male C#3 = 138.6 Hz vs Female C#4 = 277.2 Hz)
  let refSa = guruSaChoice === 'match' ? getSaHz() : (guruSaChoice === 'auto' ? 138.59 : parseFloat(guruSaChoice));
  if (guruSaChoice === 'auto' && voicedHz.length > 4) {
    const tail = voicedHz.slice(-Math.min(20, voicedHz.length));
    refSa = medianArr(tail);
  }
  if (voicedHz.length > 0 && guruSaChoice !== 'match') {
    refSa = calibrateSaOctaveToVoice(refSa, voicedHz);
  }

  // Fold any residual >Taar-Rė 3rd/4th vowel-formant harmonics & apply 5-frame median smoothing
  const cleanCents = frameHz.map(hz => {
    if (hz === null) return null;
    return 1200 * Math.log2(foldResidualFormantHarmonic(hz, refSa) / refSa);
  });
  const smoothCents = cleanCents.map((c, idx) => {
    if (c === null) return null;
    const win = [];
    for (let k = -2; k <= 2; k++) {
      const v = cleanCents[idx + k];
      if (v !== null && v !== undefined && Math.abs(v - c) < 450) win.push(v);
    }
    return win.length ? medianArr(win) : c;
  });

  // 4. Viterbi Dynamic-Programming Swara Sequence Decoder across [-750c (Pạ) .. +1450c (Rė)]
  const candidatePool = Array.from(new Set([...raga.notes, ...CHROMATIC_12_KEYS]));
  const ragaSet = new Set(raga.notes);
  const states = [];
  [-1, 0, 1].forEach(oct => {
    candidatePool.forEach(sw => {
      const c = swaraCents(sw) + oct * 1200;
      if (c >= -750 && c <= 1450) {
        states.push({ sw, oct, cents: c, inRaga: ragaSet.has(sw), key: `${sw}:${oct}` });
      }
    });
  });

  const S = states.length;
  const decodedIdx = new Array(smoothCents.length).fill(null);
  const decodeVoicedPhrase = (startF, endF) => {
    const len = endF - startF + 1;
    if (len <= 0 || S === 0) return;
    const dp = Array.from({ length: len }, () => new Float64Array(S));
    const back = Array.from({ length: len }, () => new Int32Array(S));
    for (let t = 0; t < len; t++) {
      const obsC = smoothCents[startF + t];
      for (let s = 0; s < S; s++) {
        const st = states[s];
        const emitCost = Math.abs(obsC - st.cents) / 28 + (st.inRaga ? 0 : 1.35);
        if (t === 0) {
          dp[0][s] = emitCost;
          back[0][s] = s;
        } else {
          let bestPrev = 0, bestVal = Infinity;
          for (let p = 0; p < S; p++) {
            const jumpCents = Math.abs(st.cents - states[p].cents);
            const transCost = p === s ? 0 : 2.35 + jumpCents / 260;
            const cand = dp[t - 1][p] + transCost;
            if (cand < bestVal) { bestVal = cand; bestPrev = p; }
          }
          dp[t][s] = bestVal + emitCost;
          back[t][s] = bestPrev;
        }
      }
    }
    let bestLast = 0;
    for (let s = 1; s < S; s++) if (dp[len - 1][s] < dp[len - 1][bestLast]) bestLast = s;
    let curS = bestLast;
    for (let t = len - 1; t >= 0; t--) {
      decodedIdx[startF + t] = curS;
      curS = back[t][curS];
    }
  };

  let phraseStart = -1;
  for (let i = 0; i <= smoothCents.length; i++) {
    const voiced = i < smoothCents.length && smoothCents[i] !== null;
    if (voiced && phraseStart < 0) phraseStart = i;
    else if (!voiced && phraseStart >= 0) {
      decodeVoicedPhrase(phraseStart, i - 1);
      phraseStart = -1;
    }
  }

  // 5. Drop <120ms micro-ornament flicks FIRST, bridge identical swaras, then split ONLY sharp consonant dips
  const initialRuns = [];
  let run = null;
  for (let i = 0; i < decodedIdx.length; i++) {
    const sIdx = decodedIdx[i];
    if (sIdx === null) { if (run) { initialRuns.push(run); run = null; } continue; }
    const st = states[sIdx];
    if (run && run.key === st.key) run.endFrame = i;
    else {
      if (run) initialRuns.push(run);
      run = { sw: st.sw, oct: st.oct, key: st.key, startFrame: i, endFrame: i };
    }
  }
  if (run) initialRuns.push(run);

  const minFrames = Math.max(5, Math.round(0.12 / hopSec)); // >=120ms real sung note
  const minSep = Math.max(9, Math.round(0.20 / hopSec));    // >=200ms per re-articulated syllable

  const substantialRuns = initialRuns.filter(r => (r.endFrame - r.startFrame + 1) >= minFrames);
  const bridgedRuns = [];
  for (const r of substantialRuns) {
    const prev = bridgedRuns[bridgedRuns.length - 1];
    if (prev && prev.key === r.key && (r.startFrame - prev.endFrame) <= 7) {
      prev.endFrame = r.endFrame;
    } else {
      bridgedRuns.push({ ...r });
    }
  }

  const splitSegs = [];
  for (const seg of bridgedRuns) {
    if (seg.endFrame - seg.startFrame + 1 < minFrames) continue;
    let subStart = seg.startFrame;
    let f = seg.startFrame + minSep;
    while (f <= seg.endFrame - minSep) {
      const curR = rawRms[f] || 0;
      if (curR <= (rawRms[f - 1] || 0) && curR <= (rawRms[f + 1] || 0)) {
        let lPeak = 0, rPeak = 0;
        for (let L = Math.max(subStart, f - 5); L < f; L++) if ((rawRms[L] || 0) > lPeak) lPeak = rawRms[L];
        for (let R = f + 1; R <= Math.min(seg.endFrame, f + 5); R++) if ((rawRms[R] || 0) > rPeak) rPeak = rawRms[R];
        const refP = Math.min(lPeak, rPeak);
        if (refP > 0 && curR <= refP * 0.58 && (f - subStart) >= minFrames) {
          splitSegs.push({ sw: seg.sw, oct: seg.oct, startFrame: subStart, endFrame: f - 1 });
          subStart = f + 1;
          f = subStart + minSep;
          continue;
        }
      }
      f++;
    }
    if (seg.endFrame - subStart + 1 >= minFrames) {
      splitSegs.push({ sw: seg.sw, oct: seg.oct, startFrame: subStart, endFrame: seg.endFrame });
    }
  }

  // 6. Estimate matra beat unit & format clean oral Sargam ("dha - ni - sa - re - re - re\nga - ma - re re - re - sa")
  const rawDurs = splitSegs.map(s => (s.endFrame - s.startFrame + 1) * hopSec);
  let beatSec = 0.36;
  if (rawDurs.length >= 3) {
    const sd = [...rawDurs].sort((a, b) => a - b);
    const q25 = sd[Math.floor(sd.length * 0.25)];
    const med = medianArr(sd);
    const candB = q25 < med * 0.72 ? q25 : (med >= 0.52 ? med * 0.5 : med);
    beatSec = Math.max(0.22, Math.min(0.65, candB));
  }

  const notes = [];
  const lines = [];
  let curLine = [];

  splitSegs.forEach((s, idx) => {
    const startSec = s.startFrame * hopSec;
    const endSec = (s.endFrame + 1) * hopSec;
    const nextStart = idx + 1 < splitSegs.length ? splitSegs[idx + 1].startFrame * hopSec : endSec;
    const gap = nextStart - endSec;
    const effSpan = (gap > 0 && gap < 0.14) ? (endSec - startSec + gap) : (endSec - startSec);
    const beats = Math.max(1, Math.min(4, Math.round(effSpan / beatSec)));
    const plain = PLAIN_SARGAM_TOKEN[s.sw] || SWARAS[s.sw].sargam.toLowerCase();
    const baseDet = SWARAS[s.sw].sargam;
    const pillTok = s.oct < 0 ? `${plain}̣` : s.oct > 0 ? `${plain}̇` : plain;

    notes.push({ token: pillTok, plain, det: baseDet, beats, startSec, durationSec: endSec - startSec });
    curLine.push(plain);
    for (let b = 1; b < beats; b++) curLine.push('-');
    if (gap >= 0.26 && idx < splitSegs.length - 1) {
      lines.push(curLine.join(' ').replace(/(?:\s+-)+$/, ''));
      curLine = [];
    }
  });
  if (curLine.length) lines.push(curLine.join(' ').replace(/(?:\s+-)+$/, ''));

  clip.guruSaHz = refSa;
  clip.extractedNotes = notes;
  clip.dspVersion = 5;
  clip.sargam = lines.length ? lines.join('\n') : 'sa - re - ga';
  await saveClipToDB(clip);
  if (rerender) await renderAllClipShelves();
}

async function collapseClipRepeatedLines(clipId) {
  const clips = await getAllClipsFromDB();
  const clip = clips.find(c => c.id === clipId);
  if (!clip || !clip.sargam) return;
  const rawLines = clip.sargam.split('\n').map(l => l.trim()).filter(Boolean);
  const seen = new Set();
  const unique = [];
  for (const line of rawLines) {
    const norm = line.replace(/\s+/g, ' ');
    if (!seen.has(norm)) {
      seen.add(norm);
      unique.push(line);
    }
  }
  clip.sargam = unique.join('\n');
  await saveClipToDB(clip);
  await renderAllClipShelves();
}

async function upgradeLegacyBandishClipsV5() {
  try {
    const clips = await getAllClipsFromDB();
    const stale = clips.filter(c => c.category === 'bandish' && c.blob && (!c.dspVersion || c.dspVersion < 5));
    if (!stale.length) return;
    for (const c of stale) {
      await autoExtractSwarasForClip(c.id, false);
    }
    await renderAllClipShelves();
  } catch (e) {
    console.warn('Legacy Bandish clip DSP v5 upgrade skipped:', e);
  }
}

// Optional Gemini Multimodal Audio Lyrics + Swara Assistant (User-supplied key in localStorage)
let pendingAiClipId = null;
function openAiTranscribeModal(clipId) {
  pendingAiClipId = clipId;
  const savedKey = localStorage.getItem('dmf_gemini_api_key') || '';
  document.getElementById('inpGeminiKey').value = savedKey;
  document.getElementById('aiStatusMsg').textContent = '';
  document.getElementById('aiModal').classList.remove('hidden');
}
function closeAiModal() {
  document.getElementById('aiModal').classList.add('hidden');
}

async function runGeminiAudioTranscription() {
  const apiKey = document.getElementById('inpGeminiKey').value.trim();
  const statusEl = document.getElementById('aiStatusMsg');
  if (!apiKey) {
    statusEl.textContent = 'Enter a Gemini API key (or use the instant offline DSP Swara Extractor).';
    return;
  }
  localStorage.setItem('dmf_gemini_api_key', apiKey);
  const clips = await getAllClipsFromDB();
  const clip = clips.find(c => c.id === pendingAiClipId);
  if (!clip) return;

  statusEl.textContent = 'Analyzing Guruji recording for Dhrupad Sahitya & Swaras...';
  try {
    const buf = await clip.blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    const b64 = btoa(binary);
    const ragaName = (RAGAS[clip.ragaId] || RAGAS.bhupali).title;

    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: `This is a Hindustani Dhrupad vocal teaching clip in ${ragaName} (Gundecha Brothers tradition). Transcribe the sung Hindi/Braj/Sanskrit lyrics (Sahitya) in Devanagari + Roman transliteration, and align the Indian Sargam Swaras. Return strict JSON: {"lyrics": "...", "sargam": "..."}` },
            { inlineData: { mimeType: clip.mimeType || 'audio/ogg', data: b64 } }
          ]
        }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    const data = await resp.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error(data?.error?.message || 'No transcription returned');
    const parsed = JSON.parse(text);
    await updateClipField(clip.id, {
      lyrics: parsed.lyrics || clip.lyrics,
      sargam: parsed.sargam || clip.sargam
    }, true);
    closeAiModal();
  } catch (err) {
    statusEl.textContent = 'Error: ' + (err.message || 'Failed to transcribe audio');
  }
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
        const pillsHtml = (clip.extractedNotes && clip.extractedNotes.length)
          ? `<div class="sargam-ribbon">${clip.extractedNotes.map((n, idx) => `<span id="swpill-${clip.id}-${idx}" class="sargam-pill mono">${n.token}</span>`).join('')}</div>`
          : '';
        bandishExtra = `
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <select class="select-input" style="width:auto;padding:4px 8px;font-size:11.5px;" onchange="updateClipField('${clip.id}', {ragaId: this.value}, false).then(() => autoExtractSwarasForClip('${clip.id}', true))">
              ${ragaOpts}
            </select>
            <button class="btn btn-teal btn-sm" onclick="autoExtractSwarasForClip('${clip.id}', true)">✨ Auto-Extract Swaras (DSP v5)</button>
            <button class="btn btn-sm" title="Collapse repeated lines when Guruji sings a line 2-3 times" onclick="collapseClipRepeatedLines('${clip.id}')">✂ Collapse Repeats</button>
            <button class="btn btn-sm" onclick="openAiTranscribeModal('${clip.id}')">✨ AI Lyrics + Swaras</button>
            <span class="mono" style="font-size:11px;color:var(--text-muted);">Calibrated Sa: ${(clip.guruSaHz || 138.6).toFixed(1)} Hz</span>
          </div>
          ${pillsHtml}
          <div class="controls-2col" style="margin-bottom:0;">
            <div>
              <label class="field-label"><span>Bandish Lyrics (Sahitya)</span></label>
              <textarea class="textarea-input" placeholder="Add or auto-generate Braj / Hindi / Sanskrit Bandish lyrics..." onchange="updateClipField('${clip.id}', {lyrics: this.value}, false)">${clip.lyrics || ''}</textarea>
            </div>
            <div>
              <label class="field-label"><span>Swara Lipi (Sargam Notation)</span></label>
              <textarea class="textarea-input mono" placeholder="Click Auto-Extract Swaras or edit Sargam..." onchange="updateClipField('${clip.id}', {sargam: this.value}, false)">${clip.sargam || ''}</textarea>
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
function toggleMasterPlay() {
  initAudio();
  isPlaying = !isPlaying;
  const btn = document.getElementById('btnMasterPlay');
  document.getElementById('masterPlayIcon').textContent = isPlaying ? '■' : '▶';
  document.getElementById('masterPlayLabel').textContent = isPlaying ? 'Stop Drone' : 'Start Jodi Tanpura';
  btn.className = isPlaying ? 'btn btn-crimson' : 'btn btn-gold';
  requestConcertWakeLock(isPlaying);
  if (isPlaying) {
    idxL = 0; idxR = 0;
    nextPluckL = ctx.currentTime + 0.05;
    nextPluckR = ctx.currentTime + 0.28;
    if (!tanpuraTimer) tanpuraTimer = setInterval(scheduleTanpura, 40);
  } else {
    if (isPakhawajOn) togglePakhawaj();
    if (isChhandSyncPlaying) toggleChhandSync();
    if (isGamakPulseOn) toggleGamakPulse();
  }
}

function togglePakhawaj() {
  initAudio();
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
  if (isPakhawajOn) {
    curMatra = 0;
    nextMatraTime = ctx.currentTime + 0.05;
    if (!pakhawajTimer) pakhawajTimer = setInterval(schedulePakhawaj, 35);
  }
}

function syncEngines() { if (isPlaying && ctx) { nextPluckL = ctx.currentTime + 0.05; nextPluckR = ctx.currentTime + 0.25; } }
function onSaChange() { onFineChange(); renderRagaTable(); renderKharajLadder(); updateGamakLabels(); drawShrutiCanvas(); }
function onFineChange() {
  const c = document.getElementById('rngFine').value;
  document.getElementById('lblFine').textContent = `${c > 0 ? '+' : ''}${c} c • ${getSaHz().toFixed(1)} Hz`;
  renderRagaTable(); renderKharajLadder(); updateGamakLabels();
}
function setTemperament(mode) {
  temperament = mode;
  document.getElementById('btnJI').className = 'seg-btn' + (mode === 'JI' ? ' active' : '');
  document.getElementById('btnTET').className = 'seg-btn' + (mode === 'TET' ? ' active' : '');
  renderRagaTable(); renderSwarMandal(); renderKharajLadder(); drawShrutiCanvas();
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
}
function onTaalChange() { curMatra = 0; renderMatraGrid(); }
function onLayaChange() {
  const v = parseInt(document.getElementById('rngLaya').value, 10);
  document.getElementById('lblLaya').textContent = `${v} BPM (${v < 55 ? 'Vilambit' : v < 110 ? 'Madhya' : 'Drut'})`;
}
function updateGamakLabels() {
  const reg = document.getElementById('selGamakReg')?.value || 'mandra';
  const paF = (reg === 'mandra' ? swaraHz('Pa', -1) : swaraHz('Pa', 0)).toFixed(1);
  const saF = (reg === 'taar' ? swaraHz('Sa', 1) : swaraHz('Sa', 0)).toFixed(1);
  const elPa = document.getElementById('lblGamakPaHz');
  const elSa = document.getElementById('lblGamakSaHz');
  if (elPa) elPa.textContent = `${reg === 'mandra' ? 'Mandra Pạ' : 'Madhya Pa'} (${paF} Hz)`;
  if (elSa) elSa.textContent = `${reg === 'taar' ? 'Taar Sȧ' : 'Madhya Sa'} (${saF} Hz)`;
}

// Live Mic & 22-Shruti Graph
let micStream = null, analyser = null, micBuf = null, isMicOn = false;
let isSimAalap = false, simOsc = null, simGain = null, simPhase = 0;
const pitchHistory = new Array(140).fill(null);

async function toggleMic() {
  initAudio();
  if (isMicOn) {
    isMicOn = false;
    if (micStream) micStream.getTracks().forEach(t => t.stop());
    document.querySelectorAll('.mic-toggle-btn').forEach(b => b.textContent = 'Enable Live Mic');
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
    analyser = ctx.createAnalyser(); analyser.fftSize = 2048;
    micBuf = new Float32Array(analyser.fftSize);
    src.connect(analyser);
    const recMicGain = ctx.createGain(); recMicGain.gain.value = 0.95;
    src.connect(recMicGain); recMicGain.connect(recDest);
    isMicOn = true;
    if (isSimAalap) toggleSimAalap();
    document.querySelectorAll('.mic-toggle-btn').forEach(b => b.textContent = 'Stop Live Mic');
  } catch (e) {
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
  const minC = -550, maxC = 1350;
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
  if (isPlaying || breathActive || isGamakPulseOn) {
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
  if (!isPlaying) toggleMasterPlay();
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
    mediaRecorder.start();
    isRecording = true;
    document.getElementById('recDot').classList.add('active');
    document.getElementById('recLabel').textContent = 'Stop Recording';
  } else {
    mediaRecorder.stop();
    isRecording = false;
    document.getElementById('recDot').classList.remove('active');
    document.getElementById('recLabel').textContent = 'Record Riyaaz';
  }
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
  onRagaChange();
  renderMatraGrid();
  renderKharajLadder();
  updateGamakLabels();
  renderChhandList();
  renderChhandMatrix();
  renderAllClipShelves().then(() => upgradeLegacyBandishClipsV5());
  requestAnimationFrame(updatePitchFrame);
});
