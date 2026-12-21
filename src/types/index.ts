export type ReminderCategory =
  | 'Receipt'
  | 'Warranty'
  | 'Expiry'
  | 'Parking'
  | 'Note';

export const REMINDER_CATEGORIES: ReminderCategory[] = [
  'Receipt',
  'Warranty',
  'Expiry',
  'Parking',
  'Note',
];

export type HomeFilter = 'All' | 'Expiring Soon' | ReminderCategory;

export const HOME_FILTERS: HomeFilter[] = [
  'All',
  'Expiring Soon',
  'Receipt',
  'Warranty',
  'Expiry',
  'Parking',
  'Note',
];

export interface Reminder {
  id: number;
  title: string;
  category: ReminderCategory;
  imagePath: string | null;
  dueDateMillis: number;
  remindTimeMillis: number;
  notifyEnabled: boolean;
  isDone: boolean;
  notificationId: string | null;
  createdAt: number;
}

export interface GreetingSettings {
  displayName: string;
  lateNight: string;      // 00:00 - 03:59
  earlyMorning: string;   // 04:00 - 05:59
  morning: string;        // 06:00 - 11:59
  afternoon: string;      // 12:00 - 17:59
  evening: string;        // 18:00 - 23:59
}

export const DEFAULT_GREETINGS: GreetingSettings = {
  displayName: '',
  lateNight: 'Late up night?',
  earlyMorning: 'Early in the morning',
  morning: 'Good morning',
  afternoon: 'Good afternoon',
  evening: 'Good evening',
};
