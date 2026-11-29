import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AudioPlayer,
  createAudioPlayer,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import * as FileSystem from 'expo-file-system/legacy';
import { ALL_LIBRARY_SOUNDS, LibrarySound } from '../data/pads';
import { AudioTrimmer } from './AudioTrimmer';

interface CustomPadModalProps {
  visible: boolean;
  pad: { id: string; keyLabel: string; assignedName?: string } | null;
  onAssignLibrarySound: (padId: string, name: string, source: number) => void;
  onAssignRecordedAudio: (
    padId: string,
    name: string,
    data: { base64?: string; arrayBuffer?: ArrayBuffer }
  ) => void;
  onClearPad: (padId: string) => void;
  onClose: () => void;
}

const NEON_GREEN = '#15ff00';

export function CustomPadModal({
  visible,
  pad,
  onAssignLibrarySound,
  onAssignRecordedAudio,
  onClearPad,
  onClose,
}: CustomPadModalProps) {
  const [filter, setFilter] = useState<string>('all');
  const [isRecording, setIsRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [pendingTrimAudio, setPendingTrimAudio] = useState<{
    base64?: string;
    arrayBuffer?: ArrayBuffer;
  } | null>(null);
  const previewPlayerRef = useRef<AudioPlayer | null>(null);

  // Native recorder hook
  const nativeRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  // Web MediaRecorder refs
  const webRecorderRef = useRef<MediaRecorder | null>(null);
  const webChunksRef = useRef<Blob[]>([]);
  const webStreamRef = useRef<MediaStream | null>(null);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopPreview = () => {
    if (previewPlayerRef.current) {
      previewPlayerRef.current.pause();
      previewPlayerRef.current.remove();
      previewPlayerRef.current = null;
    }
  };

  useEffect(() => {
    if (!visible) {
      stopPreview();
      setMicError(null);
      setPendingTrimAudio(null);
      if (autoStopTimerRef.current) {
        clearTimeout(autoStopTimerRef.current);
        autoStopTimerRef.current = null;
      }
      setIsRecording(false);
    }
    return () => {
      stopPreview();
    };
  }, [visible]);

  const handlePreview = (item: LibrarySound) => {
    stopPreview();
    const player = createAudioPlayer(item.source);
    previewPlayerRef.current = player;
    player.play();
  };

  const stopMicRecording = async () => {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (!pad) return;

    if (Platform.OS === 'web') {
      const rec = webRecorderRef.current;
      if (rec && rec.state !== 'inactive') {
        rec.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      await nativeRecorder.stop();
      setIsRecording(false);
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
        interruptionMode: 'mixWithOthers',
      });
      const uri = nativeRecorder.uri;
      if (uri) {
        const base64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        setPendingTrimAudio({ base64 });
      }
    } catch {
      setIsRecording(false);
      setMicError('Could not save recording');
    }
  };

  const startMicRecording = async () => {
    if (!pad) return;
    setMicError(null);

    if (Platform.OS === 'web') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        webStreamRef.current = stream;
        webChunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        webRecorderRef.current = recorder;

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            webChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(webChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          try {
            const arrayBuffer = await blob.arrayBuffer();
            setPendingTrimAudio({ arrayBuffer });
          } catch {
            setMicError('Could not decode recorded audio');
          }
        };

        recorder.start();
        setIsRecording(true);
        autoStopTimerRef.current = setTimeout(() => {
          stopMicRecording();
        }, 5000);
      } catch {
        setMicError('Microphone permission denied');
      }
      return;
    }

    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) {
        setMicError('Microphone permission denied');
        return;
      }
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await nativeRecorder.prepareToRecordAsync();
      nativeRecorder.record();
      setIsRecording(true);
      autoStopTimerRef.current = setTimeout(() => {
        stopMicRecording();
      }, 5000);
    } catch {
      setIsRecording(false);
      setMicError('Could not start microphone');
    }
  };

  const filteredSounds = ALL_LIBRARY_SOUNDS.filter(
    (s) => filter === 'all' || s.kitName === filter
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>
              ASSIGN PAD {pad?.keyLabel ?? ''}
            </Text>
            <Text style={styles.subtitle}>
              {pad?.assignedName
                ? `Current: ${pad.assignedName}`
                : 'Empty slot · Pick a sound or record mic'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            {pad?.assignedName ? (
              <Pressable
                onPress={() => {
                  onClearPad(pad.id);
                  onClose();
                }}
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>CLEAR</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>DONE</Text>
            </Pressable>
          </View>
        </View>

        {/* Mic Recording / Mini Trimmer Card */}
        <View style={styles.micSection}>
          {pendingTrimAudio && pad ? (
            <AudioTrimmer
              audioData={pendingTrimAudio}
              onSave={(trimmed) => {
                onAssignRecordedAudio(pad.id, 'My Voice', trimmed);
                setPendingTrimAudio(null);
                onClose();
              }}
              onCancel={() => setPendingTrimAudio(null)}
            />
          ) : (
            <>
              <Pressable
                onPress={isRecording ? stopMicRecording : startMicRecording}
                style={[styles.micButton, isRecording && styles.micButtonActive]}
              >
                <View
                  style={[styles.micDot, isRecording && styles.micDotActive]}
                />
                <Text style={styles.micText}>
                  {isRecording
                    ? 'RECORDING... TAP TO TRIM (MAX 5s)'
                    : 'RECORD MY VOICE (MIC)'}
                </Text>
              </Pressable>
              {micError ? <Text style={styles.errorText}>{micError}</Text> : null}
            </>
          )}
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {(
              [
                'all',
                'Original',
                'Pop Studio',
                'Reguetón',
                'Hip Hop',
                'Graciosos',
                'Tecno',
              ] as const
            ).map((tab) => {
              const active = filter === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => setFilter(tab)}
                  style={[styles.filterTab, active && styles.filterTabActive]}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      active && styles.filterTabTextActive,
                    ]}
                  >
                    {tab === 'all' ? 'ALL' : tab.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Sound List */}
        <ScrollView contentContainerStyle={styles.list}>
          {filteredSounds.map((item) => (
            <View key={item.key} style={styles.soundRow}>
              <Pressable
                onPress={() => {
                  if (!pad) return;
                  stopPreview();
                  onAssignLibrarySound(pad.id, item.name, item.source);
                  onClose();
                }}
                style={styles.soundInfo}
              >
                <Text style={styles.soundName}>{item.name}</Text>
                <Text style={styles.soundKit}>{item.kitName}</Text>
              </Pressable>
              <Pressable
                onPress={() => handlePreview(item)}
                style={styles.previewBtn}
              >
                <Text style={styles.previewBtnText}>▶</Text>
              </Pressable>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.12)',
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 1.4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#a1a1aa',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  clearButton: {
    backgroundColor: '#271215',
    borderWidth: 1,
    borderColor: '#ff3b30',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  clearButtonText: {
    color: '#ff3b30',
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 0.8,
  },
  closeButton: {
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  closeButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 0.8,
  },
  micSection: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  micButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#18181b',
    borderWidth: 1.5,
    borderColor: '#ff3b30',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  micButtonActive: {
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
  },
  micDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ff3b30',
  },
  micDotActive: {
    backgroundColor: '#ffffff',
  },
  micText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
  },
  errorText: {
    color: '#ff453a',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
  },
  filterContainer: {
    paddingVertical: 10,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
  },
  filterTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: '#111113',
  },
  filterTabActive: {
    borderColor: NEON_GREEN,
    backgroundColor: 'rgba(21, 255, 0, 0.12)',
  },
  filterTabText: {
    color: '#a1a1aa',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  filterTabTextActive: {
    color: NEON_GREEN,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 8,
  },
  soundRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 9,
    backgroundColor: '#111113',
    overflow: 'hidden',
  },
  soundInfo: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  soundName: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  soundKit: {
    color: '#71717a',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  previewBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: '#18181b',
  },
  previewBtnText: {
    color: NEON_GREEN,
    fontSize: 12,
    fontWeight: '800',
  },
});
