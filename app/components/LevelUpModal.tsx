import { LinearGradient } from 'expo-linear-gradient';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { SPACE_BG, TEXT_MUTED, TEXT_PRIMARY } from '../constants/theme';

type Props = {
  visible: boolean;
  planetName: string;
  rank: number;
  onDismiss: () => void;
};

export function LevelUpModal({ visible, planetName, rank, onDismiss }: Props) {
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onDismiss}>
      <Animated.View
        entering={FadeIn.duration(220)}
        exiting={FadeOut.duration(180)}
        style={styles.scrim}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
        <Animated.View entering={ZoomIn.duration(360)} style={styles.cardWrap}>
          <LinearGradient
            colors={['#312e81', '#1e1b4b', SPACE_BG]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
          >
            <Text style={styles.kicker}>New home planet</Text>
            <Text style={styles.planet}>{planetName}</Text>
            <Text style={styles.rank}>Rank {rank}</Text>
            <Text style={styles.blurb}>
              Your fuel pushed you into a new orbit. Keep completing missions to push deeper into the
              solar system.
            </Text>
            <Pressable style={styles.cta} onPress={onDismiss}>
              <Text style={styles.ctaText}>Continue exploring</Text>
            </Pressable>
          </LinearGradient>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  cardWrap: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 22,
    overflow: 'hidden',
  },
  card: {
    padding: 22,
    gap: 10,
    borderWidth: 1,
    borderColor: '#4c4c8a',
  },
  kicker: {
    color: TEXT_MUTED,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  planet: {
    color: TEXT_PRIMARY,
    fontSize: 34,
    fontWeight: '900',
    marginTop: 4,
  },
  rank: {
    color: '#c7d2fe',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  blurb: {
    color: TEXT_MUTED,
    fontSize: 15,
    lineHeight: 22,
  },
  cta: {
    marginTop: 10,
    backgroundColor: '#6366f1',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ctaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
});
