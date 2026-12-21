import * as SQLite from 'expo-sqlite';
import { Reminder, ReminderCategory } from '../types';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync('kept_vault.db');
    await dbInstance.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS reminders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        imagePath TEXT,
        dueDateMillis INTEGER NOT NULL,
        remindTimeMillis INTEGER NOT NULL,
        notifyEnabled INTEGER NOT NULL DEFAULT 1,
        isDone INTEGER NOT NULL DEFAULT 0,
        notificationId TEXT,
        createdAt INTEGER NOT NULL
      );
    `);
  }
  return dbInstance;
}

interface ReminderRow {
  id: number;
  title: string;
  category: string;
  imagePath: string | null;
  dueDateMillis: number;
  remindTimeMillis: number;
  notifyEnabled: number;
  isDone: number;
  notificationId: string | null;
  createdAt: number;
}

function mapRow(row: ReminderRow): Reminder {
  return {
    id: row.id,
    title: row.title,
    category: row.category as ReminderCategory,
    imagePath: row.imagePath,
    dueDateMillis: row.dueDateMillis,
    remindTimeMillis: row.remindTimeMillis,
    notifyEnabled: row.notifyEnabled === 1,
    isDone: row.isDone === 1,
    notificationId: row.notificationId,
    createdAt: row.createdAt,
  };
}

export async function getAllReminders(): Promise<Reminder[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<ReminderRow>(
    'SELECT * FROM reminders ORDER BY isDone ASC, dueDateMillis ASC'
  );
  return rows.map(mapRow);
}

export async function insertReminder(
  input: Omit<Reminder, 'id' | 'createdAt'>
): Promise<number> {
  const db = await getDatabase();
  const createdAt = Date.now();
  const res = await db.runAsync(
    `INSERT INTO reminders
      (title, category, imagePath, dueDateMillis, remindTimeMillis, notifyEnabled, isDone, notificationId, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    input.title,
    input.category,
    input.imagePath,
    input.dueDateMillis,
    input.remindTimeMillis,
    input.notifyEnabled ? 1 : 0,
    input.isDone ? 1 : 0,
    input.notificationId,
    createdAt
  );
  return res.lastInsertRowId;
}

export async function updateReminder(reminder: Reminder): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE reminders SET
      title = ?,
      category = ?,
      imagePath = ?,
      dueDateMillis = ?,
      remindTimeMillis = ?,
      notifyEnabled = ?,
      isDone = ?,
      notificationId = ?
     WHERE id = ?`,
    reminder.title,
    reminder.category,
    reminder.imagePath,
    reminder.dueDateMillis,
    reminder.remindTimeMillis,
    reminder.notifyEnabled ? 1 : 0,
    reminder.isDone ? 1 : 0,
    reminder.notificationId,
    reminder.id
  );
}

export async function deleteReminderById(id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM reminders WHERE id = ?', id);
}
