import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { C } from '../constants/design';
import { getFuelToNextRank, getPlanet, getRank } from '../lib/xp';
import { MonoText } from './MonoText';

type Props = {
  fuelTotal: number;
};

export function FuelBar({ fuelTotal }: Props) {
  const rank = getRank(fuelTotal);
  const { fuelInCurrentRank, fuelNeededForNext, fuelPerRank, progress } =
    getFuelToNextRank(fuelTotal);
  const planet = getPlanet(rank);
  const nextPlanet = getPlanet(rank + 1);
  const pct = useSharedValue(progress);

  useEffect(() => {
    pct.value = withTiming(progress, { duration: 600 });
  }, [fuelTotal, pct, progress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${Math.min(100, Math.max(0, pct.value * 100))}%` as `${number}%`,
  }));

  return (
    <View style={styles.wrap}>
      <MonoText caps style={styles.label}>
        FUEL RESERVES // {planet.toUpperCase()} ORBIT
      </MonoText>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, fillStyle]} />
      </View>
      <MonoText caps style={styles.meta}>
        {`${fuelInCurrentRank} / ${fuelPerRank} FUEL >> ${nextPlanet.toUpperCase()} IN ${fuelNeededForNext}`}
      </MonoText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  label: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textTertiary,
  },
  track: {
    height: 8,
    borderRadius: 0,
    backgroundColor: C.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
  },
  fill: {
    height: '100%',
    backgroundColor: C.primary,
  },
  meta: {
    fontSize: 9,
    letterSpacing: 1,
    color: C.textSecondary,
  },
});
