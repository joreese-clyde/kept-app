// src/screens/ElderlyMaintenanceScreen.tsx
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AlarmClock, ArrowLeft, Check, Plus, RefreshCw, Trash2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useElderlyMaintenance } from '../context/ElderlyMaintenanceContext';
import { openSystemClockAlarm } from '../notifications/elderlyAlarmService';
import { RepeatCadence } from '../types/elderlyMaintenance';

interface Props {
  onBack: () => void;
}

function formatClock(hour: number, minute: number): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function isTakenToday(lastTakenAt: number | null): boolean {
  if (!lastTakenAt) return false;
  const a = new Date(lastTakenAt);
  const b = new Date();
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function ElderlyMaintenanceScreen({ onBack }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    schedules,
    logs,
    addSchedule,
    toggleSchedule,
    markTakenNow,
    removeSchedule,
    resyncAllAlarms,
  } = useElderlyMaintenance();

  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState('');
  const [dosageOrNote, setDosageOrNote] = useState('');
  const [cadence, setCadence] = useState<RepeatCadence>('daily');
  const [soundAlarm, setSoundAlarm] = useState(true);
  const [pickerTime, setPickerTime] = useState(() => {
    const d = new Date();
    d.setHours(8, 0, 0, 0);
    return d;
  });
  const [showPicker, setShowPicker] = useState(false);

  const todayTakenCount = useMemo(
    () => schedules.filter((s) => isTakenToday(s.lastTakenAt)).length,
    [schedules]
  );

  const handleCreate = async () => {
    if (!label.trim()) {
      Alert.alert('Missing name', 'Enter what to maintain, such as medicine or water.');
      return;
    }
    await addSchedule({
      label,
      dosageOrNote,
      hour: pickerTime.getHours(),
      minute: pickerTime.getMinutes(),
      cadence,
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      soundAlarm,
    });
    setLabel('');
    setDosageOrNote('');
    setShowForm(false);
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top + 8 },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Daily Maintenance</Text>
        <TouchableOpacity
          onPress={async () => {
            const total = await resyncAllAlarms();
            Alert.alert('Alarms synced', `${total} active maintenance alarms scheduled.`);
          }}
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <RefreshCw size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            Today: {todayTakenCount} of {schedules.length} completed
          </Text>
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Logs recorded on device: {logs.length}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setShowForm((v) => !v)}
          style={[styles.primaryBtn, { backgroundColor: colors.primaryAction }]}
        >
          <Plus size={22} color={colors.primaryActionText} />
          <Text style={[styles.primaryBtnText, { color: colors.primaryActionText }]}>
            {showForm ? 'Close form' : 'Add maintenance alarm'}
          </Text>
        </TouchableOpacity>

        {showForm && (
          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
            <TextInput
              value={label}
              onChangeText={setLabel}
              placeholder="e.g. Blood pressure pill or drink water"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { backgroundColor: colors.background, borderColor: colors.divider, color: colors.textPrimary },
              ]}
            />
            <TextInput
              value={dosageOrNote}
              onChangeText={setDosageOrNote}
              placeholder="Dose or note (optional)"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { backgroundColor: colors.background, borderColor: colors.divider, color: colors.textPrimary },
              ]}
            />

            <TouchableOpacity
              onPress={() => setShowPicker(true)}
              style={[styles.timeBtn, { backgroundColor: colors.secondarySurface, borderColor: colors.divider }]}
            >
              <AlarmClock size={20} color={colors.textPrimary} />
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                Alarm time: {formatClock(pickerTime.getHours(), pickerTime.getMinutes())}
              </Text>
            </TouchableOpacity>

            {showPicker && (
              <DateTimePicker
                value={pickerTime}
                mode="time"
                onChange={(_, d) => {
                  setShowPicker(Platform.OS === 'ios');
                  if (d) setPickerTime(d);
                }}
              />
            )}

            <View style={styles.cadenceRow}>
              {(['daily', 'weekly', 'once'] as RepeatCadence[]).map((c) => {
                const active = cadence === c;
                return (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setCadence(c)}
                    style={[
                      styles.cadenceChip,
                      { backgroundColor: active ? colors.secondaryAccent : colors.secondarySurface },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? colors.secondaryAccentText : colors.textSecondary },
                      ]}
                    >
                      {c}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.body, { color: colors.textPrimary }]}>Loud alarm channel</Text>
              <Switch
                value={soundAlarm}
                onValueChange={setSoundAlarm}
                trackColor={{ false: colors.secondarySurface, true: colors.secondaryAccent }}
                thumbColor={colors.surface}
              />
            </View>

            <TouchableOpacity
              onPress={handleCreate}
              style={[styles.primaryBtn, { backgroundColor: colors.primaryAction }]}
            >
              <Text style={[styles.primaryBtnText, { color: colors.primaryActionText }]}>
                Save alarm
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {schedules.map((item) => {
          const takenToday = isTakenToday(item.lastTakenAt);
          return (
            <View
              key={item.id}
              style={[styles.itemCard, { backgroundColor: colors.surface, borderColor: colors.divider }]}
            >
              <View style={styles.itemTop}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.itemTime, { color: colors.primaryAction }]}>
                    {formatClock(item.hour, item.minute)}
                  </Text>
                  <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{item.label}</Text>
                  {!!item.dosageOrNote && (
                    <Text style={[styles.body, { color: colors.textSecondary }]}>
                      {item.dosageOrNote}
                    </Text>
                  )}
                </View>
                <Switch
                  value={item.enabled}
                  onValueChange={() => toggleSchedule(item.id)}
                  trackColor={{ false: colors.secondarySurface, true: colors.secondaryAccent }}
                  thumbColor={colors.surface}
                />
              </View>

              <View style={styles.itemActions}>
                <TouchableOpacity
                  onPress={() => markTakenNow(item.id)}
                  style={[
                    styles.doneBtn,
                    { backgroundColor: takenToday ? colors.doneFill : colors.primaryAction },
                  ]}
                >
                  <Check size={20} color={takenToday ? colors.doneText : colors.primaryActionText} />
                  <Text
                    style={[
                      styles.doneBtnText,
                      { color: takenToday ? colors.doneText : colors.primaryActionText },
                    ]}
                  >
                    {takenToday ? 'Taken today' : 'Mark taken'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => openSystemClockAlarm(item)}
                  style={[styles.smallBtn, { backgroundColor: colors.secondarySurface, borderColor: colors.divider }]}
                >
                  <AlarmClock size={20} color={colors.textPrimary} />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => removeSchedule(item.id)}
                  style={[styles.smallBtn, { backgroundColor: colors.urgentFill, borderColor: colors.urgentText }]}
                >
                  <Trash2 size={20} color={colors.urgentText} />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  iconBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 24, fontWeight: '700' },
  content: { paddingHorizontal: 16, paddingBottom: 36, gap: 14 },
  summaryCard: { padding: 16, borderRadius: 16, borderWidth: 1, gap: 4 },
  cardTitle: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: '400' },
  primaryBtn: {
    minHeight: 56,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryBtnText: { fontSize: 17, fontWeight: '600' },
  formCard: { padding: 16, borderRadius: 16, borderWidth: 1, gap: 12 },
  input: { minHeight: 52, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  timeBtn: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  cadenceRow: { flexDirection: 'row', gap: 8 },
  cadenceChip: {
    flex: 1,
    minHeight: 48,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 14, fontWeight: '600', textTransform: 'capitalize' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  itemCard: { padding: 16, borderRadius: 16, borderWidth: 1, gap: 14 },
  itemTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  itemTime: { fontSize: 22, fontWeight: '700' },
  itemActions: { flexDirection: 'row', gap: 10 },
  doneBtn: {
    flex: 1,
    minHeight: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  doneBtnText: { fontSize: 16, fontWeight: '600' },
  smallBtn: {
    width: 52,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});