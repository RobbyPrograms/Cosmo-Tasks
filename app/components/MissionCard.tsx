import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { C, CATEGORY_COLORS } from '../constants/design';
import { FONT_MONO } from '../fonts';
import type { Mission } from '../types/mission';
import { CalendarButton } from './CalendarButton';
import { MonoText } from './MonoText';

type Props = {
  mission: Mission;
  onComplete: (mission: Mission) => void | Promise<void>;
  onOpen: (mission: Mission) => void;
  onRequestDelete: (mission: Mission) => void;
};

export function MissionCard({ mission, onComplete, onOpen, onRequestDelete }: Props) {
  const done = Boolean(mission.completed_at);
  const [busy, setBusy] = useState(false);

  const scale = useSharedValue(1);
  const checkScale = useSharedValue(0);
  const checkOp = useSharedValue(0);
  const floatY = useSharedValue(0);
  const floatOp = useSharedValue(0);

  const finishing = useRef(false);
  const suppressOpen = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const runFireComplete = useCallback(async () => {
    try {
      await Promise.resolve(onComplete(mission));
    } catch {
      scale.value = 1;
      checkScale.value = 0;
      checkOp.value = 0;
      floatOp.value = 0;
      floatY.value = 0;
    } finally {
      finishing.current = false;
      setBusy(false);
    }
  }, [checkOp, checkScale, floatOp, floatY, mission, onComplete, scale]);

  const playComplete = useCallback(() => {
    if (done || busy || finishing.current) return;
    suppressOpen.current = true;
    setTimeout(() => {
      suppressOpen.current = false;
    }, 1300);
    finishing.current = true;
    setBusy(true);
    clearTimers();

    scale.value = withSequence(
      withTiming(1.05, { duration: 100, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 100, easing: Easing.inOut(Easing.cubic) })
    );

    timers.current.push(
      setTimeout(() => {
        checkOp.value = withTiming(1, { duration: 120 });
        checkScale.value = withSequence(
          withTiming(1.5, { duration: 140, easing: Easing.out(Easing.cubic) }),
          withSpring(1, { damping: 10, stiffness: 180 })
        );
        floatY.value = 0;
        floatOp.value = 1;
        floatY.value = withTiming(-30, { duration: 800, easing: Easing.out(Easing.cubic) });
        floatOp.value = withSequence(
          withTiming(1, { duration: 200 }),
          withTiming(0, { duration: 600 })
        );
      }, 200)
    );

    timers.current.push(
      setTimeout(() => {
        void runFireComplete();
      }, 1000)
    );
  }, [busy, checkOp, checkScale, done, floatOp, floatY, runFireComplete, scale]);

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    if (done) {
      checkOp.value = 1;
      checkScale.value = 1;
    }
  }, [checkOp, checkScale, done]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const checkStyle = useAnimatedStyle(() => ({
    opacity: checkOp.value,
    transform: [{ scale: checkScale.value }],
  }));

  const floatStyle = useAnimatedStyle(() => ({
    opacity: floatOp.value,
    transform: [{ translateY: floatY.value }],
  }));

  const accent = CATEGORY_COLORS[mission.category];
  const diff = mission.difficulty.toUpperCase();
  const due = mission.due_date;

  const floatLabel = `+${mission.fuel_reward} FUEL`;

  const onCardPress = useCallback(() => {
    if (suppressOpen.current) return;
    onOpen(mission);
  }, [mission, onOpen]);

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onCardPress}
        onLongPress={done ? undefined : playComplete}
        delayLongPress={380}
        style={styles.press}
      >
        <Animated.View style={[styles.card, { borderLeftColor: accent }, cardStyle]}>
          <View style={styles.top}>
            <View style={styles.copy}>
              <MonoText style={styles.title}>{mission.title}</MonoText>
              <MonoText caps style={styles.meta}>
                {mission.category} · {diff} · +{mission.fuel_reward} fuel
              </MonoText>
              <MonoText caps style={styles.metaDue}>
                {due}
                {mission.due_time ? ` · ${mission.due_time}` : ''}
              </MonoText>
            </View>
          </View>

          <CalendarButton mission={mission} />

          {done ? (
            <MonoText caps style={styles.completeBanner}>
              MISSION COMPLETE
            </MonoText>
          ) : (
            <MonoText caps style={styles.hint}>
              TAP EDIT · LONG PRESS COMPLETE
            </MonoText>
          )}

          <View style={styles.overlay} pointerEvents="none">
            <Animated.View style={[styles.checkBubble, checkStyle]}>
              <Text style={styles.checkMark}>✓</Text>
            </Animated.View>
            <Animated.Text style={[styles.floatFuel, floatStyle]}>{floatLabel}</Animated.Text>
          </View>
        </Animated.View>
      </Pressable>

      <View style={styles.actions}>
        <Pressable
          onPress={() => onOpen(mission)}
          style={styles.actionBtn}
          accessibilityRole="button"
          accessibilityLabel="Edit mission"
        >
          <MonoText caps style={styles.actionTxt}>
            EDIT
          </MonoText>
        </Pressable>
        <Pressable
          onPress={() => onRequestDelete(mission)}
          style={styles.actionBtn}
          accessibilityRole="button"
          accessibilityLabel="Delete mission"
        >
          <MonoText caps style={styles.actionTxtDanger}>
            DELETE
          </MonoText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
    gap: 8,
  },
  press: {},
  card: {
    backgroundColor: C.card,
    padding: 14,
    borderLeftWidth: 3,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'visible',
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  copy: {
    flex: 1,
    gap: 8,
  },
  title: {
    fontSize: 13,
    color: C.textPrimary,
    lineHeight: 18,
  },
  meta: {
    fontSize: 9,
    letterSpacing: 1,
    color: C.textSecondary,
    lineHeight: 14,
  },
  metaDue: {
    fontSize: 9,
    letterSpacing: 1,
    color: C.textTertiary,
    lineHeight: 14,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: C.card,
  },
  actionTxt: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.primary,
  },
  actionTxtDanger: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.danger,
  },
  completeBanner: {
    marginTop: 10,
    fontSize: 11,
    letterSpacing: 2,
    color: C.complete,
  },
  hint: {
    marginTop: 6,
    fontSize: 8,
    letterSpacing: 2,
    color: C.textTertiary,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: C.complete,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: C.textPrimary,
  },
  checkMark: {
    fontFamily: FONT_MONO,
    fontSize: 18,
    fontWeight: '700',
    color: C.bg,
  },
  floatFuel: {
    position: 'absolute',
    top: '40%',
    fontFamily: FONT_MONO,
    fontSize: 13,
    letterSpacing: 2,
    fontWeight: '700',
    color: C.amber,
  },
});
