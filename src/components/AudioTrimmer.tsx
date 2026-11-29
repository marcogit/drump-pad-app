import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView, WebViewMessageEvent, WebViewProps } from 'react-native-webview';
import type { AudioTrimmerProps } from './AudioTrimmer.web';

const NativeWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebView<{}>> }
>;

const BAR_COUNT = 44;
const NEON_GREEN = '#15ff00';

export function AudioTrimmer({ audioData, onSave, onCancel }: AudioTrimmerProps) {
  const webViewRef = useRef<WebView<{}>>(null);
  const [webReady, setWebReady] = useState(false);
  const [peaks, setPeaks] = useState<number[]>([]);
  const [duration, setDuration] = useState(0);
  const [startRatio, setStartRatio] = useState(0);
  const [endRatio, setEndRatio] = useState(1);
  const [activeHandle, setActiveHandle] = useState<'start' | 'end'>('start');
  const [isPlaying, setIsPlaying] = useState(false);

  const html = useMemo(() => buildTrimmerHtml(BAR_COUNT), []);

  useEffect(() => {
    if (!webReady || !audioData.base64) return;
    webViewRef.current?.postMessage(
      JSON.stringify({ type: 'decode', base64: audioData.base64 })
    );
  }, [webReady, audioData.base64]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'ready') {
        setWebReady(true);
      } else if (msg.type === 'decoded') {
        setPeaks(msg.peaks);
        setDuration(msg.duration);
      } else if (msg.type === 'previewEnded') {
        setIsPlaying(false);
      } else if (msg.type === 'trimmed') {
        onSave({ base64: msg.base64 });
      }
    } catch {}
  };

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
    setIsPlaying(true);
    webViewRef.current?.postMessage(
      JSON.stringify({ type: 'preview', startRatio, endRatio })
    );
  };

  const handleSave = () => {
    webViewRef.current?.postMessage(
      JSON.stringify({ type: 'export', startRatio, endRatio })
    );
  };

  const startSec = (startRatio * duration).toFixed(2);
  const endSec = (endRatio * duration).toFixed(2);
  const trimDur = ((endRatio - startRatio) * duration).toFixed(2);

  return (
    <View>
      <View style={styles.hiddenWebView}>
        <NativeWebView
          ref={webViewRef}
          source={{ html }}
          originWhitelist={['*']}
          onMessage={handleMessage}
          javaScriptEnabled
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
        />
      </View>

      {peaks.length === 0 ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={NEON_GREEN} />
          <Text style={styles.loadingText}>Preparing waveform...</Text>
        </View>
      ) : (
        <View style={styles.container}>
          <View style={styles.topRow}>
            <Text style={styles.heading}>TRIM RECORDING</Text>
            <Text style={styles.durationText}>{trimDur}s</Text>
          </View>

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
      )}
    </View>
  );
}

function buildTrimmerHtml(barCount: number): string {
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8" /></head>
<body><script>
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();
  let audioBuf = null;
  let previewSrc = null;

  function post(obj) {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify(obj));
    }
  }

  function b64ToAb(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function abToB64(ab) {
    const bytes = new Uint8Array(ab);
    let bin = '';
    const chunk = 8192;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function encodeWav(samples, sr) {
    const n = samples.length;
    const ab = new ArrayBuffer(44 + n * 2);
    const v = new DataView(ab);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true);
    ws(8, 'WAVE'); ws(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 1, true); v.setUint32(24, sr, true);
    v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true);
    v.setUint16(34, 16, true); ws(36, 'data');
    v.setUint32(40, n * 2, true);
    let o = 44;
    for (let i = 0; i < n; i++) {
      const c = Math.max(-1, Math.min(1, samples[i]));
      v.setInt16(o, c < 0 ? c * 0x8000 : c * 0x7fff, true);
      o += 2;
    }
    return ab;
  }

  function handleMsg(raw) {
    try {
      const msg = JSON.parse(raw);
      if (msg.type === 'decode') {
        ctx.decodeAudioData(b64ToAb(msg.base64), (decoded) => {
          audioBuf = decoded;
          const ch = decoded.getChannelData(0);
          const bs = Math.max(1, Math.floor(ch.length / ${barCount}));
          const peaks = [];
          let maxP = 0.01;
          for (let i = 0; i < ${barCount}; i++) {
            let p = 0;
            const s = i * bs;
            const e = Math.min(ch.length, s + bs);
            for (let j = s; j < e; j++) {
              const a = Math.abs(ch[j]);
              if (a > p) p = a;
            }
            peaks.push(p);
            if (p > maxP) maxP = p;
          }
          post({
            type: 'decoded',
            duration: decoded.duration,
            peaks: peaks.map(p => Math.max(0.08, p / maxP)),
          });
        });
      } else if (msg.type === 'preview' && audioBuf) {
        if (ctx.state !== 'running') ctx.resume();
        try { if (previewSrc) previewSrc.stop(); } catch (_) {}
        const startSec = msg.startRatio * audioBuf.duration;
        const dur = Math.max(0.05, (msg.endRatio - msg.startRatio) * audioBuf.duration);
        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(ctx.destination);
        previewSrc = src;
        src.onended = () => post({ type: 'previewEnded' });
        src.start(0, startSec, dur);
      } else if (msg.type === 'export' && audioBuf) {
        const ch = audioBuf.getChannelData(0);
        const s = Math.floor(msg.startRatio * ch.length);
        const e = Math.max(s + 100, Math.floor(msg.endRatio * ch.length));
        const wav = encodeWav(ch.slice(s, e), audioBuf.sampleRate);
        post({ type: 'trimmed', base64: abToB64(wav) });
      }
    } catch (_) {}
  }

  document.addEventListener('message', (e) => handleMsg(e.data));
  window.addEventListener('message', (e) => handleMsg(e.data));
  post({ type: 'ready' });
</script></body></html>`;
}

const styles = StyleSheet.create({
  hiddenWebView: {
    width: 0,
    height: 0,
    overflow: 'hidden',
  },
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
