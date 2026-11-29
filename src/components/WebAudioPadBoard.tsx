import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView, WebViewMessageEvent, WebViewProps } from 'react-native-webview';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { PADS, SoundKit } from '../data/pads';

const NativeWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebView<{}>> }
>;

export interface WebAudioPadBoardHandle {
  triggerPad: (padId: string) => void;
  setCustomSound: (
    padId: string,
    name: string,
    data: { source?: number; base64?: string; arrayBuffer?: ArrayBuffer }
  ) => Promise<void>;
  clearCustomSound: (padId: string) => void;
}

interface WebAudioPadBoardProps {
  kit: SoundKit;
  boardWidth: number;
  boardHeight: number;
  showSoundNames: boolean;
  customAssignments?: Record<string, { name: string }>;
  editMode?: boolean;
  onEditPad?: (padId: string, keyLabel: string) => void;
  onPadHit: (padId: string, keyLabel: string, name: string, color: string, row: number) => void;
}

export const WebAudioPadBoard = forwardRef<WebAudioPadBoardHandle, WebAudioPadBoardProps>(
  function WebAudioPadBoard(
    {
      kit,
      boardWidth,
      boardHeight,
      showSoundNames,
      customAssignments = {},
      editMode = false,
      onEditPad,
      onPadHit,
    },
    ref
  ) {
    const webViewRef = useRef<WebView<{}>>(null);
    const [webReady, setWebReady] = useState(false);
    const [loadedCount, setLoadedCount] = useState(0);
    const sentSoundsRef = useRef<Set<string>>(new Set());

    useImperativeHandle(
      ref,
      () => ({
        triggerPad(padId: string) {
          if (!webReady) return;
          webViewRef.current?.postMessage(
            JSON.stringify({ type: 'triggerPad', id: padId })
          );
        },
        async setCustomSound(padId, name, data) {
          if (!webReady) return;
          let base64 = data.base64;
          if (!base64 && data.source) {
            const asset = Asset.fromModule(data.source);
            if (!asset.localUri) await asset.downloadAsync();
            const uri = asset.localUri ?? asset.uri;
            if (uri) {
              base64 = await FileSystem.readAsStringAsync(uri, {
                encoding: FileSystem.EncodingType.Base64,
              });
            }
          }
          if (!base64) return;
          webViewRef.current?.postMessage(
            JSON.stringify({
              type: 'loadSound',
              kitId: 'custom',
              id: padId,
              name,
              base64,
            })
          );
        },
        clearCustomSound(padId: string) {
          if (!webReady) return;
          webViewRef.current?.postMessage(
            JSON.stringify({ type: 'clearCustomSound', id: padId })
          );
        },
      }),
      [webReady]
    );

  const html = useMemo(() => buildPadHtml(kit, showSoundNames), []);

  useEffect(() => {
    if (!webReady) return;
    webViewRef.current?.postMessage(
      JSON.stringify({ type: 'setLabels', show: showSoundNames })
    );
  }, [showSoundNames, webReady]);

  useEffect(() => {
    if (!webReady) return;
    webViewRef.current?.postMessage(
      JSON.stringify({
        type: 'setCustomState',
        editMode,
        assigned: customAssignments,
      })
    );
  }, [webReady, editMode, customAssignments]);

  useEffect(() => {
    if (!webReady) return;
    let cancelled = false;

    webViewRef.current?.postMessage(
      JSON.stringify({
        type: 'setKit',
        kitId: kit.id,
        isCustom: Boolean(kit.isCustom),
        palette: kit.palette,
        pads: kit.pads.map((p) => ({
          id: p.id,
          keyLabel: p.keyLabel,
          name: p.name,
        })),
      })
    );

    if (kit.isCustom) {
      setLoadedCount(kit.pads.length);
      return;
    }

    async function loadKitSounds() {
      let alreadySent = 0;
      for (const pad of kit.pads) {
        if (sentSoundsRef.current.has(`${kit.id}:${pad.id}`)) {
          alreadySent++;
        }
      }
      setLoadedCount(alreadySent);

      for (const pad of kit.pads) {
        if (cancelled) return;
        const key = `${kit.id}:${pad.id}`;
        if (sentSoundsRef.current.has(key)) continue;

        try {
          const asset = Asset.fromModule(pad.source);
          if (!asset.localUri) {
            await asset.downloadAsync();
          }
          const uri = asset.localUri ?? asset.uri;
          if (!uri) continue;

          const base64 = await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.Base64,
          });
          if (cancelled) return;

          sentSoundsRef.current.add(key);
          webViewRef.current?.postMessage(
            JSON.stringify({
              type: 'loadSound',
              kitId: kit.id,
              id: pad.id,
              base64,
            })
          );
        } catch {
          // Ignore individual load error
        }
      }
    }

    loadKitSounds();
    return () => {
      cancelled = true;
    };
  }, [webReady, kit]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'ready') {
        setWebReady(true);
      } else if (msg.type === 'decoded') {
        setLoadedCount(msg.count);
      } else if (msg.type === 'editPad') {
        onEditPad?.(msg.id, msg.keyLabel);
      } else if (msg.type === 'hit') {
        onPadHit(msg.id, msg.keyLabel, msg.name, msg.color, msg.row);
      }
    } catch {
      // Ignore malformed message
    }
  };

  return (
    <View style={[styles.wrapper, { width: boardWidth, height: boardHeight }]}>
      <NativeWebView
        ref={webViewRef}
        source={{ html }}
        originWhitelist={['*']}
        onMessage={handleMessage}
        javaScriptEnabled
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        style={styles.webview}
      />
      {loadedCount < PADS.length && (
        <View style={styles.loadingOverlay} pointerEvents="none">
          <ActivityIndicator size="small" color="#15ff00" />
          <Text style={styles.loadingText}>
            Loading sounds {loadedCount}/{PADS.length}
          </Text>
        </View>
      )}
    </View>
  );
});

function buildPadHtml(initialKit: SoundKit, initialShowLabels: boolean): string {
  const padsJson = JSON.stringify(
    initialKit.pads.map((p) => ({ id: p.id, keyLabel: p.keyLabel, name: p.name }))
  );
  const paletteJson = JSON.stringify(initialKit.palette);

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<style>
  * {
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
    user-select: none;
    -webkit-user-select: none;
  }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #09090b;
    overflow: hidden;
    font-family: ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace;
  }
  .pads-container-outline {
    position: relative;
    overflow: hidden;
    width: 100%;
    height: 100%;
    background: #111113;
    border: 1.5px solid rgba(255, 255, 255, 0.12);
    border-radius: 12px;
    padding: 4px;
    transition: border-color 0.25s ease;
  }
  .bg-wave {
    position: absolute;
    width: 160px;
    height: 160px;
    margin-left: -80px;
    margin-top: -80px;
    border-radius: 50%;
    pointer-events: none;
    opacity: 0;
    transform: scale(0.2);
    will-change: transform, opacity;
    z-index: 0;
  }
  .bg-wave.animate {
    animation: bgWavePulse 420ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
  }
  @keyframes bgWavePulse {
    0% {
      opacity: 0.38;
      transform: scale(0.25);
    }
    100% {
      opacity: 0;
      transform: scale(2.6);
    }
  }
  .pads-container {
    position: relative;
    z-index: 1;
    width: 100%;
    height: 100%;
    background: rgba(9, 9, 11, 0.78);
    border-radius: 8px;
    padding: 3px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: repeat(4, 1fr);
    gap: 3px;
  }
  .pad {
    width: 100%;
    height: 100%;
    border-radius: 6px;
    background: var(--pad-bg, #1a1a1a);
    border: 2px solid rgba(255, 255, 255, 0.32);
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4px;
    transition: filter 0.16s ease, transform 0.22s ease, border-color 0.16s ease;
    touch-action: none;
  }
  .pad.empty {
    background: #121216 !important;
    border: 1.5px dashed rgba(255, 255, 255, 0.25);
    color: rgba(255, 255, 255, 0.55);
  }
  .pad.empty .sound-name {
    color: rgba(255, 255, 255, 0.35);
  }
  .pad.active {
    filter: brightness(1.45);
    border-color: rgba(255, 255, 255, 0.92);
    transform: scale(0.95);
    transition: none;
  }
  .key-label {
    font-weight: 800;
    font-size: clamp(13px, 4.2vw, 20px);
    line-height: 1.05;
    letter-spacing: 0.5px;
    pointer-events: none;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
  }
  .sound-name {
    font-weight: 600;
    font-size: clamp(8px, 2.1vw, 10px);
    letter-spacing: 0.4px;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.78);
    margin-top: 3px;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 94%;
    pointer-events: none;
  }
  .hide-labels .sound-name {
    display: none;
  }
</style>
</head>
<body class="${initialShowLabels ? '' : 'hide-labels'}">
  <div id="boardOutline" class="pads-container-outline">
    <div id="wave" class="bg-wave"></div>
    <div id="grid" class="pads-container"></div>
  </div>
<script>
  let currentKitId = ${JSON.stringify(initialKit.id)};
  let isCustomKit = ${JSON.stringify(Boolean(initialKit.isCustom))};
  let editMode = false;
  let customAssigned = {};
  let currentPads = ${padsJson};
  let ROW_PALETTES = ${paletteJson};
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx({ latencyHint: 'interactive' });
  const buffers = {};
  const kitDecodedCounts = {};

  function post(obj) {
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify(obj));
    }
  }

  function base64ToArrayBuffer(base64) {
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function playSound(id) {
    if (ctx.state !== 'running') {
      ctx.resume();
    }
    const buf = buffers[currentKitId + ':' + id];
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  }

  const ROW_PALETTES = [
    ['#4a148c', '#6a1b9a', '#8e24aa', '#ab47bc'], // Row 1: Violeta
    ['#0d47a1', '#1565c0', '#1e88e5', '#29b6f6'], // Row 2: Azul
    ['#1b5e20', '#2e7d32', '#43a047', '#66bb6a'], // Row 3: Verde
    ['#bf360c', '#d84315', '#f4511e', '#ff7043'], // Row 4: Naranja / Rojo
  ];

  const boardOutline = document.getElementById('boardOutline');
  const waveEl = document.getElementById('wave');
  let borderTimer = null;

  function triggerWave(btn, color) {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    waveEl.style.left = cx + 'px';
    waveEl.style.top = cy + 'px';
    waveEl.style.background = 'radial-gradient(circle, ' + color + ' 0%, transparent 70%)';
    waveEl.classList.remove('animate');
    void waveEl.offsetWidth;
    waveEl.classList.add('animate');

    boardOutline.style.borderColor = color;
    clearTimeout(borderTimer);
    borderTimer = setTimeout(() => {
      boardOutline.style.borderColor = 'rgba(255, 255, 255, 0.12)';
    }, 180);
  }

  const grid = document.getElementById('grid');
  const padElements = {};
  currentPads.forEach((pad, index) => {
    const row = Math.floor(index / 4);
    const col = index % 4;
    const padColor = ROW_PALETTES[row][col];
    const btn = document.createElement('div');
    btn.className = 'pad';
    btn.dataset.id = pad.id;
    btn.style.setProperty('--pad-bg', padColor);

    const keyEl = document.createElement('span');
    keyEl.className = 'key-label';
    keyEl.textContent = pad.keyLabel;

    const nameEl = document.createElement('span');
    nameEl.className = 'sound-name';
    nameEl.textContent = pad.name;

    btn.appendChild(keyEl);
    btn.appendChild(nameEl);

    const entry = { btn, keyEl, nameEl, padColor, row, pad };
    padElements[pad.id] = entry;

    const onDown = (e) => {
      e.preventDefault();
      if (isCustomKit && (!customAssigned[entry.pad.id] || editMode)) {
        post({ type: 'editPad', id: entry.pad.id, keyLabel: entry.pad.keyLabel });
        return;
      }
      btn.classList.add('active');
      playSound(entry.pad.id);
      triggerWave(btn, entry.padColor);
      post({ type: 'hit', id: entry.pad.id, keyLabel: entry.pad.keyLabel, name: entry.pad.name, color: entry.padColor, row: entry.row });
    };
    const onUp = (e) => {
      e.preventDefault();
      btn.classList.remove('active');
    };

    btn.addEventListener('touchstart', onDown, { passive: false });
    btn.addEventListener('touchend', onUp, { passive: false });
    btn.addEventListener('touchcancel', onUp, { passive: false });
    btn.addEventListener('mousedown', onDown);
    btn.addEventListener('mouseup', onUp);
    btn.addEventListener('mouseleave', onUp);

    grid.appendChild(btn);
  });

  function refreshPadVisuals() {
    currentPads.forEach((p, index) => {
      const row = Math.floor(index / 4);
      const col = index % 4;
      const color = ROW_PALETTES[row][col];
      const entry = padElements[p.id];
      if (!entry) return;
      entry.pad = p;
      entry.padColor = color;
      entry.btn.style.setProperty('--pad-bg', color);
      entry.keyEl.textContent = p.keyLabel;

      if (isCustomKit) {
        const assigned = customAssigned[p.id];
        if (assigned) {
          entry.btn.classList.remove('empty');
          entry.nameEl.textContent = assigned.name;
          entry.pad = { ...p, name: assigned.name };
        } else {
          entry.btn.classList.add('empty');
          entry.nameEl.textContent = '+ ASSIGN';
        }
      } else {
        entry.btn.classList.remove('empty');
        entry.nameEl.textContent = p.name;
      }
    });
  }

  function handleIncoming(raw) {
    try {
      const msg = JSON.parse(raw);
      if (msg.type === 'loadSound') {
        const key = msg.kitId + ':' + msg.id;
        const ab = base64ToArrayBuffer(msg.base64);
        ctx.decodeAudioData(ab, (decoded) => {
          buffers[key] = decoded;
          kitDecodedCounts[msg.kitId] = (kitDecodedCounts[msg.kitId] || 0) + 1;
          if (msg.kitId === currentKitId && !isCustomKit) {
            post({ type: 'decoded', count: kitDecodedCounts[msg.kitId] });
          }
        });
      } else if (msg.type === 'clearCustomSound') {
        delete buffers['custom:' + msg.id];
      } else if (msg.type === 'setCustomState') {
        editMode = Boolean(msg.editMode);
        customAssigned = msg.assigned || {};
        if (isCustomKit) refreshPadVisuals();
      } else if (msg.type === 'setKit') {
        currentKitId = msg.kitId;
        isCustomKit = Boolean(msg.isCustom);
        ROW_PALETTES = msg.palette;
        currentPads = msg.pads;
        refreshPadVisuals();
        if (!isCustomKit) {
          post({ type: 'decoded', count: kitDecodedCounts[currentKitId] || 0 });
        }
      } else if (msg.type === 'setLabels') {
        document.body.classList.toggle('hide-labels', !msg.show);
      } else if (msg.type === 'triggerPad') {
        const entry = padElements[msg.id];
        if (entry) {
          playSound(msg.id);
          entry.btn.classList.add('active');
          triggerWave(entry.btn, entry.padColor);
          setTimeout(() => entry.btn.classList.remove('active'), 110);
        }
      }
    } catch (_) {}
  }

  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('message', (e) => handleIncoming(e.data));
  window.addEventListener('message', (e) => handleIncoming(e.data));

  post({ type: 'ready' });
</script>
</body>
</html>`;
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    backgroundColor: '#09090b',
  },
  webview: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  loadingOverlay: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  loadingText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});
