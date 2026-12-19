import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  DHRUPAD_RAGAS,
  SA_PRESETS,
  TanpuraFirstString,
  Temperament,
  computeEffectiveSaHz,
  getSwaraFrequency,
} from './src/core/shruti';
import {
  LayakariMultiplier,
  PAKHAWAJ_TAALS,
  PakhawajBol,
  classifyLayaName,
} from './src/core/pakhawaj';
import {
  CHHAND_11_LINES,
  GAMAK_DEFAULT_BPM,
  GAMAK_MAX_BPM,
  GAMAK_MIN_BPM,
  KHARAJ_MANDRA_LADDER,
  clampGamakBpm,
  computeGamakHalfCycleMs,
} from './src/core/practiceCurriculum';
import {
  DEFAULT_ENGINE_STATE,
  DhrupadAudioEngine,
  MIRAJ_VOICING_PRESETS,
  SadhanaEngineState,
} from './src/core/audioEngine';

type ActiveTab = 'studio' | 'kharaj' | 'gamak' | 'chhand' | 'bandish';

interface BandishFragmentItem {
  id: string;
  ragaId: string;
  title: string;
  loopMode: 'once' | 'loop';
  lyrics: string;
  sargam: string;
}

export default function App() {
  const [tab, setTab] = useState<ActiveTab>('studio');
  const [ragaId, setRagaId] = useState<string>('bhupali');
  const [engineState, setEngineState] = useState<SadhanaEngineState>(DEFAULT_ENGINE_STATE);
  const [activeStrL, setActiveStrL] = useState<number | null>(null);
  const [activeStrR, setActiveStrR] = useState<number | null>(null);
  const [activeMatra, setActiveMatra] = useState<number>(0);
  const [activeBol, setActiveBol] = useState<PakhawajBol>('Dha');
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);

  // Chhand & Gamak state
  const [selectedChhandIdx, setSelectedChhandIdx] = useState<number>(0);
  const [autoAdvanceChhand, setAutoAdvanceChhand] = useState<boolean>(true);
  const [gamakStage, setGamakStage] = useState<'pasa' | 'chhand'>('pasa');
  const [gamakSeconds, setGamakSeconds] = useState<number>(0);
  const [gamakBpm, setGamakBpm] = useState<number>(GAMAK_DEFAULT_BPM);
  const [activeKharajId, setActiveKharajId] = useState<string | null>(null);

  // Bandish notes / fragments state
  const [fragments, setFragments] = useState<BandishFragmentItem[]>([
    {
      id: 'frag-1',
      ragaId: 'charukeshi',
      title: 'Bhajo Re Ram Naam (Raga Charukeshi • C#)',
      loopMode: 'loop',
      lyrics: 'Bha-jo-o re-e-e\nra-aa-m na-aa-m.',
      sargam: 'dha - ni - sa - re - re - re\nga - ma - re re - re - sa',
    },
  ]);

  const engineRef = useRef<DhrupadAudioEngine | null>(null);
  const autoAdvanceRef = useRef<boolean>(autoAdvanceChhand);
  autoAdvanceRef.current = autoAdvanceChhand;

  useEffect(() => {
    engineRef.current = new DhrupadAudioEngine({
      onTanpuraPluck: (side, idx) => {
        if (side === 'L') {
          setActiveStrL(idx);
          setTimeout(() => setActiveStrL((prev) => (prev === idx ? null : prev)), 320);
        } else {
          setActiveStrR(idx);
          setTimeout(() => setActiveStrR((prev) => (prev === idx ? null : prev)), 320);
        }
      },
      onPakhawajMatra: (mIdx, bol, taal) => {
        setActiveMatra((prev) => {
          if (taal.matras === 16 && prev === 15 && mIdx === 0 && autoAdvanceRef.current) {
            setSelectedChhandIdx((c) => (c + 1) % CHHAND_11_LINES.length);
          }
          return mIdx;
        });
        setActiveBol(bol);
      },
    });
    const onRecover = () => {
      engineRef.current?.healAudioSession();
    };
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') onRecover();
    });

    const gWin = globalThis as unknown as {
      addEventListener?: (ev: string, fn: () => void, opts?: unknown) => void;
      removeEventListener?: (ev: string, fn: () => void) => void;
      document?: {
        visibilityState?: string;
        addEventListener?: (ev: string, fn: () => void) => void;
        removeEventListener?: (ev: string, fn: () => void) => void;
      };
      navigator?: {
        mediaDevices?: {
          addEventListener?: (ev: string, fn: () => void) => void;
          removeEventListener?: (ev: string, fn: () => void) => void;
        };
      };
    };
    const onVis = () => {
      if (!gWin.document?.visibilityState || gWin.document.visibilityState === 'visible') {
        onRecover();
      }
    };
    gWin.document?.addEventListener?.('visibilitychange', onVis);
    gWin.addEventListener?.('pageshow', onRecover);
    gWin.addEventListener?.('focus', onRecover);
    gWin.addEventListener?.('pointerdown', onRecover, { passive: true });
    gWin.navigator?.mediaDevices?.addEventListener?.('devicechange', onRecover);

    return () => {
      appStateSub.remove();
      gWin.document?.removeEventListener?.('visibilitychange', onVis);
      gWin.removeEventListener?.('pageshow', onRecover);
      gWin.removeEventListener?.('focus', onRecover);
      gWin.removeEventListener?.('pointerdown', onRecover);
      gWin.navigator?.mediaDevices?.removeEventListener?.('devicechange', onRecover);
      engineRef.current?.stopKharajTone();
      engineRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!engineState.isPlaying && !activeKharajId) return;
    const id = setInterval(() => {
      setSessionSeconds((s) => s + 1);
      if (tab === 'gamak' && gamakStage === 'pasa') {
        setGamakSeconds((g) => g + 1);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [engineState.isPlaying, activeKharajId, tab, gamakStage]);

  const activeRaga = useMemo(
    () => DHRUPAD_RAGAS.find((r) => r.id === ragaId) ?? DHRUPAD_RAGAS[0],
    [ragaId]
  );

  const activeTaal = useMemo(
    () => PAKHAWAJ_TAALS.find((t) => t.id === engineState.taalId) ?? PAKHAWAJ_TAALS[0],
    [engineState.taalId]
  );

  const effectiveSaHz = computeEffectiveSaHz(engineState.baseSaHz, engineState.fineCents);
  const currentChhand = CHHAND_11_LINES[selectedChhandIdx];

  const patchEngine = (patch: Partial<SadhanaEngineState>) => {
    if (!engineRef.current) return;
    setEngineState(engineRef.current.updateState(patch));
  };

  const togglePlay = () => {
    if (!engineRef.current) return;
    if (engineState.isPlaying) {
      setEngineState(engineRef.current.stop());
    } else {
      setEngineState(engineRef.current.start());
    }
  };

  const startSynchronized16BeatChhand = (taal16Id: 'aditaal16' | 'teentaal16') => {
    if (!engineRef.current) return;
    if (!engineState.isPlaying) engineRef.current.start();
    setActiveMatra(0);
    patchEngine({ taalId: taal16Id, isPakhawajEnabled: true, isPlaying: true });
  };

  const selectRaga = (id: string) => {
    setRagaId(id);
    const preset = DHRUPAD_RAGAS.find((r) => r.id === id);
    if (preset) patchEngine({ tanpuraString1L: preset.tanpuraString1 });
  };

  const formatClock = (totalSec: number) => {
    const m = Math.floor(totalSec / 60).toString().padStart(2, '0');
    const s = (totalSec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        {/* DMF Branded Header */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <Image source={require('./assets/icon.png')} style={styles.dmfLogo} />
            <View style={{ flex: 1 }}>
              <Text style={styles.orgTag}>DHRUPAD MUSIC FOUNDATION • EST. 2020</Text>
              <Text style={styles.title}>Mukund Dev • Naad Sadhana</Text>
              <Text style={styles.subtitle}>
                Dhrupad Parampara of Padma Shri Gundecha Brothers
              </Text>
            </View>
            <View style={styles.clockBadge}>
              <Text style={styles.clockText}>{formatClock(sessionSeconds)}</Text>
            </View>
          </View>

          <View style={styles.transportRow}>
            <Pressable
              onPress={togglePlay}
              style={[styles.primaryBtn, engineState.isPlaying && styles.stopBtn]}
            >
              <Text style={[styles.primaryBtnText, engineState.isPlaying && styles.stopBtnText]}>
                {engineState.isPlaying ? '■ Stop Drone' : '▶ Start Jodi Tanpura'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                if (!engineState.isPlaying && engineRef.current) engineRef.current.start();
                patchEngine({ isPakhawajEnabled: !engineState.isPakhawajEnabled, isPlaying: true });
              }}
              style={[
                styles.secondaryBtn,
                engineState.isPakhawajEnabled && styles.secondaryBtnActive,
              ]}
            >
              <Text style={styles.secondaryBtnText}>
                {engineState.isPakhawajEnabled ? 'Pakhawaj: ON' : 'Pakhawaj: OFF'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Acoustic Miraj Manual Tanpura Voicing Selector (All 12 Scales) */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionLabel}>Acoustic Miraj Tanpura Character</Text>
            <Text style={styles.monoValue}>{effectiveSaHz.toFixed(1)} Hz</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {MIRAJ_VOICING_PRESETS.map((preset) => {
              const active = engineState.mirajVoicing === preset.id;
              return (
                <Pressable
                  key={preset.id}
                  onPress={() =>
                    patchEngine({
                      mirajVoicing: preset.id,
                      jawariRichness: preset.defaultJawari,
                      tanpuraBpm: preset.defaultBpm,
                      isJodiEnabled: preset.jodiDefault,
                    })
                  }
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {preset.title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Global Sa & Raga Quick Bar */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionLabel}>Adhara Shadja (Sa) &amp; Curriculum Raga</Text>
            <Text style={styles.monoValue}>{effectiveSaHz.toFixed(1)} Hz</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {SA_PRESETS.map((preset) => {
              const selected = Math.abs(engineState.baseSaHz - preset.hz) < 0.05;
              return (
                <Pressable
                  key={preset.note}
                  onPress={() => patchEngine({ baseSaHz: preset.hz })}
                  style={[styles.chip, selected && styles.chipActive]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                    {preset.note}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {DHRUPAD_RAGAS.map((r) => (
              <Pressable
                key={r.id}
                onPress={() => selectRaga(r.id)}
                style={[
                  styles.chip,
                  r.featured && styles.chipFeaturedBorder,
                  ragaId === r.id && styles.chipActive,
                ]}
              >
                <Text style={[styles.chipText, ragaId === r.id && styles.chipTextActive]}>
                  {r.featured ? `★ ${r.name}` : r.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* 5-Pillar Dhrupad Practice Navigation */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
          {(
            [
              ['studio', '1. Drone & Taal'],
              ['kharaj', '2. Kharaj'],
              ['gamak', '3. Gamak (Pa–Sa)'],
              ['chhand', '4. Chhand (11×16)'],
              ['bandish', '5. Bandish'],
            ] as Array<[ActiveTab, string]>
          ).map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              style={[styles.tabPill, tab === key && styles.tabItemActive]}
            >
              <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* TAB 1: STUDIO (TANPURA & PAKHAWAJ) */}
        {tab === 'studio' && (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Jodi Tanpura &amp; Pakhawaj</Text>
              <View style={styles.segmentGroup}>
                {(['JI', 'TET'] as Temperament[]).map((mode) => (
                  <Pressable
                    key={mode}
                    onPress={() => patchEngine({ temperament: mode })}
                    style={[
                      styles.segmentBtn,
                      engineState.temperament === mode && styles.segmentBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        engineState.temperament === mode && styles.segmentTextActive,
                      ]}
                    >
                      {mode === 'JI' ? '22-Shruti' : '12-TET'}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.tanpuraPair}>
              {(['L', 'R'] as const).map((side) => {
                const activeIdx = side === 'L' ? activeStrL : activeStrR;
                const labels = [engineState.tanpuraString1L, 'Sa', 'Sa', 'Sạ'];
                return (
                  <View key={side} style={styles.tanpuraBox}>
                    <Text style={styles.tanpuraSideLabel}>
                      {side === 'L' ? 'Left (Mandra)' : 'Right (Jodi)'}
                    </Text>
                    <View style={styles.stringsRow}>
                      {labels.map((lbl, idx) => (
                        <View
                          key={idx}
                          style={[
                            styles.stringPill,
                            activeIdx === idx && styles.stringPillActive,
                          ]}
                        >
                          <Text style={styles.stringLabel}>{lbl}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>

            <View style={styles.wrapRow}>
              {(['Pa', 'Ma', 'Ni', 'ni', 'Dha', 'Sa'] as TanpuraFirstString[]).map((s1) => (
                <Pressable
                  key={s1}
                  onPress={() => patchEngine({ tanpuraString1L: s1 })}
                  style={[styles.chip, engineState.tanpuraString1L === s1 && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      engineState.tanpuraString1L === s1 && styles.chipTextActive,
                    ]}
                  >
                    Str 1: {s1}
                  </Text>
                </Pressable>
              ))}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {PAKHAWAJ_TAALS.map((t) => (
                <Pressable
                  key={t.id}
                  onPress={() => {
                    setActiveMatra(0);
                    patchEngine({ taalId: t.id });
                  }}
                  style={[styles.chip, engineState.taalId === t.id && styles.chipActive]}
                >
                  <Text style={[styles.chipText, engineState.taalId === t.id && styles.chipTextActive]}>
                    {t.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.stepperRow}>
              <Text style={styles.mutedText}>
                {activeTaal.name} • {engineState.pakhawajBpm} BPM ({classifyLayaName(engineState.pakhawajBpm)}) • Bol: {activeBol}
              </Text>
              <View style={styles.stepperBtns}>
                <Pressable
                  onPress={() =>
                    patchEngine({ pakhawajBpm: Math.max(36, engineState.pakhawajBpm - 6) })
                  }
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>-6</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    patchEngine({ pakhawajBpm: Math.min(200, engineState.pakhawajBpm + 6) })
                  }
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>+6</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}

        {/* TAB 2: KHARAJ MORNING MANDRA SADHANA */}
        {tab === 'kharaj' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Morning Kharaj Sadhana (Mandra Saptak)</Text>
            <Text style={styles.mutedText}>
              Gundecha Brothers morning lower-octave chest resonance discipline + Guruji reference audio slot.
            </Text>
            {KHARAJ_MANDRA_LADDER.map((step) => {
              const hz = getSwaraFrequency(
                step.swaraId,
                effectiveSaHz,
                step.octaveOffset,
                engineState.temperament
              );
              const isToneOn = activeKharajId === step.id;
              return (
                <Pressable
                  key={step.id}
                  onPress={() => {
                    if (!engineRef.current) return;
                    const nextId = engineRef.current.toggleKharajTone(
                      step.id,
                      step.swaraId,
                      step.octaveOffset
                    );
                    setActiveKharajId(nextId);
                  }}
                  style={[
                    styles.kharajRow,
                    isToneOn && {
                      backgroundColor: 'rgba(252, 185, 0, 0.14)',
                      borderRadius: 8,
                      paddingHorizontal: 8,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.shrutiName}>
                      {isToneOn ? '🔊 ' : ''}
                      {step.label} — <Text style={styles.monoValue}>{hz.toFixed(1)} Hz</Text>
                    </Text>
                    <Text style={styles.mutedText}>{step.guidance}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* TAB 3: GAMAK PRACTICE (PA-SA -> CHHAND IN GAMAK) */}
        {tab === 'gamak' && (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Gamak Sadhana (Pa–Sa → Chhand)</Text>
              <Text style={styles.monoValue}>Pa–Sa Time: {formatClock(gamakSeconds)}</Text>
            </View>
            <Text style={styles.mutedText}>
              Stage 1: Sustained diaphragm bounce on Mandra/Madhya Pa–Sa ({getSwaraFrequency('Pa', effectiveSaHz, -1, engineState.temperament).toFixed(1)} Hz ↔ {effectiveSaHz.toFixed(1)} Hz). Stage 2: Apply the same Gamak weight to the 11 Narayan/Hari Chhands.
            </Text>

            <View style={styles.rowBetween}>
              <Text style={styles.sectionLabel}>
                Oscillation Speed ({GAMAK_MIN_BPM}–{GAMAK_MAX_BPM} BPM)
              </Text>
              <Text style={styles.monoValue}>
                {gamakBpm.toFixed(1)} BPM ({(computeGamakHalfCycleMs(gamakBpm) / 1000).toFixed(1)}s / note)
              </Text>
            </View>
            <View style={styles.wrapRow}>
              {[0.2, 1, 4, 10, 20, 40].map((preset) => (
                <Pressable
                  key={preset}
                  onPress={() => setGamakBpm(preset)}
                  style={[styles.chip, Math.abs(gamakBpm - preset) < 0.05 && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      Math.abs(gamakBpm - preset) < 0.05 && styles.chipTextActive,
                    ]}
                  >
                    {preset} BPM
                  </Text>
                </Pressable>
              ))}
              <Pressable
                onPress={() => setGamakBpm((b) => clampGamakBpm(b - (b <= 2 ? 0.2 : 1)))}
                style={styles.chip}
              >
                <Text style={styles.chipText}>−</Text>
              </Pressable>
              <Pressable
                onPress={() => setGamakBpm((b) => clampGamakBpm(b + (b < 2 ? 0.2 : 1)))}
                style={styles.chip}
              >
                <Text style={styles.chipText}>+</Text>
              </Pressable>
            </View>

            <View style={styles.transportRow}>
              <Pressable
                onPress={() => setGamakStage('pasa')}
                style={[styles.secondaryBtn, gamakStage === 'pasa' && styles.secondaryBtnActive, { flex: 1 }]}
              >
                <Text style={styles.secondaryBtnText}>Stage 1: Long Pa–Sa</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setGamakStage('chhand');
                  setTab('chhand');
                }}
                style={[styles.primaryBtn, { flex: 1 }]}
              >
                <Text style={styles.primaryBtnText}>Transition to Chhand →</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* TAB 4: 11 CHHANDS (16-BEAT VISUAL TAAL SYNCHRONIZER) */}
        {tab === 'chhand' && (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>
                Chhand #{currentChhand.number} / 11 ({currentChhand.groupingFormula})
              </Text>
              <Pressable
                onPress={() => setAutoAdvanceChhand((v) => !v)}
                style={[styles.segmentBtn, autoAdvanceChhand && styles.segmentBtnActive]}
              >
                <Text style={[styles.segmentText, autoAdvanceChhand && styles.segmentTextActive]}>
                  {autoAdvanceChhand ? 'Auto 1→11' : 'Loop Line'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.chhandHeroText}>{currentChhand.text}</Text>

            <View style={styles.wrapRow}>
              <Pressable
                onPress={() => startSynchronized16BeatChhand('aditaal16')}
                style={[
                  styles.chip,
                  engineState.isPakhawajEnabled && engineState.taalId === 'aditaal16' && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    engineState.isPakhawajEnabled && engineState.taalId === 'aditaal16' && styles.chipTextActive,
                  ]}
                >
                  ▶ Sync Pakhawaj Adi Taal (16)
                </Text>
              </Pressable>
              <Pressable
                onPress={() => startSynchronized16BeatChhand('teentaal16')}
                style={[
                  styles.chip,
                  engineState.isPakhawajEnabled && engineState.taalId === 'teentaal16' && styles.chipActive,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    engineState.isPakhawajEnabled && engineState.taalId === 'teentaal16' && styles.chipTextActive,
                  ]}
                >
                  ▶ Sync Teentaal (16)
                </Text>
              </Pressable>
            </View>

            {/* 16-Beat Synchronized Syllable + Taal Vibhag Matrix */}
            <View style={styles.matraGrid}>
              {currentChhand.syllables16.map((item, mIdx) => {
                const isCurrent =
                  engineState.isPakhawajEnabled &&
                  activeTaal.matras === 16 &&
                  activeMatra === mIdx;
                const vibhagSign = mIdx === 0 ? 'X' : mIdx === 4 ? '2' : mIdx === 8 ? '0' : mIdx === 12 ? '3' : '';
                return (
                  <View
                    key={mIdx}
                    style={[
                      styles.matraCell,
                      item.isWordHead && styles.matraCellSamBorder,
                      isCurrent && styles.matraCellActive,
                    ]}
                  >
                    <Text style={styles.matraIndex}>
                      {mIdx + 1} {vibhagSign ? `[${vibhagSign}]` : ''}
                    </Text>
                    <Text style={[styles.matraBol, isCurrent && styles.matraBolActive]}>
                      {item.syllable}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* All 11 Chhand Lines Selector */}
            <View style={{ marginTop: 10, gap: 6 }}>
              {CHHAND_11_LINES.map((line, idx) => (
                <Pressable
                  key={line.number}
                  onPress={() => setSelectedChhandIdx(idx)}
                  style={[
                    styles.chhandListRow,
                    selectedChhandIdx === idx && styles.chhandListRowActive,
                  ]}
                >
                  <Text style={styles.monoValue}>{line.number}.</Text>
                  <Text style={styles.shrutiName}>{line.text}</Text>
                  <Text style={styles.mutedText}>{line.groupingFormula}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* TAB 5: BANDISH FRAGMENTS (WHATSAPP CLIPS, LOOP & SWARA LIPI) */}
        {tab === 'bandish' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {activeRaga.name} — Bandish Fragments &amp; Swara Lipi
            </Text>
            <Text style={styles.mutedText}>
              Import Guruji&apos;s WhatsApp voice fragments to play once or in continuous loop, and keep Sahitya lyrics &amp; Sargam notation alongside each clip.
            </Text>

            {fragments.map((frag) => (
              <View key={frag.id} style={styles.bandishBox}>
                <View style={styles.rowBetween}>
                  <Text style={styles.sectionLabel}>{frag.title}</Text>
                  <Pressable
                    onPress={() =>
                      setFragments((prev) =>
                        prev.map((f) =>
                          f.id === frag.id
                            ? { ...f, loopMode: f.loopMode === 'loop' ? 'once' : 'loop' }
                            : f
                        )
                      )
                    }
                    style={[styles.segmentBtn, frag.loopMode === 'loop' && styles.segmentBtnActive]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        frag.loopMode === 'loop' && styles.segmentTextActive,
                      ]}
                    >
                      {frag.loopMode === 'loop' ? '∞ Loop' : '1x Once'}
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.mutedText}>Sahitya (Lyrics):</Text>
                <TextInput
                  value={frag.lyrics}
                  onChangeText={(txt) =>
                    setFragments((prev) =>
                      prev.map((f) => (f.id === frag.id ? { ...f, lyrics: txt } : f))
                    )
                  }
                  style={styles.textInput}
                />

                <Text style={styles.mutedText}>Swara Lipi (Sargam Notation):</Text>
                <TextInput
                  value={frag.sargam}
                  onChangeText={(txt) =>
                    setFragments((prev) =>
                      prev.map((f) => (f.id === frag.id ? { ...f, sargam: txt } : f))
                    )
                  }
                  style={styles.textInput}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#071D26',
    paddingTop: RNStatusBar.currentHeight ?? 0,
  },
  container: {
    padding: 16,
    gap: 14,
  },
  headerCard: {
    backgroundColor: '#0D2B38',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1B495C',
    gap: 12,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  dmfLogo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#FCB900',
  },
  orgTag: {
    color: '#FCB900',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  title: {
    color: '#FAF8F2',
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    color: '#A5C7D3',
    fontSize: 12,
    marginTop: 1,
  },
  clockBadge: {
    backgroundColor: '#071D26',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1B495C',
  },
  clockText: {
    color: '#FCB900',
    fontSize: 13,
    fontWeight: '700',
  },
  transportRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: '#FCB900',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopBtn: {
    backgroundColor: '#CF2E2E',
  },
  primaryBtnText: {
    color: '#071D26',
    fontWeight: '700',
    fontSize: 13.5,
  },
  stopBtnText: {
    color: '#FAF8F2',
  },
  secondaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1B495C',
    backgroundColor: '#071D26',
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryBtnActive: {
    borderColor: '#FCB900',
    backgroundColor: '#123A4A',
  },
  secondaryBtnText: {
    color: '#FAF8F2',
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#0D2B38',
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    borderColor: '#1B495C',
    gap: 8,
  },
  cardTitle: {
    color: '#FAF8F2',
    fontSize: 16,
    fontWeight: '700',
  },
  sectionLabel: {
    color: '#DCEBF0',
    fontSize: 13,
    fontWeight: '600',
  },
  mutedText: {
    color: '#9CC2CE',
    fontSize: 12,
  },
  monoValue: {
    color: '#FCB900',
    fontSize: 13,
    fontWeight: '700',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  chipRow: {
    marginTop: 6,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#071D26',
    borderWidth: 1,
    borderColor: '#1B495C',
    marginRight: 8,
  },
  chipFeaturedBorder: {
    borderColor: '#CF2E2E',
  },
  chipActive: {
    backgroundColor: '#FCB900',
    borderColor: '#FCB900',
  },
  chipText: {
    color: '#DCEBF0',
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#071D26',
  },
  segmentGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  segmentBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#1B495C',
  },
  segmentBtnActive: {
    backgroundColor: '#FCB900',
    borderColor: '#FCB900',
  },
  segmentText: {
    color: '#A5C7D3',
    fontSize: 12,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: '#071D26',
  },
  tabScroll: {
    flexDirection: 'row',
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#0D2B38',
    borderWidth: 1,
    borderColor: '#1B495C',
    marginRight: 8,
  },
  tabItemActive: {
    backgroundColor: '#FCB900',
    borderColor: '#FCB900',
  },
  tabText: {
    color: '#A5C7D3',
    fontSize: 12.5,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#071D26',
  },
  tanpuraPair: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  tanpuraBox: {
    flex: 1,
    backgroundColor: '#071D26',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#1B495C',
  },
  tanpuraSideLabel: {
    color: '#9CC2CE',
    fontSize: 11,
    marginBottom: 8,
  },
  stringsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  stringPill: {
    flex: 1,
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1B495C',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B2430',
  },
  stringPillActive: {
    borderColor: '#FCB900',
    backgroundColor: '#1A4454',
  },
  stringLabel: {
    color: '#FAF8F2',
    fontSize: 12,
    fontWeight: '700',
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  stepperBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  stepBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7,
    backgroundColor: '#071D26',
    borderWidth: 1,
    borderColor: '#1B495C',
  },
  stepBtnText: {
    color: '#FAF8F2',
    fontSize: 12,
    fontWeight: '700',
  },
  kharajRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#133746',
  },
  chhandHeroText: {
    color: '#FCB900',
    fontSize: 16,
    fontWeight: '700',
    backgroundColor: '#071D26',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1B495C',
  },
  matraGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  matraCell: {
    width: '23%',
    backgroundColor: '#071D26',
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: '#1B495C',
    alignItems: 'center',
  },
  matraCellSamBorder: {
    borderColor: '#CF2E2E',
  },
  matraCellActive: {
    backgroundColor: '#FCB900',
    borderColor: '#FCB900',
  },
  matraIndex: {
    color: '#9CC2CE',
    fontSize: 10,
  },
  matraBol: {
    color: '#FAF8F2',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
  matraBolActive: {
    color: '#071D26',
  },
  chhandListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 9,
    borderRadius: 8,
    backgroundColor: '#071D26',
    borderWidth: 1,
    borderColor: '#133746',
  },
  chhandListRowActive: {
    borderColor: '#FCB900',
    backgroundColor: '#123A4A',
  },
  shrutiName: {
    color: '#FAF8F2',
    fontSize: 12.5,
    flex: 1,
  },
  bandishBox: {
    backgroundColor: '#071D26',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1B495C',
    gap: 6,
    marginTop: 6,
  },
  textInput: {
    backgroundColor: '#0D2B38',
    color: '#FAF8F2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1B495C',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
});
