import * as FS from 'expo-file-system';

const VAULT_DIR = `${FS.documentDirectory}kept_images/`;

async function ensureVaultDir() {
  const info = await FS.getInfoAsync(VAULT_DIR);
  if (!info.exists) {
    await FS.makeDirectoryAsync(VAULT_DIR, { intermediates: true });
  }
}

export async function saveImageToPrivateVault(sourceUri: string): Promise<string> {
  await ensureVaultDir();
  if (sourceUri.startsWith(VAULT_DIR)) {
    return sourceUri;
  }
  const ext = sourceUri.split('.').pop()?.split('?')[0] || 'jpg';
  const safeExt = ext.length <= 4 ? ext : 'jpg';
  const dest = `${VAULT_DIR}kept_${Date.now()}.${safeExt}`;
  await FS.copyAsync({ from: sourceUri, to: dest });
  return dest;
}

export async function deleteImageFromVault(imagePath: string | null): Promise<void> {
  if (!imagePath) return;
  try {
    const info = await FS.getInfoAsync(imagePath);
    if (info.exists) {
      await FS.deleteAsync(imagePath, { idempotent: true });
    }
  } catch {
    // Ignore missing file
  }
}
