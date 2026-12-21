// src/screens/SettingsScreen.tsx
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  ChevronRight,
  FileText,
  HeartPulse,
  ShieldCheck,
  Smile,
  Wrench,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';
import { ThemeToggleButton } from '../components/ThemeToggleButton';

interface Props {
  onOpenGreetings: () => void;
  onOpenMaintenance: () => void;
  onOpenElderlyMaintenance: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
}

export function SettingsScreen({
  onOpenGreetings,
  onOpenMaintenance,
  onOpenElderlyMaintenance,
  onOpenPrivacy,
  onOpenTerms,
}: Props) {
  const { mode, colors } = useTheme();
  const insets = useSafeAreaInsets();

  const renderRow = (
    title: string,
    subtitle: string,
    Icon: typeof Smile,
    onPress: () => void
  ) => (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.row,
        { backgroundColor: colors.surface, borderColor: colors.divider },
      ]}
    >
      <Icon size={20} color={colors.textSecondary} />
      <View style={{ flex: 1 }}>
        <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>
          {title}
        </Text>
        <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
          {subtitle}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top + 12 },
      ]}
    >
      <View style={styles.header}>
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>
          Settings
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.row,
            { backgroundColor: colors.surface, borderColor: colors.divider },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>
              Appearance
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              {mode === 'dark' ? 'Dark theme active' : 'Light theme active'}
            </Text>
          </View>
          <ThemeToggleButton />
        </View>

        {renderRow(
          'Daily maintenance',
          'Medicine alarms, hydration reminders, and intake log',
          HeartPulse,
          onOpenElderlyMaintenance
        )}

        {renderRow(
          'Vault maintenance',
          'Storage cleanup, SQLite vacuum, backup, and reset',
          Wrench,
          onOpenMaintenance
        )}

        {renderRow(
          'Greetings',
          'Customize time-of-day messages and display name',
          Smile,
          onOpenGreetings
        )}

        {renderRow(
          'Privacy Policy',
          '100% offline storage with zero data collection',
          ShieldCheck,
          onOpenPrivacy
        )}

        {renderRow(
          'Terms of Service',
          'Local storage responsibility and reminder behavior',
          FileText,
          onOpenTerms
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 68,
  },
});