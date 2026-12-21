// src/notifications/elderlyAlarmService.ts
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import * as IntentLauncher from 'expo-intent-launcher';
import { MaintenanceScheduleItem } from '../types/elderlyMaintenance';

const CHANNEL_ALARM_ID = 'kept-elderly-alarm';
const CHANNEL_REMINDER_ID = 'kept-elderly-reminder';
const isExpoGo = Constants.appOwnership === 'expo';

export async function ensureElderlyChannels(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  try {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.status !== 'granted') {
      const requested = await Notifications.requestPermissionsAsync();
      if (requested.status !== 'granted') return false;
    }

    await Notifications.setNotificationChannelAsync(CHANNEL_ALARM_ID, {
      name: 'Maintenance Alarms',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 600, 300, 600, 300, 800],
      ...(isExpoGo ? {} : { bypassDnd: true }),
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });

    await Notifications.setNotificationChannelAsync(CHANNEL_REMINDER_ID, {
      name: 'Maintenance Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 300, 200, 300],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });

    return true;
  } catch {
    return false;
  }
}