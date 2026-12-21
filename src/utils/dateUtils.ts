import { GreetingSettings, Reminder } from '../types';

export function getTimeBasedGreeting(settings: GreetingSettings, now = new Date()): string {
  const hour = now.getHours();
  let base: string;
  if (hour >= 0 && hour <= 3) {
    base = settings.lateNight;
  } else if (hour >= 4 && hour <= 5) {
    base = settings.earlyMorning;
  } else if (hour >= 6 && hour <= 11) {
    base = settings.morning;
  } else if (hour >= 12 && hour <= 17) {
    base = settings.afternoon;
  } else {
    base = settings.evening;
  }

  const trimmedName = settings.displayName.trim();
  return trimmedName ? `${base}, ${trimmedName}` : base;
}

export function isSameDay(aMillis: number, bMillis: number): boolean {
  const a = new Date(aMillis);
  const b = new Date(bMillis);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function startOfDay(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function getWeekDays(anchorDate = new Date()): Date[] {
  const days: Date[] = [];
  const start = new Date(anchorDate);
  start.setDate(start.getDate() - 2);
  start.setHours(0, 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

export type StatusTone = 'urgent' | 'upcoming' | 'done';

export interface CountdownStatus {
  label: string;
  tone: StatusTone;
}

export function getCountdownStatus(reminder: Reminder): CountdownStatus {
  if (reminder.isDone) {
    return { label: 'Done', tone: 'done' };
  }
  const now = Date.now();
  const diffMs = reminder.dueDateMillis - now;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    const overdueDays = Math.max(1, Math.abs(Math.floor(diffMs / (1000 * 60 * 60 * 24))));
    return { label: overdueDays === 1 ? 'Overdue' : `${overdueDays}d overdue`, tone: 'urgent' };
  }
  if (diffDays <= 0) {
    return { label: 'Due today', tone: 'urgent' };
  }
  if (diffDays <= 3) {
    return { label: diffDays === 1 ? 'Due tomorrow' : `In ${diffDays} days`, tone: 'urgent' };
  }
  return { label: `In ${diffDays} days`, tone: 'upcoming' };
}

export function isExpiringSoon(reminder: Reminder): boolean {
  if (reminder.isDone) return false;
  const diffMs = reminder.dueDateMillis - Date.now();
  const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
  return diffMs <= threeDaysMs;
}

export function formatShortDate(millis: number): string {
  return new Date(millis).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime(millis: number): string {
  return new Date(millis).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateHeader(millis: number): string {
  const today = new Date();
  const target = new Date(millis);
  if (isSameDay(today.getTime(), target.getTime())) {
    return 'Today';
  }
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (isSameDay(tomorrow.getTime(), target.getTime())) {
    return 'Tomorrow';
  }
  return target.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}
