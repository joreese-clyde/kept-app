import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image as ImageIcon } from 'lucide-react-native';
import { Reminder } from '../types';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';
import { formatShortDate, getCountdownStatus } from '../utils/dateUtils';

interface Props {
  reminder: Reminder;
  onPress: () => void;
}

export function ReminderCard({ reminder, onPress }: Props) {
  const { colors } = useTheme();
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

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.divider,
        },
      ]}
    >
      {reminder.imagePath ? (
        <Image source={{ uri: reminder.imagePath }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumbPlaceholder, { backgroundColor: colors.secondarySurface }]}>
          <ImageIcon size={22} color={colors.textMuted} />
        </View>
      )}

      <View style={styles.body}>
        <Text
          numberOfLines={1}
          style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}
        >
          {reminder.title}
        </Text>
        <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
          {formatShortDate(reminder.dueDateMillis)}
        </Text>
        <View style={styles.row}>
          <View style={[styles.chip, { backgroundColor: colors.secondarySurface }]}>
            <Text style={[TYPOGRAPHY.chip, { color: colors.textSecondary }]}>
              {reminder.category}
            </Text>
          </View>
          <View
            style={[
              styles.chip,
              {
                backgroundColor: pillBg,
                borderWidth: status.tone === 'urgent' ? 1 : 0,
                borderColor: colors.urgentText,
              },
            ]}
          >
            <Text style={[TYPOGRAPHY.chip, { color: pillText }]}>
              {status.label}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
    minHeight: 88,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  thumbPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
});
