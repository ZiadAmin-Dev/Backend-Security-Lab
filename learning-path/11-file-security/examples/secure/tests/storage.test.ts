import { describe, expect, it } from 'vitest';
import { objectKey, storageIsSafe, tempFilesCleaned } from '../src/storage.js';

const policy = {
  outsideWebroot: true,
  publicDirectory: false,
  worldWritable: false,
  executable: false,
  objectStorageKeyFromId: true,
};

/** Storage is a boundary. A public directory with executable files is not one. */
describe('storage and temp files', () => {
  it('requires private, non-executable storage keyed by id', () => {
    expect(storageIsSafe(policy)).toBe(true);
    expect(storageIsSafe({ ...policy, publicDirectory: true })).toBe(false);
    expect(storageIsSafe({ ...policy, outsideWebroot: false })).toBe(false);
    expect(storageIsSafe({ ...policy, executable: true })).toBe(false);
  });

  it('cleans every temp file including failures', () => {
    const created = ['tmp/a', 'tmp/b'];
    expect(tempFilesCleaned(created, ['tmp/a'])).toBe(false);
    expect(tempFilesCleaned(created, ['tmp/a', 'tmp/b'])).toBe(true);
  });

  it('builds object keys from validated ids, not paths', () => {
    expect(objectKey('tenant-a', 'a'.repeat(36))).toBe(`tenant-a/${'a'.repeat(36)}`);
    expect(() => objectKey('../etc', 'a'.repeat(36))).toThrow('Invalid storage key');
  });
});
