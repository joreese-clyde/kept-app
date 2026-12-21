import React from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Pencil,
  Trash2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';
import { useKept } from '../context/KeptContext';
import { formatShortDate, formatTime, getCountdownStatus } from '../utils/dateUtils';
import {
  addReminderToCalendar,
  setDeviceAlarmForReminder,
} from '../utils/deviceIntegrations';

interface Props {
  reminderId: number;
  onBack: () => void;
  onEdit: (id: number) => void;
}

export function ReminderDetailScreen({ reminderId, onBack, onEdit }: Props) {
  const { colors } = useTheme();
  const { reminders, toggleDone, removeReminder } = useKept();
  const insets = useSafeAreaInsets();

  const reminder = reminders.find((r) => r.id === reminderId);

  if (!reminder) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 16 }]}>
        <TouchableOpacity onPress={onBack} style={[styles.iconBtn, { marginLeft: 16, backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={{ padding: 24 }}>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Reminder not found</Text>
        </View>
      </View>
    );
  }

  const status = getCountdownStatus(reminder);
  const pillBg =
    status.tone === 'done'
      ? colors.doneFill
      : status.tone === 'urgent'
      ? colors.urgentFill
      : colors.secondaryAccent;
  const pillText =
    status.tone === 'done'
      ? colors.doneText
      : status.tone === 'urgent'
      ? colors.urgentText
      : colors.secondaryAccentText;

  const confirmDelete = () => {
    Alert.alert('Delete reminder?', 'This also removes the saved image from your device.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeReminder(reminder);
          onBack();
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>Details</Text>
        <TouchableOpacity onPress={() => onEdit(reminder.id)} style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Pencil size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {reminder.imagePath && (
          <Image source={{ uri: reminder.imagePath }} style={styles.photo} resizeMode="cover" />
        )}

        <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>{reminder.title}</Text>
          <View style={styles.badgeRow}>
            <View style={[styles.pill, { backgroundColor: colors.secondarySurface }]}>
              <Text style={[TYPOGRAPHY.chip, { color: colors.textSecondary }]}>{reminder.category}</Text>
            </View>
            <View
              style={[
                styles.pill,
                {
                  backgroundColor: pillBg,
                  borderWidth: status.tone === 'urgent' ? 1 : 0,
                  borderColor: colors.urgentText,
                },
              ]}
            >
              <Text style={[TYPOGRAPHY.chip, { color: pillText }]}>{status.label}</Text>
            </View>
          </View>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Due {formatShortDate(reminder.dueDateMillis)} at {formatTime(reminder.remindTimeMillis)}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => toggleDone(reminder)}
          style={[
            styles.primaryBtn,
            { backgroundColor: reminder.isDone ? colors.doneFill : colors.primaryAction },
          ]}
        >
          <Check size={20} color={reminder.isDone ? colors.doneText : colors.primaryActionText} />
          <Text
            style={[
              TYPOGRAPHY.cardTitle,
              { color: reminder.isDone ? colors.doneText : colors.primaryActionText },
            ]}
          >
            {reminder.isDone ? 'Marked as Done' : 'Mark as Done'}
          </Text>
        </TouchableOpacity>

        <View style={styles.rowBtns}>
          <TouchableOpacity
            onPress={() => addReminderToCalendar(reminder)}
            style={[styles.secondaryBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
          >
            <Calendar size={18} color={colors.primaryAction} />
            <Text style={[TYPOGRAPHY.chip, { color: colors.textPrimary }]}>Add to Calendar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDeviceAlarmForReminder(reminder)}
            style={[styles.secondaryBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
          >
            <Clock size={18} color={colors.primaryAction} />
            <Text style={[TYPOGRAPHY.chip, { color: colors.textPrimary }]}>Set Alarm</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={confirmDelete}
          style={[styles.deleteBtn, { backgroundColor: colors.urgentFill, borderColor: colors.urgentText }]}
        >
          <Trash2 size={18} color={colors.urgentText} />
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.urgentText }]}>Delete reminder</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 14,
  },
  photo: {
    width: '100%',
    height: 260,
    borderRadius: 16,
  },
  infoCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  primaryBtn: {
    minHeight: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  rowBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deleteBtn: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
});
