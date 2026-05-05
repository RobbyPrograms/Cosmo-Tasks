import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PatchCard } from '../components/PatchCard';
import { MonoText } from '../components/MonoText';
import { PixelText } from '../components/PixelText';
import { C } from '../constants/design';
import { PATCH_CATALOG } from '../lib/badges';
import { useCosmo } from '../providers/CosmoContext';

export function CrewLogScreen() {
  const { mode, astronaut, patches, signOut } = useCosmo();
  const streakDays = astronaut?.streakDays ?? 0;
  const earned = new Set(patches.map((p) => p.patch_type));

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.pad} showsVerticalScrollIndicator={false}>
        <PixelText style={styles.title}>CREW LOG</PixelText>
        <MonoText caps style={styles.body}>
          PATCHES // TELEMETRY // STREAK VECTORS
        </MonoText>

        <View style={styles.statRow}>
          <View style={styles.statCard}>
            <MonoText caps style={styles.statVal}>
              {streakDays}
            </MonoText>
            <MonoText caps style={styles.statLbl}>
              DAY STREAK
            </MonoText>
          </View>
        </View>

        <MonoText caps style={styles.section}>
          PATCHES
        </MonoText>
        {PATCH_CATALOG.map((p) => (
          <PatchCard
            key={p.type}
            title={p.label}
            description={p.desc}
            unlocked={earned.has(p.type)}
          />
        ))}

        {mode === 'live' ? (
          <Pressable
            style={styles.out}
            onPress={() => void signOut()}
            accessibilityRole="button"
          >
            <MonoText caps style={styles.outTxt}>
              SIGN OUT
            </MonoText>
          </Pressable>
        ) : (
          <MonoText caps style={styles.guestNote}>
            OFFLINE PREVIEW // NO AUTH
          </MonoText>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },
  pad: {
    padding: 20,
    paddingBottom: 40,
    gap: 12,
  },
  title: {
    fontSize: 36,
    color: C.textPrimary,
    letterSpacing: 4,
  },
  body: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textSecondary,
    lineHeight: 18,
  },
  statRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  statVal: {
    fontSize: 28,
    letterSpacing: 2,
    color: C.amber,
  },
  statLbl: {
    fontSize: 9,
    letterSpacing: 2,
    color: C.textSecondary,
  },
  section: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textTertiary,
    marginTop: 12,
    marginBottom: 4,
  },
  out: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 0,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    backgroundColor: C.card,
  },
  outTxt: {
    color: '#E24B4A',
    fontSize: 11,
    letterSpacing: 2,
  },
  guestNote: {
    marginTop: 16,
    fontSize: 9,
    letterSpacing: 2,
    color: C.textTertiary,
    textAlign: 'center',
  },
});
