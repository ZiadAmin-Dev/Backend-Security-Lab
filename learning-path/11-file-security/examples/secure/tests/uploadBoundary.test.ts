import { describe, expect, it } from 'vitest';
import {
  declaredTypeMatches,
  extensionOf,
  isSafeFilename,
  storageNameFor,
  withinSizeLimit,
} from '../src/uploadBoundary.js';

/** A caller controls the filename and the declared type. Nothing else. */
describe('upload boundary', () => {
  it('takes the final extension, not a nice-looking substring', () => {
    expect(extensionOf('photo.jpg')).toBe('jpg');
    expect(extensionOf('photo.jpg.php')).toBe('php');
    expect(isSafeFilename('photo.jpg.php')).toBe(false);
    expect(isSafeFilename('photo.png')).toBe(true);
  });

  it('refuses traversal, NUL, colons and Windows device names', () => {
    expect(isSafeFilename('../config.yml')).toBe(false);
    expect(isSafeFilename('shell.php\u0000.jpg')).toBe(false);
    expect(isSafeFilename('file.txt::$DATA')).toBe(false);
    expect(isSafeFilename('NUL.txt')).toBe(false);
  });

  it('generates a storage name the caller cannot choose', () => {
    const first = storageNameFor('photo.png');
    const second = storageNameFor('photo.png');
    expect(first).not.toBe(second);
    expect(first).toMatch(/^[a-f0-9-]{36}\.png$/);
  });

  it('bounds size and treats declared type as a weak signal', () => {
    expect(withinSizeLimit(100, 1000)).toBe(true);
    expect(withinSizeLimit(1001, 1000)).toBe(false);
    expect(declaredTypeMatches('image/png', 'png')).toBe(true);
    expect(declaredTypeMatches('text/html', 'png')).toBe(false);
  });
});
