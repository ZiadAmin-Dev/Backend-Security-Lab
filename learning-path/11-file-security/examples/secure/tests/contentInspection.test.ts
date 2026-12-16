import { describe, expect, it } from 'vitest';
import {
  detectType,
  matchedDeclaredType,
  pdfHasActiveContent,
  quarantine,
  reencodeMarker,
} from '../src/contentInspection.js';

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);

/** The bytes decide what the file is, not the label that came with it. */
describe('content inspection', () => {
  it('detects signatures and fails closed on the unknown', () => {
    expect(detectType(png)).toBe('png');
    expect(detectType(pdf)).toBe('pdf');
    expect(detectType(new Uint8Array([1, 2, 3]))).toBeNull();
  });

  it('compares detection with the declared type', () => {
    expect(matchedDeclaredType('png', 'image/png')).toBe(true);
    expect(matchedDeclaredType('png', 'text/html')).toBe(false);
    expect(matchedDeclaredType(null, 'image/png')).toBe(false);
  });

  it('looks for PDF active content and re-encodes images', () => {
    expect(pdfHasActiveContent('/JavaScript (alert(1))')).toBe(true);
    expect(pdfHasActiveContent('plain text only')).toBe(false);
    expect(reencodeMarker()).toContain('without metadata');
  });

  it('quarantines rather than serves unknown content', () => {
    expect(quarantine('unknown signature').status).toBe('quarantined');
  });
});
