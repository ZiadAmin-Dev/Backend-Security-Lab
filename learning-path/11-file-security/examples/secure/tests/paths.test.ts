import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { containedPath, hasWindowsTrap, mappedPath } from '../src/paths.js';

const base = '/srv/uploads';

/** Every test asks whether the resolved path stays inside the base directory. */
describe('path containment', () => {
  it('allows a normal relative path', () => {
    expect(containedPath(base, 'documents/report.pdf')).toBe(path.resolve(base, 'documents/report.pdf'));
  });

  it('refuses traversal and absolute paths', () => {
    expect(() => containedPath(base, '../etc/passwd')).toThrow('escapes');
    expect(() => containedPath(base, '/etc/passwd')).toThrow('escapes');
    expect(() => containedPath(base, '../../etc/passwd')).toThrow('escapes');
  });

  it('names Windows path traps', () => {
    expect(hasWindowsTrap('file.txt::$DATA')).toBe(true);
    expect(hasWindowsTrap('NUL.txt')).toBe(true);
    expect(hasWindowsTrap('..\\config')).toBe(true);
    expect(hasWindowsTrap('report.pdf')).toBe(false);
  });

  it('prefers an opaque id mapped by the server', () => {
    const id = 'a'.repeat(36);
    expect(mappedPath(base, id)).toContain(path.resolve(base));
    expect(() => mappedPath(base, '../../etc')).toThrow('Invalid storage id');
  });
});
