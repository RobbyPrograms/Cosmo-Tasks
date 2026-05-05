import { StyleSheet, View } from 'react-native';
import { C, RANK_PLANET_COLOR } from '../constants/design';
import { getPlanet, getRank, getRankTitle } from '../lib/xp';
import { MonoText } from './MonoText';

type Props = {
  fuelTotal: number;
  callsign: string;
};

export function PlanetBadge({ fuelTotal, callsign }: Props) {
  const rank = getRank(fuelTotal);
  const tint = RANK_PLANET_COLOR[Math.min(rank, 6)] ?? RANK_PLANET_COLOR[6];
  const title = getRankTitle(rank);
  const planet = getPlanet(rank);

  return (
    <View style={[styles.badge, { borderColor: tint }]}>
      <MonoText caps style={[styles.callsign, { color: tint }]}>
        CALLSIGN {callsign}
      </MonoText>
      <MonoText caps style={styles.rank}>
        RANK: {title}
      </MonoText>
      <MonoText caps style={styles.sub}>
        {planet.toUpperCase()}
      </MonoText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    maxWidth: 200,
    gap: 4,
    borderWidth: 1,
    backgroundColor: C.card,
  },
  callsign: {
    fontSize: 9,
    letterSpacing: 2,
  },
  rank: {
    fontSize: 9,
    letterSpacing: 2,
    color: C.textSecondary,
  },
  sub: {
    fontSize: 8,
    letterSpacing: 2,
    color: C.textTertiary,
  },
});
