import { describe, expect, it } from 'vitest';
import { bodyHandling, framingDecision, h2DowngradeSafe, type HeaderLine } from '../src/framing.js';

/** Both sides must agree where a request ends. Ambiguity is a rejection. */
describe('request framing', () => {
  it('accepts one unambiguous framing header', () => {
    expect(framingDecision([{ name: 'Content-Length', value: '12' }])).toEqual({ framing: 'length', length: 12 });
    expect(framingDecision([{ name: 'Transfer-Encoding', value: 'chunked' }])).toEqual({ framing: 'chunked' });
    expect(framingDecision([])).toEqual({ framing: 'none' });
  });

  it('rejects CL.TE, TE.CL and duplicate lengths', () => {
    expect(framingDecision([
      { name: 'Content-Length', value: '6' },
      { name: 'Transfer-Encoding', value: 'chunked' },
    ])).toMatchObject({ framing: 'reject', reason: 'Content-Length and Transfer-Encoding together' });
    expect(framingDecision([
      { name: 'Content-Length', value: '6' },
      { name: 'content-length', value: '7' },
    ])).toMatchObject({ framing: 'reject', reason: 'Multiple Content-Length headers' });
    expect(framingDecision([{ name: 'Transfer-Encoding', value: 'gzip, chunked' }]))
      .toEqual({ framing: 'chunked' });
    expect(framingDecision([{ name: 'Transfer-Encoding', value: 'chunked, gzip' }]))
      .toMatchObject({ framing: 'reject' });
  });

  it('rejects obfuscations one parser might ignore', () => {
    const obfuscated: HeaderLine[] = [{ name: 'Transfer-Encoding ', value: 'chunked' }];
    expect(framingDecision(obfuscated)).toMatchObject({ framing: 'reject' });
    expect(framingDecision([{ name: 'Content-Length', value: '6\r\nX: 1' }])).toMatchObject({ framing: 'reject' });
    expect(framingDecision([{ name: ' X-Ignored', value: '1' }])).toMatchObject({ framing: 'reject' });
  });

  it('validates a downgrade from HTTP/2', () => {
    expect(h2DowngradeSafe([{ name: 'content-length', value: '12' }], 12)).toBe(true);
    expect(h2DowngradeSafe([{ name: 'transfer-encoding', value: 'chunked' }], 0)).toBe(false);
    expect(h2DowngradeSafe([{ name: 'content-length', value: '11' }], 12)).toBe(false);
    expect(h2DowngradeSafe([{ name: 'Content-Type', value: 'text/plain' }], 0)).toBe(false);
    expect(h2DowngradeSafe([{ name: 'te', value: 'trailers' }], 0)).toBe(true);
  });

  it('drains bodies and closes on a framing error', () => {
    expect(bodyHandling({ framing: 'length', length: 6 })).toEqual({ readBody: true, closeConnection: false });
    expect(bodyHandling({ framing: 'reject', reason: 'both' })).toEqual({ readBody: false, closeConnection: true });
  });
});
