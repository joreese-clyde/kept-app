import React, { useMemo, useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';
import { useKept } from '../context/KeptContext';
import { HOME_FILTERS, HomeFilter } from '../types';
import {
  getTimeBasedGreeting,
  getWeekDays,
  isExpiringSoon,
  isSameDay,
} from '../utils/dateUtils';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { ReminderCard } from '../components/ReminderCard';

interface Props {
  onOpenDetail: (id: number) => void;
}

export function HomeScreen({ onOpenDetail }: Props) {
  const { colors } = useTheme();
  const { reminders, greetings } = useKept();
  const insets = useSafeAreaInsets();

  const weekDays = useMemo(() => getWeekDays(new Date()), []);
  const [selectedDayMillis, setSelectedDayMillis] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<HomeFilter>('All');

  const greetingText = getTimeBasedGreeting(greetings);

  const filtered = useMemo(() => {
    return reminders.filter((item) => {
      if (selectedDayMillis !== null && !isSameDay(item.dueDateMillis, selectedDayMillis)) {
        return false;
      }
      if (query.trim() && !item.title.toLowerCase().includes(query.trim().toLowerCase())) {
        return false;
      }
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Expiring Soon') return isExpiringSoon(item);
      return item.category === activeFilter;
    });
  }, [reminders, selectedDayMillis, query, activeFilter]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>
            {greetingText}
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            {reminders.length} {reminders.length === 1 ? 'item' : 'items'} in your local vault
          </Text>
        </View>
        <ThemeToggleButton />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.weekStrip}
      >
        {weekDays.map((day) => {
          const millis = day.getTime();
          const isSelected = selectedDayMillis !== null && isSameDay(millis, selectedDayMillis);
          const dayLetter = day.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3);
          return (
            <TouchableOpacity
              key={millis}
              onPress={() =>
                setSelectedDayMillis(isSelected ? null : millis)
              }
              style={[
                styles.dayItem,
                {
                  backgroundColor: isSelected ? colors.secondaryAccent : colors.surface,
                  borderColor: isSelected ? colors.secondaryAccent : colors.divider,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.chip,
                  { color: isSelected ? colors.secondaryAccentText : colors.textSecondary },
                ]}
              >
                {dayLetter}
              </Text>
              <Text
                style={[
                  TYPOGRAPHY.cardTitle,
                  { color: isSelected ? colors.secondaryAccentText : colors.textPrimary },
                ]}
              >
                {day.getDate()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.surface, borderColor: colors.divider },
        ]}
      >
        <Search size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search reminders"
          placeholderTextColor={colors.textMuted}
          style={[TYPOGRAPHY.body, styles.searchInput, { color: colors.textPrimary }]}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {HOME_FILTERS.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <TouchableOpacity
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: isActive ? colors.secondaryAccent : colors.secondarySurface,
                },
              ]}
            >
              <Text
                style={[
                  TYPOGRAPHY.chip,
                  { color: isActive ? colors.secondaryAccentText : colors.textSecondary },
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ReminderCard reminder={item} onPress={() => onOpenDetail(item.id)} />
        )}
        ListEmptyComponent={
          <View style={[styles.emptyBox, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>
              No reminders here
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary, textAlign: 'center' }]}>
              Tap the plus button to keep a receipt, warranty, medicine box, parking spot, or note.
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 14,
    gap: 12,
  },
  weekStrip: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 12,
  },
  dayItem: {
    width: 52,
    height: 64,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    paddingHorizontal: 14,
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
  },
  filterRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 12,
  },
  filterChip: {
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 10,
  },
  emptyBox: {
    marginTop: 12,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
});
