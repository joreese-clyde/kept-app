import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';

export function TermsScreen({ onBack }: { onBack: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>Terms of Service</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Local Storage Responsibility</Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Because Kept stores all data solely on your device without cloud sync, uninstalling the app or clearing app storage permanently deletes your saved reminders and photos.
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Device Reminder Behavior</Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Local notifications, calendar events, and clock alarms depend on your device operating system settings, battery optimization rules, and granted permissions.
          </Text>
        </View>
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
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 12 },
  card: { padding: 16, borderRadius: 16, borderWidth: 1, gap: 8 },
});
