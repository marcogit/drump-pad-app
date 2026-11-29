import React from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SOUND_KITS, SoundKit } from '../data/pads';

interface SoundKitModalProps {
  visible: boolean;
  selectedKitId: string;
  onSelectKit: (kit: SoundKit) => void;
  onClose: () => void;
}

const NEON_GREEN = '#15ff00';

export function SoundKitModal({
  visible,
  selectedKitId,
  onSelectKit,
  onClose,
}: SoundKitModalProps) {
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
            <Text style={styles.title}>SOUND KITS</Text>
            <Text style={styles.subtitle}>
              Choose a sound pack & chromatic theme
            </Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>DONE</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {SOUND_KITS.map((kit) => {
            const isSelected = kit.id === selectedKitId;
            return (
              <Pressable
                key={kit.id}
                onPress={() => {
                  onSelectKit(kit);
                  onClose();
                }}
                style={[styles.card, isSelected && styles.cardActive]}
              >
                <View style={styles.cardTop}>
                  <View style={styles.cardText}>
                    <Text style={styles.kitTitle}>{kit.name}</Text>
                    <Text style={styles.kitSubtitle}>{kit.subtitle}</Text>
                  </View>
                  <View
                    style={[styles.badge, isSelected && styles.badgeActive]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        isSelected && styles.badgeTextActive,
                      ]}
                    >
                      {isSelected ? 'ACTIVE' : 'SELECT'}
                    </Text>
                  </View>
                </View>

                {/* Chromatic palette preview */}
                <View style={styles.paletteRow}>
                  {kit.palette.map((rowColors, rIdx) => (
                    <View key={rIdx} style={styles.swatchGroup}>
                      {rowColors.map((color, cIdx) => (
                        <View
                          key={cIdx}
                          style={[styles.swatch, { backgroundColor: color }]}
                        />
                      ))}
                    </View>
                  ))}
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
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 1.5,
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
    fontSize: 11,
    letterSpacing: 0.8,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#111113',
    gap: 14,
  },
  cardActive: {
    backgroundColor: '#18181b',
    borderColor: NEON_GREEN,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardText: {
    flex: 1,
    marginRight: 12,
  },
  kitTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  kitSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#a1a1aa',
    marginTop: 2,
  },
  badge: {
    backgroundColor: '#18181b',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeActive: {
    backgroundColor: NEON_GREEN,
    borderColor: NEON_GREEN,
  },
  badgeText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 0.9,
  },
  badgeTextActive: {
    color: '#000000',
  },
  paletteRow: {
    flexDirection: 'row',
    gap: 6,
  },
  swatchGroup: {
    flex: 1,
    flexDirection: 'row',
    borderRadius: 4,
    overflow: 'hidden',
    height: 14,
  },
  swatch: {
    flex: 1,
  },
});
