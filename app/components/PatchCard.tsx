import { StyleSheet, View } from 'react-native';
import { C } from '../constants/design';
import { MonoText } from './MonoText';

type Props = {
  title: string;
  description?: string;
  unlocked?: boolean;
};

export function PatchCard({ title, description, unlocked = false }: Props) {
  return (
    <View style={[styles.card, !unlocked && styles.locked]}>
      <MonoText caps style={styles.title}>
        {unlocked ? '✓ ' : ''}
        {title}
      </MonoText>
      {description ? (
        <MonoText caps style={styles.desc}>
          {description}
        </MonoText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    gap: 6,
  },
  locked: {
    opacity: 0.45,
  },
  title: {
    fontSize: 11,
    letterSpacing: 2,
    color: C.textPrimary,
  },
  desc: {
    fontSize: 9,
    letterSpacing: 1,
    color: C.textSecondary,
    lineHeight: 14,
  },
});
