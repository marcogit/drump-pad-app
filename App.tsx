import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { CustomPadModal } from './src/components/CustomPadModal';
import { LessonsModal } from './src/components/LessonsModal';
import { LoopBar, LoopSlot } from './src/components/LoopBar';
import { SoundKitModal } from './src/components/SoundKitModal';
import { SoundWaveLine } from './src/components/SoundWaveLine';
import {
  WebAudioPadBoard,
  WebAudioPadBoardHandle,
} from './src/components/WebAudioPadBoard';
import { SOUND_KITS, SoundKit } from './src/data/pads';

const NEON_GREEN = '#15ff00';
const MAX_RECORDING_MS = 10000;
// Row 0: Violeta (mucho), Row 1: Azul (aún más), Row 2: Verde (algo más), Row 3: Naranja (poco)
const ROW_WAVE_INTENSITY = [1.0, 0.68, 0.42, 0.2];

interface RecordedHit {
  padId: string;
  offsetMs: number;
  row: number;
}

interface RecordedLoop {
  hits: RecordedHit[];
  durationMs: number;
}

export default function App() {
  const { width, height } = useWindowDimensions();
  const [showSoundNames, setShowSoundNames] = useState(true);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [lessonsVisible, setLessonsVisible] = useState(false);
  const [kitModalVisible, setKitModalVisible] = useState(false);
  const [selectedKit, setSelectedKit] = useState<SoundKit>(SOUND_KITS[0]);
  const [customAssignments, setCustomAssignments] = useState<Record<string, { name: string }>>({});
  const [editCustomMode, setEditCustomMode] = useState(false);
  const [editingPad, setEditingPad] = useState<{
    id: string;
    keyLabel: string;
    assignedName?: string;
  } | null>(null);
  const [hitTick, setHitTick] = useState(0);
  const [waveIntensity, setWaveIntensity] = useState(0.5);
  const [flashColor, setFlashColor] = useState<string>(NEON_GREEN);
  const bgFlashOpacity = useRef(new Animated.Value(0)).current;

  const padBoardRef = useRef<WebAudioPadBoardHandle>(null);
  const [slots, setSlots] = useState<LoopSlot[]>([
    { id: 0, status: 'empty', hitCount: 0 },
    { id: 1, status: 'empty', hitCount: 0 },
    { id: 2, status: 'empty', hitCount: 0 },
    { id: 3, status: 'empty', hitCount: 0 },
  ]);

  const recordingRef = useRef<{ slotId: number; startTime: number; hits: RecordedHit[] } | null>(null);
  const recordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordedLoopsRef = useRef<Record<number, RecordedLoop>>({});
  const loopTimersRef = useRef<
    Record<number, { interval: ReturnType<typeof setInterval>; timeouts: ReturnType<typeof setTimeout>[] }>
  >({});

  const stopLoopPlayback = useCallback((slotId: number) => {
    const entry = loopTimersRef.current[slotId];
    if (entry) {
      clearInterval(entry.interval);
      for (const t of entry.timeouts) clearTimeout(t);
      delete loopTimersRef.current[slotId];
    }
  }, []);

  const startLoopPlayback = useCallback(
    (slotId: number) => {
      stopLoopPlayback(slotId);
      const loop = recordedLoopsRef.current[slotId];
      if (!loop || loop.hits.length === 0) return;

      const timeouts: ReturnType<typeof setTimeout>[] = [];
      const scheduleCycle = () => {
        for (const hit of loop.hits) {
          const t = setTimeout(() => {
            padBoardRef.current?.triggerPad(hit.padId);
            setWaveIntensity(ROW_WAVE_INTENSITY[hit.row] ?? 0.5);
            setHitTick((prev) => prev + 1);
          }, hit.offsetMs);
          timeouts.push(t);
        }
      };

      scheduleCycle();
      const interval = setInterval(scheduleCycle, loop.durationMs);
      loopTimersRef.current[slotId] = { interval, timeouts };
    },
    [stopLoopPlayback]
  );

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    }).catch(() => {});

    let cleanupWebContextMenu: (() => void) | undefined;
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const preventContextMenu = (e: MouseEvent) => e.preventDefault();
      document.addEventListener('contextmenu', preventContextMenu);
      document.body.style.userSelect = 'none';
      document.body.style.webkitUserSelect = 'none';
      (document.body.style as unknown as { webkitTouchCallout?: string }).webkitTouchCallout = 'none';
      cleanupWebContextMenu = () => {
        document.removeEventListener('contextmenu', preventContextMenu);
      };
    }

    return () => {
      cleanupWebContextMenu?.();
      if (recordTimerRef.current) clearTimeout(recordTimerRef.current);
      for (const id of Object.keys(loopTimersRef.current)) {
        stopLoopPlayback(Number(id));
      }
    };
  }, [stopLoopPlayback]);

  const finishRecording = useCallback(
    (slotId: number) => {
      if (recordTimerRef.current) {
        clearTimeout(recordTimerRef.current);
        recordTimerRef.current = null;
      }
      const rec = recordingRef.current;
      recordingRef.current = null;
      if (!rec || rec.slotId !== slotId) return;

      if (rec.hits.length === 0) {
        setSlots((prev) =>
          prev.map((s) =>
            s.id === slotId ? { ...s, status: 'empty', hitCount: 0 } : s
          )
        );
        return;
      }

      const durationMs = Math.min(
        MAX_RECORDING_MS,
        Math.max(250, Date.now() - rec.startTime)
      );
      recordedLoopsRef.current[slotId] = { hits: rec.hits, durationMs };
      setSlots((prev) =>
        prev.map((s) =>
          s.id === slotId
            ? { ...s, status: 'playing', hitCount: rec.hits.length }
            : s
        )
      );
      startLoopPlayback(slotId);
    },
    [startLoopPlayback]
  );

  const beginRecording = useCallback(
    (slotId: number) => {
      recordingRef.current = {
        slotId,
        startTime: Date.now(),
        hits: [],
      };
      setSlots((prev) =>
        prev.map((s) =>
          s.id === slotId ? { ...s, status: 'recording' } : s
        )
      );

      recordTimerRef.current = setTimeout(() => {
        finishRecording(slotId);
      }, MAX_RECORDING_MS);
    },
    [finishRecording]
  );

  const handlePressSlot = useCallback(
    (slotId: number) => {
      const current = slots[slotId];
      if (!current) return;

      if (current.status === 'recording') {
        finishRecording(slotId);
        return;
      }

      if (current.status === 'empty') {
        if (recordingRef.current) return;
        beginRecording(slotId);
      } else if (current.status === 'playing') {
        stopLoopPlayback(slotId);
        setSlots((prev) =>
          prev.map((s) => (s.id === slotId ? { ...s, status: 'muted' } : s))
        );
      } else if (current.status === 'muted') {
        startLoopPlayback(slotId);
        setSlots((prev) =>
          prev.map((s) => (s.id === slotId ? { ...s, status: 'playing' } : s))
        );
      }
    },
    [slots, beginRecording, finishRecording, startLoopPlayback, stopLoopPlayback]
  );

  const handleLongPressSlot = useCallback(
    (slotId: number) => {
      const current = slots[slotId];
      if (!current || current.status === 'empty' || current.status === 'recording') {
        return;
      }
      stopLoopPlayback(slotId);
      delete recordedLoopsRef.current[slotId];
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      setSlots((prev) =>
        prev.map((s) =>
          s.id === slotId ? { ...s, status: 'empty', hitCount: 0 } : s
        )
      );
    },
    [slots, stopLoopPlayback]
  );

  const handlePadHit = useCallback(
    (padId: string, _keyLabel: string, _name: string, color: string, row: number) => {
      if (hapticsEnabled) {
        if (Platform.OS === 'web') {
          if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(15);
          }
        } else {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
      }
      if (recordingRef.current) {
        const offsetMs = Date.now() - recordingRef.current.startTime;
        if (offsetMs >= 0 && offsetMs < MAX_RECORDING_MS) {
          recordingRef.current.hits.push({ padId, offsetMs, row });
        }
      }
      setWaveIntensity(ROW_WAVE_INTENSITY[row] ?? 0.5);
      setHitTick((t) => t + 1);
      setFlashColor(color);
      bgFlashOpacity.stopAnimation();
      bgFlashOpacity.setValue(0.14);
      Animated.timing(bgFlashOpacity, {
        toValue: 0,
        duration: 380,
        useNativeDriver: true,
      }).start();
    },
    [hapticsEnabled, bgFlashOpacity]
  );

  const isWideLayout = width >= 768;
  const isMobileDevice =
    Platform.OS !== 'web' ||
    width < 768 ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
  const availableWidth = width - 24;
  const rightColWidth = isWideLayout
    ? Math.max(104, Math.min(160, Math.round(availableWidth * 0.14)))
    : 0;
  const boardWidth = isWideLayout
    ? Math.max(360, Math.min(availableWidth - rightColWidth * 2 - 20, 1080))
    : Math.min(width - 20, 620);
  const loopButtonWidth = Math.floor((boardWidth - 12) / 4);
  const loopButtonHeight = Math.max(
    58,
    Math.min(72, Math.round(loopButtonWidth * 0.72))
  );
  const boardHeight = isWideLayout
    ? Math.max(300, height - 115)
    : Math.max(
        260,
        Math.min(height - 155 - loopButtonHeight, Math.round(boardWidth * 1.04))
      );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: flashColor, opacity: bgFlashOpacity },
        ]}
      />
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoLetter}>D</Text>
            </View>
            <Text style={styles.brandText}>DRUM PAD</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setKitModalVisible(true)}
              style={styles.kitButton}
            >
              <Text style={styles.kitButtonText}>
                {selectedKit.name.toUpperCase()} ▾
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setLessonsVisible(true)}
              style={styles.lessonsButton}
            >
              <Text style={styles.lessonsButtonText}>LESSONS</Text>
            </Pressable>
          </View>
        </View>

        {isWideLayout ? (
          <View style={styles.wideOuter}>
            <View style={styles.waveSpacer}>
              <SoundWaveLine
                width={boardWidth}
                hitTick={hitTick}
                intensity={waveIntensity}
              />
            </View>
            <View style={styles.wideWorkspace}>
              <View style={{ width: rightColWidth }} />
              <WebAudioPadBoard
                ref={padBoardRef}
                kit={selectedKit}
                boardWidth={boardWidth}
                boardHeight={boardHeight}
                showSoundNames={showSoundNames}
                customAssignments={customAssignments}
                editMode={editCustomMode}
                onEditPad={(padId, keyLabel) =>
                  setEditingPad({
                    id: padId,
                    keyLabel,
                    assignedName: customAssignments[padId]?.name,
                  })
                }
                onPadHit={handlePadHit}
              />
              <View style={[styles.rightLoopCol, { width: rightColWidth, height: boardHeight }]}>
                <LoopBar
                  width={rightColWidth}
                  buttonHeight={loopButtonHeight}
                  totalHeight={boardHeight}
                  vertical
                  slots={slots}
                  durationMs={MAX_RECORDING_MS}
                  onPressSlot={handlePressSlot}
                  onLongPressSlot={handleLongPressSlot}
                />
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.mobileWorkspace}>
            <View style={styles.waveSpacer}>
              <SoundWaveLine
                width={boardWidth}
                hitTick={hitTick}
                intensity={waveIntensity}
              />
            </View>

            {/* 4-Slot Loop Recorder */}
            <LoopBar
              width={boardWidth}
              buttonHeight={loopButtonHeight}
              slots={slots}
              durationMs={MAX_RECORDING_MS}
              onPressSlot={handlePressSlot}
              onLongPressSlot={handleLongPressSlot}
            />

            {/* Low-Latency Web Audio 4x4 Drum Pad Unit */}
            <WebAudioPadBoard
              ref={padBoardRef}
              kit={selectedKit}
              boardWidth={boardWidth}
              boardHeight={boardHeight}
              showSoundNames={showSoundNames}
              customAssignments={customAssignments}
              editMode={editCustomMode}
              onEditPad={(padId, keyLabel) =>
                setEditingPad({
                  id: padId,
                  keyLabel,
                  assignedName: customAssignments[padId]?.name,
                })
              }
              onPadHit={handlePadHit}
            />
          </View>
        )}

        {/* Bottom Controls */}
        <View style={styles.controlsRow}>
          <Pressable
            onPress={() => setShowSoundNames((prev) => !prev)}
            style={[styles.pillToggle, showSoundNames && styles.pillToggleActive]}
          >
            <Text
              style={[
                styles.pillToggleText,
                showSoundNames && styles.pillToggleTextActive,
              ]}
            >
              LABELS · {showSoundNames ? 'ON' : 'OFF'}
            </Text>
          </Pressable>

          {isMobileDevice && (
            <Pressable
              onPress={() => setHapticsEnabled((prev) => !prev)}
              style={[styles.pillToggle, hapticsEnabled && styles.pillToggleActive]}
            >
              <Text
                style={[
                  styles.pillToggleText,
                  hapticsEnabled && styles.pillToggleTextActive,
                ]}
              >
                VIBRACIÓN · {hapticsEnabled ? 'ON' : 'OFF'}
              </Text>
            </Pressable>
          )}

          {selectedKit.isCustom && (
            <Pressable
              onPress={() => setEditCustomMode((prev) => !prev)}
              style={[
                styles.pillToggle,
                editCustomMode && styles.pillToggleEditActive,
              ]}
            >
              <Text
                style={[
                  styles.pillToggleText,
                  editCustomMode && styles.pillToggleTextActive,
                ]}
              >
                EDIT · {editCustomMode ? 'ON' : 'OFF'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      <LessonsModal
        visible={lessonsVisible}
        onClose={() => setLessonsVisible(false)}
      />

      <SoundKitModal
        visible={kitModalVisible}
        selectedKitId={selectedKit.id}
        onSelectKit={(kit) => {
          setSelectedKit(kit);
          setEditCustomMode(false);
        }}
        onClose={() => setKitModalVisible(false)}
      />

      <CustomPadModal
        visible={editingPad !== null}
        pad={editingPad}
        onAssignLibrarySound={(padId, name, source) => {
          padBoardRef.current?.setCustomSound(padId, name, { source });
          setCustomAssignments((prev) => ({ ...prev, [padId]: { name } }));
        }}
        onAssignRecordedAudio={(padId, name, data) => {
          padBoardRef.current?.setCustomSound(padId, name, data);
          setCustomAssignments((prev) => ({ ...prev, [padId]: { name } }));
        }}
        onClearPad={(padId) => {
          padBoardRef.current?.clearCustomSound(padId);
          setCustomAssignments((prev) => {
            const next = { ...prev };
            delete next[padId];
            return next;
          });
        }}
        onClose={() => setEditingPad(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#09090b',
    userSelect: 'none',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoCircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 14,
  },
  brandText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#e4e4e7',
    letterSpacing: 2.2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  kitButton: {
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: '#15ff00',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  kitButtonText: {
    color: '#15ff00',
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 0.9,
  },
  lessonsButton: {
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  lessonsButtonText: {
    color: '#f4f4f5',
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 1.1,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingBottom: 6,
  },
  wideOuter: {
    width: '100%',
    alignItems: 'center',
    gap: 6,
  },
  waveSpacer: {
    marginBottom: 6,
  },
  wideWorkspace: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  mobileWorkspace: {
    alignItems: 'center',
    gap: 6,
  },
  rightLoopCol: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillToggle: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: '#111113',
  },
  pillToggleActive: {
    backgroundColor: '#18181b',
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  pillToggleEditActive: {
    backgroundColor: 'rgba(21, 255, 0, 0.16)',
    borderColor: NEON_GREEN,
  },
  pillToggleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#71717a',
    letterSpacing: 1,
  },
  pillToggleTextActive: {
    color: '#ffffff',
  },
});
