import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';

export function PrivacyPolicyScreen({ onBack }: { onBack: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>Privacy Policy</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>100% Offline Vault</Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Kept operates completely offline. The app does not request internet permission, does not connect to external servers, and does not include analytics, advertising, or tracking tools.
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Zero Data Collection</Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Every photo, title, category, due date, custom greeting, and theme preference you create is stored solely on your device inside private app storage and your local database.
          </Text>
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Device Permissions</Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Camera, photo library, notification, calendar, and alarm permissions are used only when you take a photo, pick an image, schedule a local reminder, or tap Add to Calendar / Set Alarm.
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
