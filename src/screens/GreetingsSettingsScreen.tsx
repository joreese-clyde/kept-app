import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';
import { useKept } from '../context/KeptContext';
import { DEFAULT_GREETINGS, GreetingSettings } from '../types';

interface Props {
  onBack: () => void;
}

export function GreetingsSettingsScreen({ onBack }: Props) {
  const { colors } = useTheme();
  const { greetings, updateGreetingSettings, resetGreetingSettings } = useKept();
  const insets = useSafeAreaInsets();
  const [form, setForm] = useState<GreetingSettings>(greetings);

  const handleSave = async () => {
    await updateGreetingSettings(form);
    Alert.alert('Saved', 'Your custom greetings are saved on this device.');
    onBack();
  };

  const handleReset = async () => {
    await resetGreetingSettings();
    setForm(DEFAULT_GREETINGS);
  };

  const fields: { key: keyof GreetingSettings; label: string; hint: string }[] = [
    { key: 'displayName', label: 'Display name (optional)', hint: 'Shown after your greeting' },
    { key: 'lateNight', label: '00:00 - 03:59', hint: 'Late night' },
    { key: 'earlyMorning', label: '04:00 - 05:59', hint: 'Early morning' },
    { key: 'morning', label: '06:00 - 11:59', hint: 'Morning' },
    { key: 'afternoon', label: '12:00 - 17:59', hint: 'Afternoon' },
    { key: 'evening', label: '18:00 - 23:59', hint: 'Evening' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>Greetings</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {fields.map((f) => (
          <View key={f.key} style={styles.field}>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>{f.label}</Text>
            <TextInput
              value={form[f.key]}
              onChangeText={(text) => setForm((prev) => ({ ...prev, [f.key]: text }))}
              placeholder={f.hint}
              placeholderTextColor={colors.textMuted}
              style={[
                TYPOGRAPHY.body,
                styles.input,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.divider,
                  color: colors.textPrimary,
                },
              ]}
            />
          </View>
        ))}

        <TouchableOpacity
          onPress={handleSave}
          style={[styles.primaryBtn, { backgroundColor: colors.primaryAction }]}
        >
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.primaryActionText }]}>Save greetings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleReset}
          style={[styles.resetBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <Text style={[TYPOGRAPHY.body, { color: colors.textPrimary }]}>Reset to default</Text>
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
  field: { gap: 6 },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  primaryBtn: {
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  resetBtn: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
