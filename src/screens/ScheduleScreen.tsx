import React, { useMemo } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';
import { useKept } from '../context/KeptContext';
import { formatDateHeader, startOfDay } from '../utils/dateUtils';
import { ReminderCard } from '../components/ReminderCard';
import { Reminder } from '../types';

interface Props {
  onOpenDetail: (id: number) => void;
}

export function ScheduleScreen({ onOpenDetail }: Props) {
  const { colors } = useTheme();
  const { reminders } = useKept();
  const insets = useSafeAreaInsets();

  const sections = useMemo(() => {
    const upcoming = [...reminders].sort((a, b) => a.dueDateMillis - b.dueDateMillis);
    const groups = new Map<number, Reminder[]>();
    for (const item of upcoming) {
      const key = startOfDay(new Date(item.dueDateMillis));
      const existing = groups.get(key) ?? [];
      existing.push(item);
      groups.set(key, existing);
    }
    return Array.from(groups.entries()).map(([dayMillis, data]) => ({
      title: formatDateHeader(dayMillis),
      data,
    }));
  }, [reminders]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>Schedule</Text>
        <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
          Upcoming reminders grouped by date
        </Text>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderSectionHeader={({ section }) => (
          <Text style={[TYPOGRAPHY.cardTitle, styles.sectionHeader, { color: colors.textPrimary }]}>
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <View style={{ marginBottom: 10 }}>
            <ReminderCard reminder={item} onPress={() => onOpenDetail(item.id)} />
          </View>
        )}
        ListEmptyComponent={
          <View style={[styles.emptyBox, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>
              No scheduled items
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              Add a reminder to see it organized by date here.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 2,
  },
  sectionHeader: {
    marginTop: 12,
    marginBottom: 8,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  emptyBox: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
});
