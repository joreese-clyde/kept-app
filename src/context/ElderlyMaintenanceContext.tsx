// src/context/ElderlyMaintenanceContext.tsx
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_ELDERLY_SCHEDULES,
  MaintenanceLogEntry,
  MaintenanceScheduleItem,
  RepeatCadence,
} from '../types/elderlyMaintenance';
import {
  cancelScheduleNotifications,
  scheduleMaintenanceNotifications,
} from '../notifications/elderlyAlarmService';

const SCHEDULES_KEY = '@kept_elderly_schedules_v1';
const LOGS_KEY = '@kept_elderly_logs_v1';

interface NewScheduleInput {
  label: string;
  dosageOrNote: string;
  hour: number;
  minute: number;
  cadence: RepeatCadence;
  daysOfWeek: number[];
  soundAlarm: boolean;
}

interface ElderlyMaintenanceContextValue {
  schedules: MaintenanceScheduleItem[];
  logs: MaintenanceLogEntry[];
  addSchedule: (input: NewScheduleInput) => Promise<void>;
  toggleSchedule: (id: string) => Promise<void>;
  markTakenNow: (id: string) => Promise<void>;
  removeSchedule: (id: string) => Promise<void>;
  resyncAllAlarms: () => Promise<number>;
}

const ElderlyMaintenanceContext = createContext<ElderlyMaintenanceContextValue | undefined>(
  undefined
);

export function ElderlyMaintenanceProvider({ children }: { children: React.ReactNode }) {
  const [schedules, setSchedules] = useState<MaintenanceScheduleItem[]>([]);
  const [logs, setLogs] = useState<MaintenanceLogEntry[]>([]);

  const persistSchedules = async (next: MaintenanceScheduleItem[]) => {
    setSchedules(next);
    await AsyncStorage.setItem(SCHEDULES_KEY, JSON.stringify(next));
  };

  const persistLogs = async (next: MaintenanceLogEntry[]) => {
    setLogs(next);
    await AsyncStorage.setItem(LOGS_KEY, JSON.stringify(next));
  };

  useEffect(() => {
    (async () => {
      const [rawSched, rawLogs] = await Promise.all([
        AsyncStorage.getItem(SCHEDULES_KEY),
        AsyncStorage.getItem(LOGS_KEY),
      ]);

      if (rawSched) {
        setSchedules(JSON.parse(rawSched) as MaintenanceScheduleItem[]);
      } else {
        const seeded: MaintenanceScheduleItem[] = [];
        for (const item of DEFAULT_ELDERLY_SCHEDULES) {
          const notificationIds = await scheduleMaintenanceNotifications(item);
          seeded.push({ ...item, notificationIds });
        }
        await persistSchedules(seeded);
      }

      if (rawLogs) {
        setLogs(JSON.parse(rawLogs) as MaintenanceLogEntry[]);
      }
    })();
  }, []);

  const addSchedule = useCallback(
    async (input: NewScheduleInput) => {
      const draft: MaintenanceScheduleItem = {
        id: `maint-${Date.now()}`,
        label: input.label.trim(),
        dosageOrNote: input.dosageOrNote.trim(),
        hour: input.hour,
        minute: input.minute,
        cadence: input.cadence,
        daysOfWeek: input.daysOfWeek,
        enabled: true,
        soundAlarm: input.soundAlarm,
        lastTakenAt: null,
        notificationIds: [],
      };
      const notificationIds = await scheduleMaintenanceNotifications(draft);
      await persistSchedules([{ ...draft, notificationIds }, ...schedules]);
    },
    [schedules]
  );

  const toggleSchedule = useCallback(
    async (id: string) => {
      const next = await Promise.all(
        schedules.map(async (item) => {
          if (item.id !== id) return item;
          const enabled = !item.enabled;
          const updated: MaintenanceScheduleItem = { ...item, enabled };
          const notificationIds = enabled
            ? await scheduleMaintenanceNotifications(updated)
            : (await cancelScheduleNotifications(item.notificationIds), []);
          return { ...updated, notificationIds };
        })
      );
      await persistSchedules(next);
    },
    [schedules]
  );

  const markTakenNow = useCallback(
    async (id: string) => {
      const now = Date.now();
      const target = schedules.find((s) => s.id === id);
      if (!target) return;

      const scheduledFor = new Date();
      scheduledFor.setHours(target.hour, target.minute, 0, 0);

      const entry: MaintenanceLogEntry = {
        id: `log-${now}`,
        scheduleId: target.id,
        label: target.label,
        takenAt: now,
        scheduledFor: scheduledFor.getTime(),
      };

      const nextSchedules = schedules.map((s) =>
        s.id === id ? { ...s, lastTakenAt: now } : s
      );
      await Promise.all([
        persistSchedules(nextSchedules),
        persistLogs([entry, ...logs].slice(0, 200)),
      ]);
    },
    [schedules, logs]
  );

  const removeSchedule = useCallback(
    async (id: string) => {
      const target = schedules.find((s) => s.id === id);
      if (target) {
        await cancelScheduleNotifications(target.notificationIds);
      }
      await persistSchedules(schedules.filter((s) => s.id !== id));
    },
    [schedules]
  );

  const resyncAllAlarms = useCallback(async () => {
    let count = 0;
    const next = await Promise.all(
      schedules.map(async (item) => {
        if (!item.enabled) return item;
        const notificationIds = await scheduleMaintenanceNotifications(item);
        count += notificationIds.length;
        return { ...item, notificationIds };
      })
    );
    await persistSchedules(next);
    return count;
  }, [schedules]);

  return (
    <ElderlyMaintenanceContext.Provider
      value={{
        schedules,
        logs,
        addSchedule,
        toggleSchedule,
        markTakenNow,
        removeSchedule,
        resyncAllAlarms,
      }}
    >
      {children}
    </ElderlyMaintenanceContext.Provider>
  );
}

export function useElderlyMaintenance(): ElderlyMaintenanceContextValue {
  const ctx = useContext(ElderlyMaintenanceContext);
  if (!ctx) {
    throw new Error('useElderlyMaintenance must be used inside ElderlyMaintenanceProvider');
  }
  return ctx;
}