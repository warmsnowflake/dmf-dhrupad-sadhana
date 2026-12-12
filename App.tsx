import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  DHRUPAD_RAGAS,
  SA_PRESETS,
  SHRUTI_MAP,
  TanpuraFirstString,
  Temperament,
  computeEffectiveSaHz,
  getSwaraCents,
  getSwaraFrequency,
} from './src/core/shruti';
import {
  LayakariMultiplier,
  PAKHAWAJ_TAALS,
  PakhawajBol,
  classifyLayaName,
} from './src/core/pakhawaj';
import {
  DEFAULT_ENGINE_STATE,
  DhrupadAudioEngine,
  SadhanaEngineState,
} from './src/core/audioEngine';

type ActiveTab = 'drone' | 'pakhawaj' | 'riyaaz';

export default function App() {
  const [tab, setTab] = useState<ActiveTab>('drone');
  const [ragaId, setRagaId] = useState<string>('bhupali');
  const [engineState, setEngineState] = useState<SadhanaEngineState>(DEFAULT_ENGINE_STATE);
  const [activeStrL, setActiveStrL] = useState<number | null>(null);
  const [activeStrR, setActiveStrR] = useState<number | null>(null);
  const [activeMatra, setActiveMatra] = useState<number>(0);
  const [activeBol, setActiveBol] = useState<PakhawajBol>('Dha');
  const [sessionSeconds, setSessionSeconds] = useState<number>(0);

  const engineRef = useRef<DhrupadAudioEngine | null>(null);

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
      onPakhawajMatra: (mIdx, bol) => {
        setActiveMatra(mIdx);
        setActiveBol(bol);
      },
    });
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    if (!engineState.isPlaying) return;
    const id = setInterval(() => setSessionSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [engineState.isPlaying]);

  const activeRaga = useMemo(
    () => DHRUPAD_RAGAS.find((r) => r.id === ragaId) ?? DHRUPAD_RAGAS[0],
    [ragaId]
  );

  const activeTaal = useMemo(
    () => PAKHAWAJ_TAALS.find((t) => t.id === engineState.taalId) ?? PAKHAWAJ_TAALS[0],
    [engineState.taalId]
  );

  const effectiveSaHz = computeEffectiveSaHz(engineState.baseSaHz, engineState.fineCents);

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

  const selectRaga = (id: string) => {
    setRagaId(id);
    const preset = DHRUPAD_RAGAS.find((r) => r.id === id);
    if (preset) {
      patchEngine({ tanpuraString1L: preset.tanpuraString1 });
    }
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
        {/* DMF Branded Header (Mukund Dev | Dhrupad Music Foundation • Est. 2020) */}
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
                if (!engineState.isPlaying && engineRef.current) {
                  engineRef.current.start();
                }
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

        {/* Adhara Shadja (Sa) & Curriculum Raga Quick Bar */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionLabel}>Adhara Shadja (Sa)</Text>
            <Text style={styles.monoValue}>{effectiveSaHz.toFixed(2)} Hz</Text>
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
                    {preset.note} ({preset.register[0]})
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={[styles.rowBetween, { marginTop: 10 }]}>
            <Text style={styles.mutedText}>Gundecha Brothers 22-Shruti Standard</Text>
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
                    {mode === 'JI' ? '22-Shruti Pure' : '12-TET'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabBar}>
          {(
            [
              ['drone', 'Jodi Tanpura'],
              ['pakhawaj', 'Pakhawaj Taal'],
              ['riyaaz', 'Ragas & Shruti'],
            ] as Array<[ActiveTab, string]>
          ).map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              style={[styles.tabItem, tab === key && styles.tabItemActive]}
            >
              <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {/* TAB 1: JODI TANPURA */}
        {tab === 'drone' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Dual Stereo Jawari Tanpura</Text>
            <Text style={styles.mutedText}>
              5-beat Dhrupad cycle ({engineState.tanpuraString1L} · Sa · Sa · Kharaj Sạ) • Active:{' '}
              {activeRaga.name}
            </Text>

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

            <Text style={[styles.sectionLabel, { marginTop: 12 }]}>First String Tuning</Text>
            <View style={styles.wrapRow}>
              {(['Pa', 'Ma', 'Ni', 'ni', 'Dha', 'Sa'] as TanpuraFirstString[]).map((s1) => (
                <Pressable
                  key={s1}
                  onPress={() => patchEngine({ tanpuraString1L: s1 })}
                  style={[
                    styles.chip,
                    engineState.tanpuraString1L === s1 && styles.chipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      engineState.tanpuraString1L === s1 && styles.chipTextActive,
                    ]}
                  >
                    {s1}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={[styles.stepperRow, { marginTop: 12 }]}>
              <Text style={styles.mutedText}>Pluck Speed: {engineState.tanpuraBpm} BPM</Text>
              <View style={styles.stepperBtns}>
                <Pressable
                  onPress={() => patchEngine({ tanpuraBpm: Math.max(36, engineState.tanpuraBpm - 4) })}
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>-</Text>
                </Pressable>
                <Pressable
                  onPress={() => patchEngine({ tanpuraBpm: Math.min(92, engineState.tanpuraBpm + 4) })}
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}

        {/* TAB 2: PAKHAWAJ TAAL */}
        {tab === 'pakhawaj' && (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>{activeTaal.name}</Text>
              <Text style={styles.monoValue}>
                {engineState.pakhawajBpm} BPM • {classifyLayaName(engineState.pakhawajBpm)}
              </Text>
            </View>
            <Text style={styles.mutedText}>{activeTaal.description}</Text>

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
                    {t.name} ({t.matras})
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.matraGrid}>
              {activeTaal.bols.map((bol, idx) => {
                const isCurrent = engineState.isPakhawajEnabled && activeMatra === idx;
                const sign = activeTaal.signs[idx];
                const isSam = idx === 0;
                return (
                  <Pressable
                    key={idx}
                    onPress={() => engineRef.current?.auditionPakhawajBol(bol)}
                    style={[
                      styles.matraCell,
                      isSam && styles.matraCellSamBorder,
                      isCurrent && styles.matraCellActive,
                    ]}
                  >
                    <Text style={styles.matraIndex}>
                      {idx + 1} {sign ? `(${sign})` : ''}
                    </Text>
                    <Text style={[styles.matraBol, isCurrent && styles.matraBolActive]}>{bol}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.stepperRow}>
              <Text style={styles.mutedText}>
                Active Bol: {activeBol} • Layakari {engineState.layakari}x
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
                {([1, 2, 3, 4] as LayakariMultiplier[]).map((mult) => (
                  <Pressable
                    key={mult}
                    onPress={() => patchEngine({ layakari: mult })}
                    style={[
                      styles.stepBtn,
                      engineState.layakari === mult && styles.chipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepBtnText,
                        engineState.layakari === mult && styles.chipTextActive,
                      ]}
                    >
                      {mult}x
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* TAB 3: GUNDECHA BROTHERS RAGA & SHRUTI CURRICULUM */}
        {tab === 'riyaaz' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Gundecha Brothers Dhrupad Curriculum Ragas</Text>
            <Text style={styles.mutedText}>
              Primary Student Ragas: Bhupali • Charukeshi • Adana • Hamsadhwani
            </Text>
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

            <Text style={[styles.mutedText, { marginTop: 8 }]}>{activeRaga.pedagogyNote}</Text>

            <View style={styles.shrutiList}>
              {activeRaga.swaras.map((swId) => {
                const def = SHRUTI_MAP[swId];
                const cents = getSwaraCents(swId, engineState.temperament);
                const hz = getSwaraFrequency(swId, effectiveSaHz, 0, engineState.temperament);
                return (
                  <View key={swId} style={styles.shrutiRow}>
                    <Text style={styles.shrutiName}>{def.name}</Text>
                    <Text style={styles.shrutiRatio}>
                      {def.num}/{def.den} ({cents.toFixed(1)}c)
                    </Text>
                    <Text style={styles.shrutiHz}>{hz.toFixed(2)} Hz</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Color System extracted from Mukund Dev's website (mukunddev.music.blog)
 * and the Dhrupad Music Foundation (DMF, Bhubaneswar) emblem:
 * - Deep Peacock Teal (#071D26 / #004A59 / #0D2B38)
 * - Surya Triangle Gold (#FCB900)
 * - Sacred Sa Vermilion Crimson (#CF2E2E)
 * - Warm Ivory (#FAF8F2)
 */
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
  },
  stopBtn: {
    backgroundColor: '#CF2E2E',
  },
  primaryBtnText: {
    color: '#071D26',
    fontWeight: '700',
    fontSize: 14,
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
  tabBar: {
    flexDirection: 'row',
    gap: 8,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#0D2B38',
    borderWidth: 1,
    borderColor: '#1B495C',
    alignItems: 'center',
  },
  tabItemActive: {
    backgroundColor: '#FCB900',
    borderColor: '#FCB900',
  },
  tabText: {
    color: '#A5C7D3',
    fontSize: 12,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#071D26',
  },
  tanpuraPair: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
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
    height: 54,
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
    paddingVertical: 8,
    paddingHorizontal: 6,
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
  shrutiList: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#1B495C',
  },
  shrutiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#133746',
  },
  shrutiName: {
    color: '#FAF8F2',
    fontSize: 12,
    flex: 1.3,
  },
  shrutiRatio: {
    color: '#9CC2CE',
    fontSize: 12,
    flex: 1,
  },
  shrutiHz: {
    color: '#FCB900',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
    flex: 0.8,
  },
});
