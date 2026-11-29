import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { PadConfig } from '../data/pads';

interface DrumPadButtonProps {
  pad: PadConfig;
  size: number;
  showSoundName: boolean;
  onTrigger: (padId: string) => void;
}

const NEON_GREEN = '#15ff00';

export function DrumPadButton({
  pad,
  size,
  showSoundName,
  onTrigger,
}: DrumPadButtonProps) {
  const [pressed, setPressed] = useState(false);
  const outerScale = useRef(new Animated.Value(1)).current;
  const innerScale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    setPressed(true);
    onTrigger(pad.id);

    outerScale.stopAnimation();
    innerScale.stopAnimation();
    outerScale.setValue(1.08);
    innerScale.setValue(0.84);
  };

  const handlePressOut = () => {
    setPressed(false);
    Animated.parallel([
      Animated.timing(outerScale, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(innerScale, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const borderThickness = Math.max(4, Math.round(size * 0.085));
  const outerPadding = Math.max(3, Math.round(size * 0.045));

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={`${pad.keyLabel} - ${pad.name}`}
      style={{ width: size, height: size }}
    >
      <Animated.View
        style={[
          styles.padOutline,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            padding: outerPadding,
            transform: [{ scale: outerScale }],
          },
        ]}
      >
        <Animated.View
          style={[
            styles.padInner,
            {
              borderRadius: size / 2,
              borderWidth: borderThickness,
              backgroundColor: pressed ? NEON_GREEN : '#000000',
              transform: [{ scale: innerScale }],
            },
          ]}
        >
          <Text
            style={[
              styles.keyLabel,
              {
                fontSize: Math.round(size * 0.28),
                color: pressed ? '#000000' : '#ffffff',
              },
            ]}
          >
            {pad.keyLabel}
          </Text>
          {showSoundName && (
            <Text
              numberOfLines={1}
              style={[
                styles.soundName,
                {
                  fontSize: Math.max(8, Math.round(size * 0.115)),
                  color: pressed ? '#000000' : '#b8b8b8',
                },
              ]}
            >
              {pad.name}
            </Text>
          )}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  padOutline: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  padInner: {
    width: '100%',
    height: '100%',
    borderColor: NEON_GREEN,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  keyLabel: {
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  soundName: {
    fontWeight: '700',
    marginTop: 1,
    textAlign: 'center',
  },
});
