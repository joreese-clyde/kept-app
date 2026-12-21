import { Alert, Platform } from 'react-native';
import * as Calendar from 'expo-calendar';
import * as IntentLauncher from 'expo-intent-launcher';
import { Reminder } from '../types';

export async function addReminderToCalendar(reminder: Reminder): Promise<void> {
  try {
    const startDate = new Date(reminder.dueDateMillis);
    const remindTime = new Date(reminder.remindTimeMillis);
    startDate.setHours(remindTime.getHours(), remindTime.getMinutes(), 0, 0);
    const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);

    if (Platform.OS === 'android') {
      await IntentLauncher.startActivityAsync('android.intent.action.INSERT', {
        data: 'content://com.android.calendar/events',
        extra: {
          title: reminder.title,
          description: `Kept reminder — Category: ${reminder.category}`,
          beginTime: startDate.getTime(),
          endTime: endDate.getTime(),
        },
      });
      return;
    }

    const { status } = await Calendar.requestCalendarPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Calendar permission needed', 'Allow calendar access in Settings to add this event.');
      return;
    }
    const defaultCal = await Calendar.getDefaultCalendarAsync();
    await Calendar.createEventAsync(defaultCal.id, {
      title: reminder.title,
      notes: `Kept reminder — Category: ${reminder.category}`,
      startDate,
      endDate,
    });
    Alert.alert('Added to Calendar', `"${reminder.title}" was saved to your calendar.`);
  } catch {
    Alert.alert('Could not open Calendar', 'No calendar app was found or permission was denied.');
  }
}

export async function setDeviceAlarmForReminder(reminder: Reminder): Promise<void> {
  const time = new Date(reminder.remindTimeMillis);
  const hour = time.getHours();
  const minutes = time.getMinutes();

  if (Platform.OS === 'android') {
    try {
      await IntentLauncher.startActivityAsync('android.intent.action.SET_ALARM', {
        extra: {
          'android.intent.extra.alarm.HOUR': hour,
          'android.intent.extra.alarm.MINUTES': minutes,
          'android.intent.extra.alarm.MESSAGE': `${reminder.title} (${reminder.category})`,
          'android.intent.extra.alarm.SKIP_UI': false,
        },
      });
    } catch {
      Alert.alert('Could not open Clock', 'No clock app was available to set the alarm.');
    }
  } else {
    Alert.alert(
      'Set Alarm',
      `iOS does not allow third-party apps to create Clock alarms directly. Please set an alarm for ${hour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} in the Clock app.`
    );
  }
}
