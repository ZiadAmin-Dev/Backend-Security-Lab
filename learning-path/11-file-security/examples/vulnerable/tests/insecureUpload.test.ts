import { describe, expect, it } from 'vitest';
import { acceptsAnySize, store } from '../src/insecureUpload.js';

/** The caller chooses the name, the type and the size. */
describe('vulnerable upload (demonstration only)', () => {
  it('uses the client filename as a path', () => {
    expect(store({ filename: '../../app/config.yml', declaredType: 'text/html', bytes: 100 }))
      .toContain('/srv/uploads/../../app/config.yml');
  });

  it('accepts any size', () => {
    expect(acceptsAnySize(5_000_000_000)).toBe(true);
  });
});
