// src/utils/maintenanceService.ts
import * as FS from 'expo-file-system';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDatabase } from '../data/database';
import { GreetingSettings, Reminder } from '../types';
import { deleteImageFromVault } from './fileStorage';

const VAULT_DIR = `${FS.documentDirectory}kept_images/`;

export interface VaultDiagnostics {
  totalReminders: number;
  completedCount: number;
  imageCount: number;
  imageBytes: number;
  orphanedImageCount: number;
  dbBytes: number;
  scheduledNotificationsCount: number;
}

export async function getVaultDiagnostics(reminders: Reminder[]): Promise<VaultDiagnostics> {
  const referenced = new Set(
    reminders.map((r) => r.imagePath).filter((p): p is string => Boolean(p))
  );

  let imageCount = 0;
  let imageBytes = 0;
  let orphanedImageCount = 0;

  try {
    const dirInfo = await FS.getInfoAsync(VAULT_DIR);
    if (dirInfo.exists) {
      const files = await FS.readDirectoryAsync(VAULT_DIR);
      for (const file of files) {
        const uri = `${VAULT_DIR}${file}`;
        const info = await FS.getInfoAsync(uri);
        if (info.exists && !info.isDirectory) {
          imageCount += 1;
          imageBytes += info.size ?? 0;
          if (!referenced.has(uri)) {
            orphanedImageCount += 1;
          }
        }
      }
    }
  } catch {
    // Ignore directory read errors
  }

  let dbBytes = 0;
  try {
    const dbUri = `${FS.documentDirectory}SQLite/kept_vault.db`;
    const dbInfo = await FS.getInfoAsync(dbUri);
    if (dbInfo.exists && !dbInfo.isDirectory) {
      dbBytes = dbInfo.size ?? 0;
    }
  } catch {
    // Ignore DB file stats errors
  }

  let scheduledNotificationsCount = 0;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    scheduledNotificationsCount = scheduled.length;
  } catch {
    // Ignore notification query errors
  }

  return {
    totalReminders: reminders.length,
    completedCount: reminders.filter((r) => r.isDone).length,
    imageCount,
    imageBytes,
    orphanedImageCount,
    dbBytes,
    scheduledNotificationsCount,
  };
}

export async function cleanupOrphanedImages(): Promise<string> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ imagePath: string | null }>(
    'SELECT imagePath FROM reminders WHERE imagePath IS NOT NULL'
  );
  const activePaths = new Set(rows.map((r) => r.imagePath).filter(Boolean));

  const dirInfo = await FS.getInfoAsync(VAULT_DIR);
  if (!dirInfo.exists) {
    return 'No orphaned images found.';
  }

  const files = await FS.readDirectoryAsync(VAULT_DIR);
  let removed = 0;
  for (const file of files) {
    const uri = `${VAULT_DIR}${file}`;
    if (!activePaths.has(uri)) {
      await FS.deleteAsync(uri, { idempotent: true });
      removed += 1;
    }
  }

  return removed === 0
    ? 'Vault storage is already clean.'
    : `Removed ${removed} orphaned ${removed === 1 ? 'file' : 'files'}.`;
}

export async function optimizeDatabase(): Promise<string> {
  const db = await getDatabase();
  await db.execAsync('PRAGMA wal_checkpoint(TRUNCATE); VACUUM;');
  return 'SQLite WAL journal checkpointed and database compacted.';
}

export async function purgeCompletedReminders(reminders: Reminder[]): Promise<string> {
  const completed = reminders.filter((r) => r.isDone);
  if (completed.length === 0) {
    return 'No completed reminders to remove.';
  }

  const db = await getDatabase();
  for (const item of completed) {
    if (item.notificationId) {
      await Notifications.cancelScheduledNotificationAsync(item.notificationId).catch(() => {});
    }
    await deleteImageFromVault(item.imagePath);
    await db.runAsync('DELETE FROM reminders WHERE id = ?', item.id);
  }

  return `Removed ${completed.length} completed ${completed.length === 1 ? 'reminder' : 'reminders'}.`;
}

export async function exportVaultJson(
  reminders: Reminder[],
  greetings: GreetingSettings
): Promise<string> {
  const snapshot = {
    app: 'Kept',
    exportedAt: new Date().toISOString(),
    offlineOnly: true,
    greetings,
    reminders: reminders.map(({ notificationId: _nid, ...rest }) => rest),
  };
  return JSON.stringify(snapshot, null, 2);
}

export async function wipeAllVaultData(): Promise<string> {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
  const db = await getDatabase();
  await db.execAsync('DELETE FROM reminders; PRAGMA wal_checkpoint(TRUNCATE); VACUUM;');

  const dirInfo = await FS.getInfoAsync(VAULT_DIR);
  if (dirInfo.exists) {
    await FS.deleteAsync(VAULT_DIR, { idempotent: true });
  }

  await AsyncStorage.multiRemove(['@kept_theme_mode', '@kept_greetings_v1']);
  return 'All local reminders, images, greetings, and theme settings were cleared.';
}