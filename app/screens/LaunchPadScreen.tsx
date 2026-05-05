import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { FuelBar } from '../components/FuelBar';
import { MissionCard } from '../components/MissionCard';
import { MonoText } from '../components/MonoText';
import { PixelText } from '../components/PixelText';
import { PlanetBadge } from '../components/PlanetBadge';
import { C } from '../constants/design';
import { FONT_MONO } from '../fonts';
import { getRankTitle } from '../lib/xp';
import type { RootStackParamList } from '../navigation/types';
import { useCosmo } from '../providers/CosmoContext';
import type { Mission } from '../types/mission';

function isoToday(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDays(iso: string, delta: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

function formatScheduledDay(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function LaunchPadScreen() {
  const navigation = useNavigation();
  const {
    mode,
    ready,
    astronaut,
    missions,
    completeMission,
    deleteMission,
    selectedDueDate,
    setSelectedDueDate,
    refreshing,
    refresh,
  } = useCosmo();

  const bannerY = useSharedValue(-72);
  const bannerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bannerY.value }],
  }));

  const streakDays = astronaut?.streakDays ?? 0;
  const fuelTotal = astronaut?.fuelTotal ?? 0;
  const callsign = astronaut?.callsign ?? '—';
  const homePlanet = astronaut?.homePlanet ?? 'Mercury';
  const rankTitle = getRankTitle(astronaut?.rank ?? 1);

  useEffect(() => {
    if (streakDays <= 0) return;
    bannerY.value = withSpring(0, { damping: 14, stiffness: 120 });
    const t = setTimeout(() => {
      bannerY.value = withTiming(-72, { duration: 380 });
    }, 2000);
    return () => clearTimeout(t);
  }, [bannerY, streakDays]);

  const openMissionControl = useCallback(
    (mission?: Mission) => {
      const root = navigation.getParent() as NativeStackNavigationProp<RootStackParamList> | undefined;
      root?.navigate('MissionControl', mission ? { missionId: mission.id } : undefined);
    },
    [navigation]
  );

  const onMissionComplete = useCallback(
    async (m: Mission) => {
      if (m.completed_at) return;
      try {
        await completeMission(m);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (e) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert(
          'MISSION FAILED',
          e instanceof Error ? e.message : 'Unable to complete mission.'
        );
      }
    },
    [completeMission]
  );

  const onRequestDelete = useCallback(
    (m: Mission) => {
      Alert.alert('Remove mission', `Delete “${m.title}” from your schedule?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await deleteMission(m.id);
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              } catch (e) {
                Alert.alert('Could not delete', e instanceof Error ? e.message : 'Try again.');
              }
            })();
          },
        },
      ]);
    },
    [deleteMission]
  );

  const remaining = missions.filter((x) => !x.completed_at).length;
  const isToday = selectedDueDate === isoToday();

  if (mode === 'live' && !ready) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.boot}>
          <ActivityIndicator color={C.primary} />
          <MonoText caps style={styles.bootTxt}>
            SYNCING TELEMETRY…
          </MonoText>
        </View>
      </SafeAreaView>
    );
  }

  if (!astronaut) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.boot}>
          <MonoText caps style={styles.bootTxt}>
            NO ASTRONAUT PROFILE
          </MonoText>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {streakDays > 0 ? (
        <Animated.View style={[styles.streakBanner, bannerStyle]}>
          <MonoText caps style={styles.streakTxt}>
            STREAK MAINTAINED // DAY {streakDays}
          </MonoText>
        </Animated.View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.pad}
        showsVerticalScrollIndicator={false}
        refreshControl={
          mode === 'live' ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={C.primary}
              colors={[C.primary]}
            />
          ) : undefined
        }
      >
        <View style={styles.header}>
          <PixelText style={styles.hTitle}>LAUNCH PAD</PixelText>
          <PlanetBadge fuelTotal={fuelTotal} callsign={callsign} />
        </View>

        <MonoText caps style={styles.subLead}>
          Pick a day to see and manage tasks. New missions start on the day you choose in the editor.
        </MonoText>

        <View style={styles.dateStrip}>
          <Pressable
            onPress={() => setSelectedDueDate(addDays(selectedDueDate, -1))}
            style={styles.dateNavBtn}
            accessibilityRole="button"
            accessibilityLabel="Previous day"
          >
            <MonoText style={styles.dateNavGlyph}>←</MonoText>
          </Pressable>
          <Pressable
            onPress={() => setSelectedDueDate(isoToday())}
            style={[styles.dateTodayBtn, isToday && styles.dateTodayBtnOn]}
            accessibilityRole="button"
            accessibilityLabel="Jump to today"
          >
            <MonoText caps style={[styles.dateTodayTxt, isToday && styles.dateTodayTxtOn]}>
              TODAY
            </MonoText>
          </Pressable>
          <View style={styles.dateMid}>
            <MonoText style={styles.dateMain}>{formatScheduledDay(selectedDueDate)}</MonoText>
            <MonoText caps style={styles.dateIso}>
              {selectedDueDate}
            </MonoText>
          </View>
          <Pressable
            onPress={() => setSelectedDueDate(addDays(selectedDueDate, 1))}
            style={styles.dateNavBtn}
            accessibilityRole="button"
            accessibilityLabel="Next day"
          >
            <MonoText style={styles.dateNavGlyph}>→</MonoText>
          </Pressable>
        </View>

        <View style={styles.rankLine}>
          <MonoText caps style={styles.metaSmall}>
            ORBIT: {homePlanet.toUpperCase()} // {rankTitle}
          </MonoText>
        </View>

        <View style={styles.bar}>
          <FuelBar fuelTotal={fuelTotal} />
        </View>

        <MonoText caps style={styles.section}>
          TASKS THIS DAY
        </MonoText>

        {missions.length === 0 ? (
          <MonoText caps style={styles.empty}>
            NO TASKS — ADD ONE WITH THE BUTTON BELOW OR PICK ANOTHER DAY
          </MonoText>
        ) : (
          missions.map((m) => (
            <MissionCard
              key={m.id}
              mission={m}
              onComplete={onMissionComplete}
              onOpen={(miss) => openMissionControl(miss)}
              onRequestDelete={onRequestDelete}
            />
          ))
        )}

        <MonoText caps style={styles.tminus}>
          T-MINUS {remaining} MISSIONS
        </MonoText>

        <Pressable
          style={styles.newBtn}
          onPress={() => openMissionControl()}
          accessibilityRole="button"
        >
          <MonoText caps style={styles.newBtnTxt}>
            + ADD TASK
          </MonoText>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.bg,
  },
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  bootTxt: {
    fontSize: 11,
    letterSpacing: 2,
    color: C.textSecondary,
    textAlign: 'center',
  },
  streakBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: C.card,
    borderBottomWidth: 1,
    borderColor: C.amber,
  },
  streakTxt: {
    textAlign: 'center',
    fontSize: 11,
    letterSpacing: 2,
    color: C.amber,
  },
  pad: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    paddingTop: 8,
    gap: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 4,
  },
  hTitle: {
    fontSize: 36,
    lineHeight: 40,
    color: C.textPrimary,
    flex: 1,
    letterSpacing: 2,
  },
  subLead: {
    fontSize: 10,
    letterSpacing: 1,
    color: C.textSecondary,
    lineHeight: 16,
    marginBottom: 12,
    marginTop: 4,
  },
  dateStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
  },
  dateNavBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  dateNavGlyph: {
    fontSize: 18,
    color: C.primary,
    fontWeight: '700',
  },
  dateTodayBtn: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  dateTodayBtnOn: {
    borderColor: C.amber,
    backgroundColor: C.hover,
  },
  dateTodayTxt: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textSecondary,
  },
  dateTodayTxtOn: {
    color: C.amber,
  },
  dateMid: {
    flex: 1,
    minWidth: 0,
  },
  dateMain: {
    fontFamily: FONT_MONO,
    fontSize: 13,
    color: C.textPrimary,
  },
  dateIso: {
    fontSize: 9,
    letterSpacing: 1,
    color: C.textTertiary,
    marginTop: 2,
  },
  rankLine: {
    marginBottom: 8,
  },
  metaSmall: {
    fontSize: 9,
    letterSpacing: 2,
    color: C.textTertiary,
  },
  bar: {
    marginBottom: 12,
  },
  section: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textSecondary,
    marginTop: 8,
    marginBottom: 4,
  },
  empty: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textTertiary,
    marginVertical: 20,
    textAlign: 'center',
  },
  tminus: {
    fontSize: 11,
    letterSpacing: 2,
    color: C.amber,
    marginTop: 8,
    textAlign: 'center',
  },
  newBtn: {
    marginTop: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: C.primary,
    backgroundColor: C.card,
    alignItems: 'center',
  },
  newBtnTxt: {
    fontSize: 12,
    letterSpacing: 2,
    color: C.primary,
  },
});
