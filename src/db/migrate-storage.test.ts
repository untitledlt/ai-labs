import PouchDB from 'pouchdb-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { migrateDatabase, migrateLocalStorage } from './migrate-storage';
import { DEMO_URL } from '../lib/onboarding';

describe('database rename migration', () => {
  let source: PouchDB.Database;
  let target: PouchDB.Database;

  beforeEach(() => {
    source = new PouchDB(`ai-labs-migration-source-${crypto.randomUUID()}`);
    target = new PouchDB(`ai-labs-migration-target-${crypto.randomUUID()}`);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await Promise.all([source.destroy(), target.destroy()]);
  });

  it('preserves records, credentials, revisions, and deletion tombstones without changing the backup', async () => {
    await source.put({ _id: 'record:saved', name: 'Saved prompt', content: '{}' });
    await source.put({ _id: 'provider:personal', serverURL: 'https://my-provider.example/v1', apiKey: 'test-key' });
    await source.put({ _id: 'app-settings', activeProviderId: 'provider:personal', syncEnabled: false });
    const deleted = await source.put({ _id: 'record:deleted', name: 'Deleted prompt' });
    await source.remove(deleted.id, deleted.rev);
    const original = await source.get('record:saved');

    await migrateDatabase(source, target);

    expect(await target.get('record:saved')).toEqual(original);
    expect(await target.get('provider:personal')).toMatchObject({ apiKey: 'test-key', serverURL: 'https://my-provider.example/v1' });
    expect(await target.get('app-settings')).toMatchObject({ activeProviderId: 'provider:personal', syncEnabled: false });
    const deletedRows = await target.allDocs({ keys: ['record:deleted'] });
    expect(deletedRows.rows[0]).toMatchObject({ value: { deleted: true } });
    expect(await source.get('record:saved')).toEqual(original);
  });

  it('updates only the old demo endpoint and never imports the old database again after completion', async () => {
    await source.put({ _id: 'provider:demo', serverURL: 'https://g1.lt/home/api/v1/ai-test', apiKey: 'demo-placeholder' });
    await migrateDatabase(source, target);

    expect(await target.get('provider:demo')).toMatchObject({ serverURL: DEMO_URL, apiKey: 'demo-placeholder' });
    expect(await source.get('provider:demo')).toMatchObject({ serverURL: 'https://g1.lt/home/api/v1/ai-test' });
    const demo = await target.get('provider:demo');
    await target.remove(demo);
    await source.put({ _id: 'record:added-later', name: 'Old app record' });
    await migrateDatabase(source, target);
    await expect(target.get('provider:demo')).rejects.toMatchObject({ status: 404 });
    await expect(target.get('record:added-later')).rejects.toMatchObject({ status: 404 });
  });

  it('allows a failed migration to retry without losing copied records', async () => {
    await source.put({ _id: 'record:saved', name: 'Saved prompt' });
    vi.spyOn(target, 'put').mockRejectedValueOnce(new Error('Storage unavailable'));

    await expect(migrateDatabase(source, target)).rejects.toThrow('Storage unavailable');
    await migrateDatabase(source, target);

    expect(await target.get('record:saved')).toMatchObject({ name: 'Saved prompt' });
  });
});

describe('draft and preference rename migration', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('moves all old preferences and drafts, including empty values, and leaves unrelated storage alone', () => {
    localStorage.setItem('ai-test-agent:last-model', 'test/model');
    localStorage.setItem('ai-test-agent:extract-draft', '{"name":"Draft"}');
    localStorage.setItem('ai-test-agent:last-max-tokens', '');
    localStorage.setItem('other-app:setting', 'keep');

    migrateLocalStorage(localStorage);

    expect(localStorage.getItem('ai-labs:last-model')).toBe('test/model');
    expect(localStorage.getItem('ai-labs:extract-draft')).toBe('{"name":"Draft"}');
    expect(localStorage.getItem('ai-labs:last-max-tokens')).toBe('');
    expect(localStorage.getItem('ai-test-agent:extract-draft')).toBeNull();
    expect(localStorage.getItem('other-app:setting')).toBe('keep');
  });

  it('keeps newer values and does not resurrect cleared drafts on a subsequent startup', () => {
    localStorage.setItem('ai-test-agent:decision-draft', 'old');
    localStorage.setItem('ai-labs:decision-draft', 'new');
    migrateLocalStorage(localStorage);
    expect(localStorage.getItem('ai-labs:decision-draft')).toBe('new');

    localStorage.removeItem('ai-labs:decision-draft');
    migrateLocalStorage(localStorage);
    expect(localStorage.getItem('ai-labs:decision-draft')).toBeNull();
  });

  it('retains the original value when the new value cannot be written', () => {
    localStorage.setItem('ai-test-agent:image-gen-draft', 'keep this draft');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => { throw new Error('Quota exceeded'); });

    expect(() => migrateLocalStorage(localStorage)).toThrow('Quota exceeded');
    expect(localStorage.getItem('ai-test-agent:image-gen-draft')).toBe('keep this draft');
  });
});
