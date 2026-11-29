import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

interface SoundWaveLineProps {
  width: number;
  hitTick: number;
  intensity: number;
}

const BAR_COUNT = 25;
// Symmetric envelope so center bars react strongest, fading to flat edges
const ENVELOPE = Array.from({ length: BAR_COUNT }, (_, i) => {
  const center = (BAR_COUNT - 1) / 2;
  const dist = Math.abs(i - center) / center;
  const wave = Math.cos(dist * Math.PI * 0.5);
  // Add slight alternating variation for an organic waveform look
  const jitter = i % 2 === 0 ? 1 : 0.72;
  return Math.max(0.08, wave * wave * jitter);
});

export function SoundWaveLine({ width, hitTick, intensity }: SoundWaveLineProps) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (hitTick === 0) return;

    const clamped = Math.max(0.15, Math.min(1, intensity));
    pulse.stopAnimation();
    pulse.setValue(clamped);
    Animated.timing(pulse, {
      toValue: 0,
      duration: 240 + Math.round(clamped * 160),
      useNativeDriver: true,
    }).start();
  }, [hitTick, intensity, pulse]);

  const containerOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.16, 0.85],
  });

  return (
    <View style={[styles.wrapper, { width }]}>
      <Animated.View style={[styles.lineRow, { opacity: containerOpacity }]}>
        {ENVELOPE.map((weight, index) => {
          const scaleY = pulse.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 1 + weight * 15],
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.bar,
                {
                  transform: [{ scaleY }],
                },
              ]}
            />
          );
        })}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lineRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
  },
  bar: {
    flex: 1,
    height: 1.5,
    marginHorizontal: 1.5,
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
});
