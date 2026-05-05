import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { C } from '../constants/design';
import { MonoText } from './MonoText';
import type { Mission } from '../types/mission';

type Props = {
  mission: Mission;
  /** Mock-only: flip when calendar stub succeeds */
  onScheduled?: () => void;
};

export function CalendarButton({ mission: _mission, onScheduled }: Props) {
  const [scheduled, setScheduled] = useState(false);

  const onPress = () => {
    setScheduled(true);
    onScheduled?.();
  };

  if (scheduled) {
    return (
      <MonoText caps style={styles.scheduled}>
        MISSION SCHEDULED
      </MonoText>
    );
  }

  return (
    <Pressable onPress={onPress} style={styles.hit} accessibilityRole="button">
      <View style={styles.inner}>
        <MonoText caps style={styles.label}>
          ADD TO CALENDAR
        </MonoText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  inner: {
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: C.card,
  },
  label: {
    fontSize: 9,
    color: C.primary,
    letterSpacing: 2,
  },
  scheduled: {
    fontSize: 9,
    letterSpacing: 2,
    color: C.complete,
    marginTop: 8,
  },
});
