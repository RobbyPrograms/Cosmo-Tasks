import DateTimePicker from '@react-native-community/datetimepicker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MonoText } from '../components/MonoText';
import { PixelText } from '../components/PixelText';
import { C } from '../constants/design';
import { FONT_MONO } from '../fonts';
import type { RootStackParamList } from '../navigation/types';
import { useCosmo } from '../providers/CosmoContext';
import type { Difficulty } from '../types/mission';
import type { MissionCategory } from '../types/mission';

const CATEGORIES: MissionCategory[] = [
  'Deep Space',
  'Home Base',
  'Orbit Run',
  'Star Chart',
  'Free Float',
];

const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

type Props = NativeStackScreenProps<RootStackParamList, 'MissionControl'>;

function formatHm(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatDayLabel(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function MissionControlScreen({ route, navigation }: Props) {
  const missionId = route.params?.missionId;
  const {
    ready,
    missions,
    createMission,
    updateMission,
    deleteMission,
    selectedDueDate,
    setSelectedDueDate,
  } = useCosmo();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MissionCategory>('Deep Space');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [dueDate, setDueDate] = useState(() => new Date(`${selectedDueDate}T12:00:00`));
  const [useTime, setUseTime] = useState(false);
  const [timeVal, setTimeVal] = useState(() => {
    const d = new Date();
    d.setHours(9, 0, 0, 0);
    return d;
  });
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);
  const [saving, setSaving] = useState(false);

  const editing = useMemo(
    () => (missionId ? missions.find((m) => m.id === missionId) : undefined),
    [missionId, missions]
  );

  useEffect(() => {
    if (!editing) return;
    setTitle(editing.title);
    setCategory(editing.category);
    setDifficulty(editing.difficulty);
    setDueDate(new Date(`${editing.due_date}T12:00:00`));
    const hasTime = Boolean(editing.due_time);
    setUseTime(hasTime);
    if (editing.due_time) {
      const [h, mi] = editing.due_time.slice(0, 5).split(':').map((x) => parseInt(x, 10));
      const t = new Date();
      t.setHours(h, mi, 0, 0);
      setTimeVal(t);
    }
  }, [editing?.id]);

  useEffect(() => {
    if (missionId) return;
    setTitle('');
    setCategory('Deep Space');
    setDifficulty('normal');
    setDueDate(new Date(`${selectedDueDate}T12:00:00`));
    setUseTime(false);
    const t = new Date();
    t.setHours(9, 0, 0, 0);
    setTimeVal(t);
  }, [missionId, selectedDueDate]);

  const onDateChange = (_e: unknown, d?: Date) => {
    if (Platform.OS === 'android') setShowDate(false);
    if (d) setDueDate(d);
  };

  const onTimeChange = (_e: unknown, d?: Date) => {
    if (Platform.OS === 'android') setShowTime(false);
    if (d) setTimeVal(d);
  };

  const onSave = async () => {
    const t = title.trim();
    if (!t) {
      Alert.alert('Mission title', 'Enter a short title for this task.');
      return;
    }
    setSaving(true);
    try {
      const iso = dueDate.toISOString().slice(0, 10);
      const payload = {
        title: t,
        category,
        difficulty,
        due_date: iso,
        due_time: useTime ? formatHm(timeVal) : null,
      };
      if (missionId) {
        await updateMission(missionId, payload);
      } else {
        await createMission(payload);
      }
      setSelectedDueDate(iso);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Could not save', e instanceof Error ? e.message : 'Unexpected error.');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = () => {
    if (!missionId) return;
    Alert.alert('Remove mission', 'This deletes the mission from your schedule.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteMission(missionId);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Could not delete', e instanceof Error ? e.message : 'Unexpected error.');
          }
        },
      },
    ]);
  };

  const invalidEdit = Boolean(missionId && ready && !editing);

  if (invalidEdit) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.box}>
          <MonoText caps style={styles.body}>
            That mission is not on the day you have selected. Close and pick the date it is due on Launch
            Pad.
          </MonoText>
          <Pressable onPress={() => navigation.goBack()} style={styles.close} accessibilityRole="button">
            <MonoText caps style={styles.closeTxt}>
              CLOSE
            </MonoText>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.pad}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <PixelText style={styles.title}>{missionId ? 'EDIT MISSION' : 'NEW MISSION'}</PixelText>
        <MonoText caps style={styles.lead}>
          Set title, type, difficulty, due date, and optional time. Saving jumps the Launch Pad to that
          date.
        </MonoText>

        <MonoText caps style={styles.label}>
          TITLE
        </MonoText>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Review design doc"
          placeholderTextColor={C.textTertiary}
          style={styles.input}
        />

        <MonoText caps style={styles.label}>
          CATEGORY
        </MonoText>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[styles.chip, category === c && styles.chipOn]}
            >
              <MonoText caps style={[styles.chipTxt, category === c && styles.chipTxtOn]}>
                {c}
              </MonoText>
            </Pressable>
          ))}
        </View>

        <MonoText caps style={styles.label}>
          DIFFICULTY (FUEL)
        </MonoText>
        <View style={styles.row}>
          {DIFFICULTIES.map((d) => (
            <Pressable
              key={d}
              onPress={() => setDifficulty(d)}
              style={[styles.diffChip, difficulty === d && styles.diffChipOn]}
            >
              <MonoText caps style={[styles.diffTxt, difficulty === d && styles.diffTxtOn]}>
                {d}
              </MonoText>
            </Pressable>
          ))}
        </View>

        <MonoText caps style={styles.label}>
          DUE DATE
        </MonoText>
        <Pressable onPress={() => setShowDate(true)} style={styles.fieldBtn} accessibilityRole="button">
          <MonoText style={styles.fieldBtnTxt}>{formatDayLabel(dueDate.toISOString().slice(0, 10))}</MonoText>
          <MonoText caps style={styles.fieldBtnHint}>
            TAP TO CHANGE
          </MonoText>
        </Pressable>
        {showDate ? (
          <DateTimePicker
            value={dueDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            themeVariant="dark"
          />
        ) : null}
        {Platform.OS === 'ios' && showDate ? (
          <Pressable onPress={() => setShowDate(false)} style={styles.dismissIos}>
            <MonoText caps style={styles.dismissTxt}>
              DONE
            </MonoText>
          </Pressable>
        ) : null}

        <View style={styles.timeRow}>
          <MonoText caps style={styles.labelFlat}>
            DUE TIME
          </MonoText>
          <Switch
            value={useTime}
            onValueChange={setUseTime}
            trackColor={{ false: C.border, true: C.primary }}
            thumbColor={C.textPrimary}
          />
        </View>
        <MonoText caps style={styles.subHint}>
          Optional — turn on to pick a time of day (stored with the mission).
        </MonoText>

        {useTime ? (
          <>
            <Pressable onPress={() => setShowTime(true)} style={styles.fieldBtn} accessibilityRole="button">
              <MonoText style={styles.fieldBtnTxt}>{formatHm(timeVal)}</MonoText>
              <MonoText caps style={styles.fieldBtnHint}>
                TAP TO CHANGE
              </MonoText>
            </Pressable>
            {showTime ? (
              <DateTimePicker
                value={timeVal}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onTimeChange}
                themeVariant="dark"
              />
            ) : null}
            {Platform.OS === 'ios' && showTime ? (
              <Pressable onPress={() => setShowTime(false)} style={styles.dismissIos}>
                <MonoText caps style={styles.dismissTxt}>
                  DONE
                </MonoText>
              </Pressable>
            ) : null}
          </>
        ) : null}

        <Pressable
          onPress={onSave}
          disabled={saving}
          style={[styles.primaryBtn, saving && styles.primaryBtnOff]}
          accessibilityRole="button"
        >
          {saving ? (
            <ActivityIndicator color={C.bg} />
          ) : (
            <MonoText caps style={styles.primaryTxt}>
              SAVE MISSION
            </MonoText>
          )}
        </Pressable>

        {missionId ? (
          <Pressable onPress={onDelete} style={styles.dangerBtn} accessibilityRole="button">
            <MonoText caps style={styles.dangerTxt}>
              DELETE MISSION
            </MonoText>
          </Pressable>
        ) : null}

        <Pressable onPress={() => navigation.goBack()} style={styles.close} accessibilityRole="button">
          <MonoText caps style={styles.closeTxt}>
            CANCEL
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
  scroll: { flex: 1 },
  box: {
    flex: 1,
    padding: 22,
    gap: 16,
    justifyContent: 'center',
  },
  pad: {
    paddingHorizontal: 22,
    paddingBottom: 40,
    gap: 8,
  },
  title: {
    fontSize: 28,
    color: C.textPrimary,
    letterSpacing: 4,
    marginBottom: 4,
  },
  lead: {
    fontSize: 11,
    letterSpacing: 1,
    color: C.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
  },
  body: {
    fontSize: 12,
    letterSpacing: 1,
    color: C.textSecondary,
    lineHeight: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textTertiary,
    marginTop: 12,
    marginBottom: 6,
  },
  labelFlat: {
    fontSize: 10,
    letterSpacing: 2,
    color: C.textTertiary,
  },
  subHint: {
    fontSize: 9,
    letterSpacing: 1,
    color: C.textTertiary,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONT_MONO,
    fontSize: 14,
    color: C.textPrimary,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: C.card,
  },
  chipOn: {
    borderColor: C.primary,
    backgroundColor: C.hover,
  },
  chipTxt: {
    fontSize: 10,
    letterSpacing: 1,
    color: C.textSecondary,
  },
  chipTxtOn: {
    color: C.primary,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  diffChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: C.card,
  },
  diffChipOn: {
    borderColor: C.amber,
    backgroundColor: C.hover,
  },
  diffTxt: {
    fontSize: 10,
    color: C.textSecondary,
  },
  diffTxtOn: {
    color: C.amber,
  },
  fieldBtn: {
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  fieldBtnTxt: {
    fontFamily: FONT_MONO,
    fontSize: 14,
    color: C.textPrimary,
  },
  fieldBtnHint: {
    marginTop: 4,
    fontSize: 8,
    letterSpacing: 2,
    color: C.textTertiary,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  dismissIos: {
    marginTop: 8,
    alignSelf: 'flex-end',
    paddingVertical: 8,
  },
  dismissTxt: {
    fontSize: 11,
    color: C.primary,
    letterSpacing: 2,
  },
  primaryBtn: {
    marginTop: 24,
    paddingVertical: 16,
    backgroundColor: C.primary,
    alignItems: 'center',
  },
  primaryBtnOff: {
    opacity: 0.6,
  },
  primaryTxt: {
    fontSize: 13,
    letterSpacing: 3,
    color: C.bg,
  },
  dangerBtn: {
    marginTop: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: C.danger,
    alignItems: 'center',
    backgroundColor: C.card,
  },
  dangerTxt: {
    fontSize: 12,
    letterSpacing: 2,
    color: C.danger,
  },
  close: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: C.border,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: C.card,
  },
  closeTxt: {
    fontSize: 12,
    letterSpacing: 2,
    color: C.primary,
  },
});
