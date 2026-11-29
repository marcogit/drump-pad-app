import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

export type LoopSlotStatus = 'empty' | 'recording' | 'playing' | 'muted';

export interface LoopSlot {
  id: number;
  status: LoopSlotStatus;
  hitCount: number;
}

interface LoopBarProps {
  width: number;
  buttonHeight: number;
  totalHeight?: number;
  vertical?: boolean;
  slots: LoopSlot[];
  durationMs: number;
  onPressSlot: (slotId: number) => void;
  onLongPressSlot: (slotId: number) => void;
}

function LoopSlotButton({
  slot,
  buttonHeight,
  vertical,
  durationMs,
  onPress,
  onLongPress,
}: {
  slot: LoopSlot;
  buttonHeight: number;
  vertical: boolean;
  durationMs: number;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (slot.status === 'recording') {
      progress.stopAnimation();
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: durationMs,
        easing: Easing.linear,
        useNativeDriver: false,
      }).start();
    } else {
      progress.stopAnimation();
      progress.setValue(0);
    }
  }, [slot.status, durationMs, progress]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const isRecording = slot.status === 'recording';
  const isPlaying = slot.status === 'playing';
  const isMuted = slot.status === 'muted';

  let label = `REC ${slot.id + 1}`;
  if (isRecording) label = 'STOP';
  else if (isPlaying) label = `LOOP ${slot.id + 1}`;
  else if (isMuted) label = `OFF ${slot.id + 1}`;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={450}
      style={[
        styles.slotButton,
        vertical ? styles.slotButtonVertical : { height: buttonHeight },
        isRecording && styles.slotRecording,
        isPlaying && styles.slotPlaying,
        isMuted && styles.slotMuted,
      ]}
    >
      {isRecording && (
        <Animated.View
          pointerEvents="none"
          style={[styles.progressFill, { width: progressWidth }]}
        />
      )}
      <View style={styles.slotContent} pointerEvents="none">
        <View
          style={[
            styles.dot,
            isRecording && styles.dotRecording,
            isPlaying && styles.dotPlaying,
            isMuted && styles.dotMuted,
          ]}
        />
        <Text
          selectable={false}
          numberOfLines={1}
          style={[
            styles.slotLabel,
            isRecording && styles.slotLabelRecording,
            isPlaying && styles.slotLabelPlaying,
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

export function LoopBar({
  width,
  buttonHeight,
  totalHeight,
  vertical = false,
  slots,
  durationMs,
  onPressSlot,
  onLongPressSlot,
}: LoopBarProps) {
  return (
    <View
      style={[
        vertical ? styles.column : styles.row,
        { width },
        vertical && totalHeight ? { height: totalHeight } : undefined,
      ]}
    >
      {slots.map((slot) => (
        <LoopSlotButton
          key={slot.id}
          slot={slot}
          buttonHeight={buttonHeight}
          vertical={vertical}
          durationMs={durationMs}
          onPress={() => onPressSlot(slot.id)}
          onLongPress={() => onLongPressSlot(slot.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    userSelect: 'none',
  },
  column: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    gap: 6,
    userSelect: 'none',
  },
  slotButton: {
    flex: 1,
    borderRadius: 5,
    backgroundColor: '#111113',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    userSelect: 'none',
  },
  slotButtonVertical: {
    flex: 1,
    width: '100%',
    borderRadius: 12,
  },
  slotCountdown: {
    borderColor: '#ff9f0a',
    backgroundColor: '#1f180b',
  },
  slotRecording: {
    borderColor: '#ff3b30',
    backgroundColor: '#1c1012',
  },
  slotPlaying: {
    borderColor: '#15ff00',
    backgroundColor: 'rgba(21, 255, 0, 0.12)',
  },
  slotMuted: {
    borderColor: 'rgba(255, 255, 255, 0.25)',
    backgroundColor: '#18181b',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 59, 48, 0.35)',
  },
  slotContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#52525b',
  },
  dotCountdown: {
    backgroundColor: '#ff9f0a',
  },
  dotRecording: {
    backgroundColor: '#ff3b30',
  },
  dotPlaying: {
    backgroundColor: '#15ff00',
  },
  dotMuted: {
    backgroundColor: '#a1a1aa',
  },
  slotLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: '#a1a1aa',
  },
  slotLabelCountdown: {
    color: '#ff9f0a',
  },
  slotLabelRecording: {
    color: '#ffffff',
  },
  slotLabelPlaying: {
    color: '#ffffff',
  },
});
