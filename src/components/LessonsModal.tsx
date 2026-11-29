import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AudioPlayer, createAudioPlayer } from 'expo-audio';
import { LESSONS, LessonConfig } from '../data/pads';

interface LessonsModalProps {
  visible: boolean;
  onClose: () => void;
}

const NEON_GREEN = '#15ff00';

export function LessonsModal({ visible, onClose }: LessonsModalProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);

  const stopCurrent = () => {
    if (playerRef.current) {
      playerRef.current.pause();
      playerRef.current.remove();
      playerRef.current = null;
    }
    setPlayingId(null);
  };

  useEffect(() => {
    if (!visible) {
      stopCurrent();
    }
    return () => {
      stopCurrent();
    };
  }, [visible]);

  const handleToggleLesson = (lesson: LessonConfig) => {
    if (playingId === lesson.id) {
      stopCurrent();
      return;
    }

    stopCurrent();
    const player = createAudioPlayer(lesson.source);
    playerRef.current = player;
    setPlayingId(lesson.id);
    player.play();
  };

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
            <Text style={styles.title}>Beat Lessons</Text>
            <Text style={styles.subtitle}>
              Original drum-pad.com rhythm previews
            </Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>Done</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {LESSONS.map((lesson) => {
            const isPlaying = playingId === lesson.id;
            return (
              <Pressable
                key={lesson.id}
                onPress={() => handleToggleLesson(lesson)}
                style={[styles.card, isPlaying && styles.cardActive]}
              >
                <View style={styles.cardText}>
                  <Text style={styles.lessonTitle}>{lesson.title}</Text>
                  <Text style={styles.lessonSubtitle}>{lesson.subtitle}</Text>
                </View>
                <View
                  style={[
                    styles.playBadge,
                    isPlaying && styles.playBadgeActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.playBadgeText,
                      isPlaying && styles.playBadgeTextActive,
                    ]}
                  >
                    {isPlaying ? 'STOP' : 'PLAY'}
                  </Text>
                </View>
              </Pressable>
            );
          })}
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.12)',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.8,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#a1a1aa',
    marginTop: 2,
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
    fontSize: 12,
  },
  list: {
    padding: 16,
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 12,
    padding: 14,
    backgroundColor: '#111113',
  },
  cardActive: {
    backgroundColor: '#18181b',
    borderColor: NEON_GREEN,
  },
  cardText: {
    flex: 1,
    marginRight: 12,
  },
  lessonTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  lessonSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#a1a1aa',
    marginTop: 2,
  },
  playBadge: {
    backgroundColor: '#18181b',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  playBadgeActive: {
    backgroundColor: NEON_GREEN,
    borderColor: NEON_GREEN,
  },
  playBadgeText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 11,
    letterSpacing: 0.8,
  },
  playBadgeTextActive: {
    color: '#000000',
  },
});
