import React, { useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ArrowLeft, Camera, Clock, Calendar, Image as ImageIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';
import { useKept } from '../context/KeptContext';
import { REMINDER_CATEGORIES, ReminderCategory } from '../types';
import { saveImageToPrivateVault } from '../utils/fileStorage';
import { formatShortDate, formatTime } from '../utils/dateUtils';
import {
  addReminderToCalendar,
  setDeviceAlarmForReminder,
} from '../utils/deviceIntegrations';

interface Props {
  reminderId?: number;
  onBack: () => void;
  onSaved: (id: number) => void;
}

export function AddEditReminderScreen({ reminderId, onBack, onSaved }: Props) {
  const { colors } = useTheme();
  const { reminders, saveReminder } = useKept();
  const insets = useSafeAreaInsets();

  const existing = reminderId != null ? reminders.find((r) => r.id === reminderId) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<ReminderCategory>(existing?.category ?? 'Receipt');
  const [imagePath, setImagePath] = useState<string | null>(existing?.imagePath ?? null);
  const [dueDate, setDueDate] = useState(new Date(existing?.dueDateMillis ?? Date.now() + 86400000));
  const [remindTime, setRemindTime] = useState(() => {
    if (existing) return new Date(existing.remindTimeMillis);
    const d = new Date();
    d.setHours(9, 0, 0, 0);
    return d;
  });
  const [notifyEnabled, setNotifyEnabled] = useState(existing?.notifyEnabled ?? true);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  const pickImage = async (fromCamera: boolean) => {
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!perm.granted) {
      Alert.alert('Permission required', 'Please allow access to capture or select an image.');
      return;
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });

    if (!result.canceled && result.assets[0]?.uri) {
      const savedPath = await saveImageToPrivateVault(result.assets[0].uri);
      setImagePath(savedPath);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Title needed', 'Please enter a title for this reminder.');
      return;
    }
    setSaving(true);
    try {
      const id = await saveReminder({
        id: existing?.id,
        title: title.trim(),
        category,
        imagePath,
        dueDateMillis: dueDate.getTime(),
        remindTimeMillis: remindTime.getTime(),
        notifyEnabled,
      });
      onSaved(id);
    } finally {
      setSaving(false);
    }
  };

  const previewReminder = {
    id: existing?.id ?? 0,
    title: title.trim() || 'Kept Reminder',
    category,
    imagePath,
    dueDateMillis: dueDate.getTime(),
    remindTimeMillis: remindTime.getTime(),
    notifyEnabled,
    isDone: false,
    notificationId: null,
    createdAt: Date.now(),
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top + 8 }]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>
          {existing ? 'Edit reminder' : 'New reminder'}
        </Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View
          style={[
            styles.dropzone,
            {
              backgroundColor: colors.urgentFill,
              borderColor: colors.urgentText,
            },
          ]}
        >
          {imagePath ? (
            <Image source={{ uri: imagePath }} style={styles.previewImage} />
          ) : (
            <Text style={[TYPOGRAPHY.body, { color: colors.urgentText, textAlign: 'center' }]}>
              Attach a photo of your receipt, warranty, medicine box, or note
            </Text>
          )}
          <View style={styles.dropzoneActions}>
            <TouchableOpacity
              onPress={() => pickImage(true)}
              style={[styles.mediaBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
            >
              <Camera size={18} color={colors.textPrimary} />
              <Text style={[TYPOGRAPHY.chip, { color: colors.textPrimary }]}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => pickImage(false)}
              style={[styles.mediaBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
            >
              <ImageIcon size={18} color={colors.textPrimary} />
              <Text style={[TYPOGRAPHY.chip, { color: colors.textPrimary }]}>Gallery</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Espresso machine warranty"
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

        <View style={styles.fieldGroup}>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {REMINDER_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.catChip,
                    { backgroundColor: active ? colors.secondaryAccent : colors.secondarySurface },
                  ]}
                >
                  <Text
                    style={[
                      TYPOGRAPHY.chip,
                      { color: active ? colors.secondaryAccentText : colors.textSecondary },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.dateRow}>
          <TouchableOpacity
            onPress={() => setShowDatePicker(true)}
            style={[styles.pickerBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
          >
            <Calendar size={18} color={colors.textSecondary} />
            <Text style={[TYPOGRAPHY.body, { color: colors.textPrimary }]}>
              {formatShortDate(dueDate.getTime())}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowTimePicker(true)}
            style={[styles.pickerBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
          >
            <Clock size={18} color={colors.textSecondary} />
            <Text style={[TYPOGRAPHY.body, { color: colors.textPrimary }]}>
              {formatTime(remindTime.getTime())}
            </Text>
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={dueDate}
            mode="date"
            onChange={(_, selected) => {
              setShowDatePicker(Platform.OS === 'ios');
              if (selected) setDueDate(selected);
            }}
          />
        )}
        {showTimePicker && (
          <DateTimePicker
            value={remindTime}
            mode="time"
            onChange={(_, selected) => {
              setShowTimePicker(Platform.OS === 'ios');
              if (selected) setRemindTime(selected);
            }}
          />
        )}

        <View style={[styles.toggleCard, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Text style={[TYPOGRAPHY.body, { color: colors.textPrimary }]}>Local notification</Text>
          <Switch
            value={notifyEnabled}
            onValueChange={setNotifyEnabled}
            trackColor={{ false: colors.secondarySurface, true: colors.secondaryAccent }}
            thumbColor={colors.surface}
          />
        </View>

        <View style={styles.dateRow}>
          <TouchableOpacity
            onPress={() => addReminderToCalendar(previewReminder)}
            style={[styles.pickerBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
          >
            <Calendar size={18} color={colors.primaryAction} />
            <Text style={[TYPOGRAPHY.chip, { color: colors.textPrimary }]}>Add to Calendar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setDeviceAlarmForReminder(previewReminder)}
            style={[styles.pickerBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
          >
            <Clock size={18} color={colors.primaryAction} />
            <Text style={[TYPOGRAPHY.chip, { color: colors.textPrimary }]}>Set Alarm</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[styles.saveBtn, { backgroundColor: colors.primaryAction }]}
        >
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.primaryActionText }]}>
            {saving ? 'Saving...' : 'Save reminder'}
          </Text>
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
    gap: 16,
  },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 12,
  },
  previewImage: {
    width: '100%',
    height: 180,
    borderRadius: 12,
  },
  dropzoneActions: {
    flexDirection: 'row',
    gap: 12,
  },
  mediaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
  },
  fieldGroup: { gap: 8 },
  input: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  chipRow: { gap: 8 },
  catChip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  pickerBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  saveBtn: {
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
});
