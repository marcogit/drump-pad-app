import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { encodeWav, extractWaveformPeaks } from '../utils/wavEncoder';

export interface AudioTrimmerProps {
  audioData: { base64?: string; arrayBuffer?: ArrayBuffer };
  onSave: (trimmed: { base64?: string; arrayBuffer?: ArrayBuffer }) => void;
  onCancel: () => void;
}

const BAR_COUNT = 44;
const NEON_GREEN = '#15ff00';

export function AudioTrimmer({ audioData, onSave, onCancel }: AudioTrimmerProps) {
  const ctxRef = useRef<AudioContext | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const previewSrcRef = useRef<AudioBufferSourceNode | null>(null);

  const [peaks, setPeaks] = useState<number[]>([]);
  const [duration, setDuration] = useState(0);
  const [startRatio, setStartRatio] = useState(0);
  const [endRatio, setEndRatio] = useState(1);
  const [activeHandle, setActiveHandle] = useState<'start' | 'end'>('start');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function decode() {
      if (!audioData.arrayBuffer) return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const decoded = await ctx.decodeAudioData(audioData.arrayBuffer.slice(0));
      if (cancelled) return;

      bufferRef.current = decoded;
      setDuration(decoded.duration);
      setPeaks(extractWaveformPeaks(decoded.getChannelData(0), BAR_COUNT));
    }

    decode().catch(() => {});

    return () => {
      cancelled = true;
      try {
        previewSrcRef.current?.stop();
      } catch {}
      ctxRef.current?.close().catch(() => {});
    };
  }, [audioData]);

  const handleBarPress = (index: number) => {
    const ratio = index / (BAR_COUNT - 1);
    if (activeHandle === 'start') {
      setStartRatio(Math.min(ratio, endRatio - 0.06));
    } else {
      setEndRatio(Math.max(ratio, startRatio + 0.06));
    }
  };

  const nudgeStart = (delta: number) => {
    setStartRatio((prev) =>
      Math.max(0, Math.min(endRatio - 0.06, prev + delta))
    );
  };

  const nudgeEnd = (delta: number) => {
    setEndRatio((prev) =>
      Math.min(1, Math.max(startRatio + 0.06, prev + delta))
    );
  };

  const handlePreview = () => {
    const ctx = ctxRef.current;
    const buf = bufferRef.current;
    if (!ctx || !buf) return;

    if (ctx.state !== 'running') {
      ctx.resume().catch(() => {});
    }
    try {
      previewSrcRef.current?.stop();
    } catch {}

    const startSec = startRatio * buf.duration;
    const sliceDur = Math.max(0.05, (endRatio - startRatio) * buf.duration);

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    previewSrcRef.current = src;
    setIsPlaying(true);
    src.onended = () => setIsPlaying(false);
    src.start(0, startSec, sliceDur);
  };

  const handleSave = () => {
    const buf = bufferRef.current;
    if (!buf) return;

    const channel = buf.getChannelData(0);
    const startSample = Math.floor(startRatio * channel.length);
    const endSample = Math.max(
      startSample + 100,
      Math.floor(endRatio * channel.length)
    );
    const sliced = channel.slice(startSample, endSample);
    const wavBuffer = encodeWav(sliced, buf.sampleRate);
    onSave({ arrayBuffer: wavBuffer });
  };

  const startSec = (startRatio * duration).toFixed(2);
  const endSec = (endRatio * duration).toFixed(2);
  const trimDur = ((endRatio - startRatio) * duration).toFixed(2);

  if (peaks.length === 0) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="small" color={NEON_GREEN} />
        <Text style={styles.loadingText}>Preparing waveform...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.heading}>TRIM RECORDING</Text>
        <Text style={styles.durationText}>{trimDur}s</Text>
      </View>

      {/* Handle selector */}
      <View style={styles.handleRow}>
        <Pressable
          onPress={() => setActiveHandle('start')}
          style={[
            styles.handlePill,
            activeHandle === 'start' && styles.handlePillActive,
          ]}
        >
          <Text
            style={[
              styles.handleText,
              activeHandle === 'start' && styles.handleTextActive,
            ]}
          >
            SET START · {startSec}s
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setActiveHandle('end')}
          style={[
            styles.handlePill,
            activeHandle === 'end' && styles.handlePillActive,
          ]}
        >
          <Text
            style={[
              styles.handleText,
              activeHandle === 'end' && styles.handleTextActive,
            ]}
          >
            SET END · {endSec}s
          </Text>
        </Pressable>
      </View>

      {/* Interactive Waveform */}
      <View style={styles.waveformBox}>
        {peaks.map((peak, i) => {
          const r = i / (BAR_COUNT - 1);
          const inRange = r >= startRatio && r <= endRatio;
          return (
            <Pressable
              key={i}
              onPress={() => handleBarPress(i)}
              style={styles.barHit}
            >
              <View
                style={[
                  styles.bar,
                  {
                    height: Math.round(peak * 52),
                    backgroundColor: inRange
                      ? NEON_GREEN
                      : 'rgba(255, 255, 255, 0.18)',
                  },
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      {/* Fine nudge controls */}
      <View style={styles.nudgeRow}>
        <View style={styles.nudgeGroup}>
          <Pressable onPress={() => nudgeStart(-0.04)} style={styles.nudgeBtn}>
            <Text style={styles.nudgeBtnText}>- IN</Text>
          </Pressable>
          <Pressable onPress={() => nudgeStart(0.04)} style={styles.nudgeBtn}>
            <Text style={styles.nudgeBtnText}>+ IN</Text>
          </Pressable>
        </View>
        <View style={styles.nudgeGroup}>
          <Pressable onPress={() => nudgeEnd(-0.04)} style={styles.nudgeBtn}>
            <Text style={styles.nudgeBtnText}>- OUT</Text>
          </Pressable>
          <Pressable onPress={() => nudgeEnd(0.04)} style={styles.nudgeBtn}>
            <Text style={styles.nudgeBtnText}>+ OUT</Text>
          </Pressable>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionsRow}>
        <Pressable onPress={onCancel} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>DISCARD</Text>
        </Pressable>
        <Pressable onPress={handlePreview} style={styles.previewBtn}>
          <Text style={styles.previewText}>
            {isPlaying ? 'PLAYING...' : '▶ PREVIEW'}
          </Text>
        </Pressable>
        <Pressable onPress={handleSave} style={styles.saveBtn}>
          <Text style={styles.saveText}>SAVE PAD</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingBox: {
    padding: 20,
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#111113',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  loadingText: {
    color: '#a1a1aa',
    fontSize: 12,
    fontWeight: '600',
  },
  container: {
    backgroundColor: '#111113',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    padding: 12,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  durationText: {
    color: NEON_GREEN,
    fontSize: 12,
    fontWeight: '800',
  },
  handleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  handlePill: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: '#18181b',
    alignItems: 'center',
  },
  handlePillActive: {
    borderColor: NEON_GREEN,
    backgroundColor: 'rgba(21, 255, 0, 0.12)',
  },
  handleText: {
    color: '#a1a1aa',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  handleTextActive: {
    color: NEON_GREEN,
  },
  waveformBox: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#09090b',
    borderRadius: 8,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  barHit: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bar: {
    width: 3,
    borderRadius: 2,
  },
  nudgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  nudgeGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  nudgeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  nudgeBtnText: {
    color: '#e4e4e7',
    fontSize: 10,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  cancelText: {
    color: '#a1a1aa',
    fontSize: 11,
    fontWeight: '800',
  },
  previewBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    alignItems: 'center',
  },
  previewText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: NEON_GREEN,
    alignItems: 'center',
  },
  saveText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
});
