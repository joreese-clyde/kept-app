import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { ReminderCategory } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupNotifications(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('kept-reminders', {
      name: 'Kept Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#1F6F5F',
    });
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleReminderNotification(params: {
  reminderId: number;
  title: string;
  category: ReminderCategory;
  dueDateMillis: number;
  remindTimeMillis: number;
}): Promise<string | null> {
  const granted = await requestNotificationPermission();
  if (!granted) return null;

  const target = new Date(params.dueDateMillis);
  const time = new Date(params.remindTimeMillis);
  target.setHours(time.getHours(), time.getMinutes(), 0, 0);

  if (target.getTime() <= Date.now()) {
    return null;
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: params.title,
      body: `Category: ${params.category}`,
      data: { reminderId: params.reminderId },
      color: '#1F6F5F',
    },
    trigger: {
      date: target,
      channelId: 'kept-reminders',
    },
  });
}

export async function cancelReminderNotification(notificationId: string | null): Promise<void> {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Ignore if already fired or cancelled
  }
}
