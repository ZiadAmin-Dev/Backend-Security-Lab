import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { joinedPath } from '../src/insecurePaths.js';

const base = '/srv/uploads';

/** Strip one traversal, leave the next one, or drop the base entirely. */
describe('vulnerable path handling (demonstration only)', () => {
  it('one removed ../ is not containment', () => {
    const target = joinedPath(base, '../../etc/passwd');
    // It escapes the base — on Windows only one traversal is enough to leave it.
    expect(target.startsWith(path.resolve(base))).toBe(false);
  });

  it('an absolute input discards the base', () => {
    expect(joinedPath(base, '/etc/passwd').includes('uploads')).toBe(false);
  });
});
