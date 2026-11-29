import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Asset } from 'expo-asset';
import { PADS, SoundKit } from '../data/pads';
import type { WebAudioPadBoardHandle } from './WebAudioPadBoard';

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

const ROW_PALETTES = [
  ['#4a148c', '#6a1b9a', '#8e24aa', '#ab47bc'],
  ['#0d47a1', '#1565c0', '#1e88e5', '#29b6f6'],
  ['#1b5e20', '#2e7d32', '#43a047', '#66bb6a'],
  ['#bf360c', '#d84315', '#f4511e', '#ff7043'],
];

const KEY_CODE_TO_PAD_INDEX: Record<string, number> = {
  Digit1: 0,
  Digit2: 1,
  Digit3: 2,
  Digit4: 3,
  KeyQ: 4,
  KeyW: 5,
  KeyE: 6,
  KeyR: 7,
  KeyA: 8,
  KeyS: 9,
  KeyD: 10,
  KeyF: 11,
  KeyZ: 12,
  KeyX: 13,
  KeyC: 14,
  KeyV: 15,
};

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
    const ctxRef = useRef<AudioContext | null>(null);
    const buffersRef = useRef<Record<string, AudioBuffer>>({});
    const padRefs = useRef<Record<string, HTMLDivElement | null>>({});
    const outlineRef = useRef<HTMLDivElement | null>(null);
    const waveRef = useRef<HTMLDivElement | null>(null);
    const borderTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [loadedCount, setLoadedCount] = useState(0);

    const getCtx = useCallback(() => {
      if (!ctxRef.current && typeof window !== 'undefined') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        ctxRef.current = new AudioCtx({ latencyHint: 'interactive' });
      }
      if (ctxRef.current && ctxRef.current.state !== 'running') {
        ctxRef.current.resume().catch(() => {});
      }
      return ctxRef.current;
    }, []);

    const playSound = useCallback(
      (padId: string) => {
        const ctx = getCtx();
        const buf = buffersRef.current[`${kit.id}:${padId}`];
        if (!ctx || !buf) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      },
      [getCtx, kit.id]
    );

    const triggerWave = useCallback((el: HTMLDivElement | null, color: string) => {
      const waveEl = waveRef.current;
      const outlineEl = outlineRef.current;
      if (!el || !waveEl || !outlineEl) return;

      const rect = el.getBoundingClientRect();
      const parentRect = outlineEl.getBoundingClientRect();
      const cx = rect.left - parentRect.left + rect.width / 2;
      const cy = rect.top - parentRect.top + rect.height / 2;

      waveEl.style.left = `${cx}px`;
      waveEl.style.top = `${cy}px`;
      waveEl.style.background = `radial-gradient(circle, ${color} 0%, transparent 70%)`;
      waveEl.classList.remove('animate');
      void waveEl.offsetWidth;
      waveEl.classList.add('animate');

      outlineEl.style.borderColor = color;
      if (borderTimerRef.current) clearTimeout(borderTimerRef.current);
      borderTimerRef.current = setTimeout(() => {
        outlineEl.style.borderColor = 'rgba(255, 255, 255, 0.12)';
      }, 180);
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        triggerPad(padId: string) {
          const index = kit.pads.findIndex((p) => p.id === padId);
          if (index === -1) return;
          const row = Math.floor(index / 4);
          const col = index % 4;
          const color = kit.palette[row][col];
          const el = padRefs.current[padId];
          playSound(padId);
          if (el) {
            el.classList.add('active');
            triggerWave(el, color);
            setTimeout(() => el.classList.remove('active'), 110);
          }
        },
        async setCustomSound(padId, _name, data) {
          const ctx = getCtx();
          if (!ctx) return;
          let ab = data.arrayBuffer;
          if (!ab && data.source) {
            const asset = Asset.fromModule(data.source);
            if (!asset.localUri && !asset.uri) {
              await asset.downloadAsync();
            }
            const uri = asset.localUri ?? asset.uri;
            if (uri) {
              const resp = await fetch(uri);
              ab = await resp.arrayBuffer();
            }
          }
          if (!ab) return;
          const decoded = await ctx.decodeAudioData(ab.slice(0));
          buffersRef.current[`custom:${padId}`] = decoded;
        },
        clearCustomSound(padId: string) {
          delete buffersRef.current[`custom:${padId}`];
        },
      }),
      [kit, getCtx, playSound, triggerWave]
    );

    useEffect(() => {
      if (kit.isCustom) {
        setLoadedCount(kit.pads.length);
        return;
      }
      let cancelled = false;

      async function loadSounds() {
        const ctx = getCtx();
        if (!ctx) return;

        let alreadyLoaded = 0;
        for (const pad of kit.pads) {
          if (buffersRef.current[`${kit.id}:${pad.id}`]) {
            alreadyLoaded++;
          }
        }
        setLoadedCount(alreadyLoaded);

        await Promise.all(
          kit.pads.map(async (pad) => {
            const key = `${kit.id}:${pad.id}`;
            if (buffersRef.current[key]) return;
            try {
              const asset = Asset.fromModule(pad.source);
              if (!asset.localUri && !asset.uri) {
                await asset.downloadAsync();
              }
              const uri = asset.localUri ?? asset.uri;
              if (!uri) return;
              const resp = await fetch(uri);
              const ab = await resp.arrayBuffer();
              const decoded = await ctx.decodeAudioData(ab);
              if (!cancelled) {
                buffersRef.current[key] = decoded;
                setLoadedCount((c) => c + 1);
              }
            } catch {
              // Ignore load error
            }
          })
        );
      }

      loadSounds();
      return () => {
        cancelled = true;
      };
    }, [getCtx, kit]);

    // Support desktop keyboard shortcuts (1-4, Q-R, A-F, Z-V)
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.repeat) return;
        const idx = KEY_CODE_TO_PAD_INDEX[e.code];
        if (idx === undefined) return;
        const pad = kit.pads[idx];
        const row = Math.floor(idx / 4);
        const col = idx % 4;
        const color = kit.palette[row][col];
        const el = padRefs.current[pad.id];
        if (el) el.classList.add('active');
        playSound(pad.id);
        triggerWave(el, color);
        onPadHit(pad.id, pad.keyLabel, pad.name, color, row);
      };

      const handleKeyUp = (e: KeyboardEvent) => {
        const idx = KEY_CODE_TO_PAD_INDEX[e.code];
        if (idx === undefined) return;
        const pad = kit.pads[idx];
        const el = padRefs.current[pad.id];
        if (el) el.classList.remove('active');
      };

      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
      };
    }, [kit, playSound, triggerWave, onPadHit]);

    return (
      <View style={[styles.wrapper, { width: boardWidth, height: boardHeight }]}>
        <style>{`
          .dp-outline {
            position: relative;
            overflow: hidden;
            width: 100%;
            height: 100%;
            background: #111113;
            border: 1.5px solid rgba(255, 255, 255, 0.12);
            border-radius: 12px;
            padding: 4px;
            box-sizing: border-box;
            transition: border-color 0.25s ease;
            user-select: none;
            -webkit-user-select: none;
            -webkit-touch-callout: none;
            touch-action: none;
          }
          .dp-wave {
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
          .dp-wave.animate {
            animation: dpWavePulse 420ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          @keyframes dpWavePulse {
            0% { opacity: 0.38; transform: scale(0.25); }
            100% { opacity: 0; transform: scale(2.6); }
          }
          .dp-grid {
            position: relative;
            z-index: 1;
            width: 100%;
            height: 100%;
            background: rgba(9, 9, 11, 0.78);
            border-radius: 8px;
            padding: 3px;
            box-sizing: border-box;
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            grid-template-rows: repeat(4, 1fr);
            gap: 3px;
          }
          .dp-pad {
            width: 100%;
            height: 100%;
            box-sizing: border-box;
            border-radius: 6px;
            border: 2px solid rgba(255, 255, 255, 0.32);
            color: #ffffff;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 4px;
            cursor: pointer;
            transition: filter 0.16s ease, transform 0.22s ease, border-color 0.16s ease;
            touch-action: none;
            user-select: none;
            -webkit-user-select: none;
            -webkit-touch-callout: none;
            -webkit-tap-highlight-color: transparent;
          }
          .dp-pad.empty {
            background: #121216 !important;
            border: 1.5px dashed rgba(255, 255, 255, 0.25);
            color: rgba(255, 255, 255, 0.55);
          }
          .dp-pad.empty .dp-name {
            color: rgba(255, 255, 255, 0.35);
          }
          .dp-pad.active {
            filter: brightness(1.45);
            border-color: rgba(255, 255, 255, 0.92);
            transform: scale(0.95);
            transition: none;
          }
          .dp-key {
            font-family: ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace;
            font-weight: 800;
            font-size: clamp(13px, 4.2vw, 20px);
            line-height: 1.05;
            letter-spacing: 0.5px;
            pointer-events: none;
            text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
          }
          .dp-name {
            font-family: ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace;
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
        `}</style>
        <div
          ref={outlineRef}
          className="dp-outline"
          onContextMenu={(e) => e.preventDefault()}
        >
          <div ref={waveRef} className="dp-wave" />
          <div className="dp-grid">
            {kit.pads.map((pad, index) => {
              const row = Math.floor(index / 4);
              const col = index % 4;
              const color = kit.palette[row][col];
              const assigned = kit.isCustom ? customAssignments[pad.id] : undefined;
              const isEmpty = Boolean(kit.isCustom && !assigned);
              const displayName = kit.isCustom
                ? assigned?.name ?? '+ ASSIGN'
                : pad.name;

              const handleDown = (
                e: React.TouchEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>
              ) => {
                e.preventDefault();
                if (kit.isCustom && (isEmpty || editMode)) {
                  onEditPad?.(pad.id, pad.keyLabel);
                  return;
                }
                const el = padRefs.current[pad.id];
                if (el) el.classList.add('active');
                playSound(pad.id);
                triggerWave(el, color);
                onPadHit(pad.id, pad.keyLabel, displayName, color, row);
              };

              const handleUp = (
                e: React.TouchEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>
              ) => {
                e.preventDefault();
                const el = padRefs.current[pad.id];
                if (el) el.classList.remove('active');
              };

              return (
                <div
                  key={pad.id}
                  ref={(el) => {
                    padRefs.current[pad.id] = el;
                  }}
                  className={`dp-pad${isEmpty ? ' empty' : ''}`}
                  style={{ background: isEmpty ? '#121216' : color }}
                  onTouchStart={handleDown}
                  onTouchEnd={handleUp}
                  onTouchCancel={handleUp}
                  onMouseDown={handleDown}
                  onMouseUp={handleUp}
                  onMouseLeave={handleUp}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <span className="dp-key">{pad.keyLabel}</span>
                  {showSoundNames && <span className="dp-name">{displayName}</span>}
                </div>
              );
            })}
          </div>
        </div>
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
  }
);

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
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
