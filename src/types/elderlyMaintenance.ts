// src/types/elderlyMaintenance.ts
export type RepeatCadence = 'daily' | 'weekly' | 'once';

export interface MaintenanceScheduleItem {
  id: string;
  label: string;
  dosageOrNote: string;
  hour: number;
  minute: number;
  cadence: RepeatCadence;
  daysOfWeek: number[]; // 0 (Sun) - 6 (Sat), used when cadence === 'weekly'
  enabled: boolean;
  soundAlarm: boolean;
  lastTakenAt: number | null;
  notificationIds: string[];
}

export interface MaintenanceLogEntry {
  id: string;
  scheduleId: string;
  label: string;
  takenAt: number;
  scheduledFor: number;
}

export const DEFAULT_ELDERLY_SCHEDULES: MaintenanceScheduleItem[] = [
  {
    id: 'maint-morning-meds',
    label: 'Morning maintenance medicine',
    dosageOrNote: 'Take with a full glass of water',
    hour: 8,
    minute: 0,
    cadence: 'daily',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    soundAlarm: true,
    lastTakenAt: null,
    notificationIds: [],
  },
  {
    id: 'maint-water',
    label: 'Drink water',
    dosageOrNote: 'One glass',
    hour: 10,
    minute: 30,
    cadence: 'daily',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    soundAlarm: false,
    lastTakenAt: null,
    notificationIds: [],
  },
  {
    id: 'maint-evening-meds',
    label: 'Evening maintenance medicine',
    dosageOrNote: 'After dinner',
    hour: 19,
    minute: 30,
    cadence: 'daily',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    enabled: true,
    soundAlarm: true,
    lastTakenAt: null,
    notificationIds: [],
  },
];