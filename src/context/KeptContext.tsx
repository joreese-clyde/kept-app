import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_GREETINGS,
  GreetingSettings,
  Reminder,
  ReminderCategory,
} from '../types';
import {
  deleteReminderById,
  getAllReminders,
  insertReminder,
  updateReminder,
} from '../data/database';
import { loadGreetings, resetGreetings, saveGreetings } from '../data/preferences';
import { deleteImageFromVault } from '../utils/fileStorage';
import {
  cancelReminderNotification,
  scheduleReminderNotification,
} from '../notifications/notificationService';

interface SaveReminderInput {
  id?: number;
  title: string;
  category: ReminderCategory;
  imagePath: string | null;
  dueDateMillis: number;
  remindTimeMillis: number;
  notifyEnabled: boolean;
  isDone?: boolean;
}

interface KeptContextValue {
  reminders: Reminder[];
  greetings: GreetingSettings;
  loading: boolean;
  refresh: () => Promise<void>;
  saveReminder: (input: SaveReminderInput) => Promise<number>;
  toggleDone: (reminder: Reminder) => Promise<void>;
  removeReminder: (reminder: Reminder) => Promise<void>;
  updateGreetingSettings: (next: GreetingSettings) => Promise<void>;
  resetGreetingSettings: () => Promise<void>;
}

const KeptContext = createContext<KeptContextValue | undefined>(undefined);

export function KeptProvider({ children }: { children: React.ReactNode }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [greetings, setGreetings] = useState<GreetingSettings>(DEFAULT_GREETINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [list, g] = await Promise.all([getAllReminders(), loadGreetings()]);
    setReminders(list);
    setGreetings(g);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveReminder = useCallback(
    async (input: SaveReminderInput): Promise<number> => {
      if (input.id != null) {
        const existing = reminders.find((r) => r.id === input.id);
        if (existing?.notificationId) {
          await cancelReminderNotification(existing.notificationId);
        }
        let notificationId: string | null = null;
        if (input.notifyEnabled && !(input.isDone ?? existing?.isDone ?? false)) {
          notificationId = await scheduleReminderNotification({
            reminderId: input.id,
            title: input.title,
            category: input.category,
            dueDateMillis: input.dueDateMillis,
            remindTimeMillis: input.remindTimeMillis,
          });
        }
        await updateReminder({
          id: input.id,
          title: input.title,
          category: input.category,
          imagePath: input.imagePath,
          dueDateMillis: input.dueDateMillis,
          remindTimeMillis: input.remindTimeMillis,
          notifyEnabled: input.notifyEnabled,
          isDone: input.isDone ?? existing?.isDone ?? false,
          notificationId,
          createdAt: existing?.createdAt ?? Date.now(),
        });
        await refresh();
        return input.id;
      }

      const newId = await insertReminder({
        title: input.title,
        category: input.category,
        imagePath: input.imagePath,
        dueDateMillis: input.dueDateMillis,
        remindTimeMillis: input.remindTimeMillis,
        notifyEnabled: input.notifyEnabled,
        isDone: false,
        notificationId: null,
      });

      if (input.notifyEnabled) {
        const notificationId = await scheduleReminderNotification({
          reminderId: newId,
          title: input.title,
          category: input.category,
          dueDateMillis: input.dueDateMillis,
          remindTimeMillis: input.remindTimeMillis,
        });
        if (notificationId) {
          await updateReminder({
            id: newId,
            title: input.title,
            category: input.category,
            imagePath: input.imagePath,
            dueDateMillis: input.dueDateMillis,
            remindTimeMillis: input.remindTimeMillis,
            notifyEnabled: input.notifyEnabled,
            isDone: false,
            notificationId,
            createdAt: Date.now(),
          });
        }
      }

      await refresh();
      return newId;
    },
    [reminders, refresh]
  );

  const toggleDone = useCallback(
    async (reminder: Reminder) => {
      const nextDone = !reminder.isDone;
      let notificationId = reminder.notificationId;
      if (nextDone && notificationId) {
        await cancelReminderNotification(notificationId);
        notificationId = null;
      } else if (!nextDone && reminder.notifyEnabled) {
        notificationId = await scheduleReminderNotification({
          reminderId: reminder.id,
          title: reminder.title,
          category: reminder.category,
          dueDateMillis: reminder.dueDateMillis,
          remindTimeMillis: reminder.remindTimeMillis,
        });
      }
      await updateReminder({
        ...reminder,
        isDone: nextDone,
        notificationId,
      });
      await refresh();
    },
    [refresh]
  );

  const removeReminder = useCallback(
    async (reminder: Reminder) => {
      await cancelReminderNotification(reminder.notificationId);
      await deleteImageFromVault(reminder.imagePath);
      await deleteReminderById(reminder.id);
      await refresh();
    },
    [refresh]
  );

  const updateGreetingSettings = useCallback(async (next: GreetingSettings) => {
    setGreetings(next);
    await saveGreetings(next);
  }, []);

  const resetGreetingSettings = useCallback(async () => {
    const defaults = await resetGreetings();
    setGreetings(defaults);
  }, []);

  return (
    <KeptContext.Provider
      value={{
        reminders,
        greetings,
        loading,
        refresh,
        saveReminder,
        toggleDone,
        removeReminder,
        updateGreetingSettings,
        resetGreetingSettings,
      }}
    >
      {children}
    </KeptContext.Provider>
  );
}

export function useKept(): KeptContextValue {
  const ctx = useContext(KeptContext);
  if (!ctx) throw new Error('useKept must be used inside KeptProvider');
  return ctx;
}
