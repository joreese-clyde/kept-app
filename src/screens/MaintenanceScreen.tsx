// src/screens/MaintenanceScreen.tsx
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  BellRing,
  Database,
  Download,
  HardDrive,
  RefreshCw,
  Trash2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { TYPOGRAPHY } from '../theme/typography';
import { useKept } from '../context/KeptContext';
import {
  VaultDiagnostics,
  cleanupOrphanedImages,
  exportVaultJson,
  getVaultDiagnostics,
  optimizeDatabase,
  purgeCompletedReminders,
  wipeAllVaultData,
} from '../utils/maintenanceService';

interface Props {
  onBack: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MaintenanceScreen({ onBack }: Props) {
  const { colors } = useTheme();
  const { reminders, greetings, refresh } = useKept();
  const insets = useSafeAreaInsets();

  const [stats, setStats] = useState<VaultDiagnostics | null>(null);
  const [busy, setBusy] = useState(false);

  const loadStats = useCallback(async () => {
    const diag = await getVaultDiagnostics(reminders);
    setStats(diag);
  }, [reminders]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const runTask = async (label: string, fn: () => Promise<string>) => {
    setBusy(true);
    try {
      const message = await fn();
      await refresh();
      await loadStats();
      Alert.alert(label, message);
    } catch {
      Alert.alert(label, 'Could not complete this maintenance task.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportBackup = async () => {
    setBusy(true);
    try {
      const payload = await exportVaultJson(reminders, greetings);
      await Share.share({
        title: 'Kept Offline Backup',
        message: payload,
      });
    } catch {
      Alert.alert('Backup', 'Unable to open the local share sheet.');
    } finally {
      setBusy(false);
    }
  };

  const confirmPurgeDone = () => {
    Alert.alert(
      'Clear completed items?',
      'Removes reminders marked as Done and deletes their local vault images.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear done',
          style: 'destructive',
          onPress: () => runTask('Completed Cleared', () => purgeCompletedReminders(reminders)),
        },
      ]
    );
  };

  const confirmWipeAll = () => {
    Alert.alert(
      'Reset entire vault?',
      'Permanently deletes all reminders, local images, greetings, and theme settings on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset vault',
          style: 'destructive',
          onPress: () => runTask('Vault Reset', wipeAllVaultData),
        },
      ]
    );
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: insets.top + 8 },
      ]}
    >
      <View style={styles.topBar}>
        <TouchableOpacity
          onPress={onBack}
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <ArrowLeft size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[TYPOGRAPHY.screenTitle, { color: colors.textPrimary }]}>Maintenance</Text>
        <TouchableOpacity
          onPress={loadStats}
          disabled={busy}
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <RefreshCw size={18} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Local Vault Health</Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Reminders: {stats?.totalReminders ?? reminders.length} ({stats?.completedCount ?? 0} done)
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Images in vault: {stats?.imageCount ?? 0} ({formatBytes(stats?.imageBytes ?? 0)})
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            SQLite database: {formatBytes(stats?.dbBytes ?? 0)}
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Orphaned files: {stats?.orphanedImageCount ?? 0}
          </Text>
          <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
            Scheduled notifications: {stats?.scheduledNotificationsCount ?? 0}
          </Text>
        </View>

        <TouchableOpacity
          disabled={busy}
          onPress={() => runTask('Storage Cleanup', cleanupOrphanedImages)}
          style={[styles.actionRow, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <HardDrive size={20} color={colors.primaryAction} />
          <View style={styles.actionText}>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Clean orphaned images</Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              Delete unreferenced image files from private storage
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={busy}
          onPress={() => runTask('Database Optimized', optimizeDatabase)}
          style={[styles.actionRow, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <Database size={20} color={colors.primaryAction} />
          <View style={styles.actionText}>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Optimize SQLite vault</Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              Checkpoint WAL journal and compact database pages
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={busy}
          onPress={() => runTask('Notifications Synced', async () => 'Checked active reminders.')}
          style={[styles.actionRow, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <BellRing size={20} color={colors.primaryAction} />
          <View style={styles.actionText}>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Check local reminders</Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              Refresh notification counts for your vault
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={busy}
          onPress={handleExportBackup}
          style={[styles.actionRow, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <Download size={20} color={colors.primaryAction} />
          <View style={styles.actionText}>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Export JSON snapshot</Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              Share a local text backup of reminders and greetings
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={busy}
          onPress={confirmPurgeDone}
          style={[styles.actionRow, { backgroundColor: colors.surface, borderColor: colors.divider }]}
        >
          <Trash2 size={20} color={colors.urgentText} />
          <View style={styles.actionText}>
            <Text style={[TYPOGRAPHY.cardTitle, { color: colors.textPrimary }]}>Purge completed reminders</Text>
            <Text style={[TYPOGRAPHY.body, { color: colors.textSecondary }]}>
              Remove Done items and reclaim their attached photos
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={busy}
          onPress={confirmWipeAll}
          style={[styles.dangerBtn, { backgroundColor: colors.urgentFill, borderColor: colors.urgentText }]}
        >
          <Trash2 size={18} color={colors.urgentText} />
          <Text style={[TYPOGRAPHY.cardTitle, { color: colors.urgentText }]}>Reset entire local vault</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 12,
  },
  card: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 68,
  },
  actionText: {
    flex: 1,
    gap: 2,
  },
  dangerBtn: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
});