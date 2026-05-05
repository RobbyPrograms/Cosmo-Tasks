import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MonoText } from '../components/MonoText';
import { PixelText } from '../components/PixelText';
import { C } from '../constants/design';
import { useCosmo } from '../providers/CosmoContext';

const ORBITS: { name: string; minRank: number; colors: [string, string] }[] = [
  { name: 'MERCURY', minRank: 1, colors: ['#2a2a5a', '#888780'] },
  { name: 'VENUS', minRank: 2, colors: ['#5a2a1a', '#D85A30'] },
  { name: 'EARTH', minRank: 3, colors: ['#0a2a4a', '#378ADD'] },
  { name: 'MARS', minRank: 4, colors: ['#4a1a0a', '#D85A30'] },
  { name: 'JUPITER', minRank: 5, colors: ['#4a3a0a', '#EF9F27'] },
  { name: 'SATURN+', minRank: 6, colors: ['#2a1a4a', '#888780'] },
];

export function GalaxyMapScreen() {
  const { astronaut } = useCosmo();
  const rank = astronaut?.rank ?? 1;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <PixelText style={styles.title}>GALAXY MAP</PixelText>
        <MonoText caps style={styles.sub}>
          FUEL THRESHOLDS // 500 UNITS / ORBIT
        </MonoText>

        <View style={styles.list}>
          {ORBITS.map((o, i) => {
            const unlocked = rank >= o.minRank;
            return (
              <View key={o.name} style={[styles.row, { marginLeft: (i % 3) * 6 }]}>
                <LinearGradient
                  colors={unlocked ? o.colors : [C.card, C.card]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={[styles.blob, !unlocked && styles.locked]}
                >
                  <MonoText caps style={styles.name}>
                    {o.name}
                  </MonoText>
                  <MonoText caps style={styles.hint}>
                    {unlocked ? 'UNLOCKED' : `RANK ${o.minRank}`}
                  </MonoText>
                </LinearGradient>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  title: {
    fontSize: 36,
    color: C.textPrimary,
    letterSpacing: 4,
  },
  sub: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textSecondary,
    lineHeight: 18,
  },
  list: {
    gap: 10,
    marginTop: 8,
  },
  row: {
    borderRadius: 0,
    overflow: 'hidden',
  },
  blob: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: C.border,
    gap: 6,
  },
  locked: {
    opacity: 0.5,
  },
  name: {
    fontSize: 14,
    letterSpacing: 2,
    color: C.textPrimary,
  },
  hint: {
    fontSize: 9,
    letterSpacing: 2,
    color: C.amber,
  },
});
