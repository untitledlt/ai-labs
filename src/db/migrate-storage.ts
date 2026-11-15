import PouchDB from 'pouchdb-browser';
import { db } from './client';
import type { ProviderProfile } from './types';
import { DEMO_URL, isProviderURL } from '../lib/onboarding';

const MIGRATION_ID = '_local/ai-labs-storage-migration';
// Old names are needed only to recover data saved before the rename.
const LEGACY_DATABASE = 'ai-test-agent';
const LEGACY_PREFIX = `${LEGACY_DATABASE}:`;
const LEGACY_DEMO_URL = 'https://g1.lt/home/api/v1/ai-test/';

async function hasMigrated(target: PouchDB.Database): Promise<boolean> {
  try {
    await target.get(MIGRATION_ID);
    return true;
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'status' in error && error.status === 404) return false;
    throw error;
  }
}

/** Copy revision history and tombstones; retain the old database as a backup. */
export async function migrateDatabase(source: PouchDB.Database, target: PouchDB.Database): Promise<void> {
  if (await hasMigrated(target)) return;

  await target.replicate.from(source);
  const providers = await target.allDocs<ProviderProfile>({
    startkey: 'provider:', endkey: 'provider:\ufff0', include_docs: true,
  });
  for (const { doc } of providers.rows) {
    if (doc && isProviderURL(doc.serverURL, LEGACY_DEMO_URL)) {
      await target.put({ ...doc, serverURL: DEMO_URL });
    }
  }
  await target.put({ _id: MIGRATION_ID });
}

/** Move drafts/preferences without overwriting values already saved under the new name. */
export function migrateLocalStorage(storage: Storage): void {
  const legacyKeys = Array.from({ length: storage.length }, (_, index) => storage.key(index))
    .filter((key): key is string => key !== null && key.startsWith(LEGACY_PREFIX));
  for (const key of legacyKeys) {
    const newKey = `ai-labs:${key.slice(LEGACY_PREFIX.length)}`;
    const value = storage.getItem(key);
    if (value !== null && storage.getItem(newKey) === null) storage.setItem(newKey, value);
    storage.removeItem(key);
  }
}

/** Complete before mounting queries or seeding, so an upgrade cannot look like an empty app. */
export async function migrateStorage(): Promise<void> {
  if (!(await hasMigrated(db))) {
    const legacy = new PouchDB(LEGACY_DATABASE);
    try {
      await migrateDatabase(legacy, db);
    } finally {
      await legacy.close();
    }
  }
  try {
    migrateLocalStorage(localStorage);
  } catch {
    // Storage can be unavailable or full. Any value that could not be copied remains in the old key.
  }
}
