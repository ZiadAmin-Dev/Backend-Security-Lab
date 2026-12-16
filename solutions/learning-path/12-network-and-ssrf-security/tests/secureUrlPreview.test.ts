import { describe, expect, it } from 'vitest';
import { previewUrl, type PreviewPolicy, type PreviewRequest } from '../src/secureUrlPreview.js';

const egress = {
  mode: 'allowlist' as const,
  allowedHosts: new Set(['preview.example', 'cdn.example']),
  enforceAtConnect: true,
};
const budget = { timeoutMs: 2_000, maxBytes: 1_000, maxRetries: 2, maxRedirects: 3 };
const policy: PreviewPolicy = { egress, budget, now: 5_000, fixedPath: '/meta' };
const publicDns = { addresses: ['93.184.216.34'], resolvedAt: 1_000 };

function request(overrides: Partial<PreviewRequest> = {}): PreviewRequest {
  return {
    rawUrl: 'https://preview.example/page',
    resolution: publicDns,
    redirectResponses: [{ status: 200 }],
    connectedAddress: '93.184.216.34',
    elapsedMs: 100,
    responseBytes: 0,
    nextChunkBytes: 0,
    tls: { rejectUnauthorized: true, servername: 'preview.example' },
    ...overrides,
  };
}

describe('secure URL preview service', () => {
  it('serves an allowlisted public destination from its pinned address', () => {
    const result = previewUrl(request(), policy);
    expect(result.status).toBe(200);
    expect(result.preview).toContain('https://preview.example:443/meta');
    expect(result.preview).toContain('93.184.216.34');
  });

  it('refuses an alternate IP spelling and a literal metadata address', () => {
    expect(previewUrl(request({ rawUrl: 'http://2130706433/admin' }), policy).status).toBe(403);
    expect(previewUrl(request({ rawUrl: 'https://169.254.169.254/latest/' }), policy).status).toBe(403);
  });

  it('refuses a non-web scheme and a hostname that resolves privately', () => {
    expect(previewUrl(request({ rawUrl: 'file:///etc/passwd' }), policy).status).toBe(400);
    expect(previewUrl(request({ resolution: { addresses: ['10.0.0.5'], resolvedAt: 1_000 } }), policy).status)
      .toBe(403);
  });

  it('revalidates redirects instead of following them verbatim', () => {
    const toMetadata = request({
      redirectResponses: [
        { status: 302, location: 'http://169.254.169.254/latest/', resolution: {
          addresses: ['169.254.169.254'], resolvedAt: 1_000,
        } },
        { status: 200 },
      ],
    });
    expect(previewUrl(toMetadata, policy).status).toBe(403);
    const goodHop = request({
      redirectResponses: [
        { status: 302, location: 'https://cdn.example/next', resolution: {
          addresses: ['93.184.216.35'], resolvedAt: 1_000,
        } },
        { status: 200 },
      ],
      connectedAddress: '93.184.216.35',
      tls: { rejectUnauthorized: true, servername: 'cdn.example' },
    });
    expect(previewUrl(goodHop, policy).status).toBe(200);
  });

  it('refuses a rebinding attempt at connect time', () => {
    expect(previewUrl(request({ connectedAddress: '127.0.0.1' }), policy).status).toBe(403);
  });

  it('keeps TLS verification and the original hostname', () => {
    expect(previewUrl(request({ tls: { rejectUnauthorized: false, servername: 'preview.example' } }), policy).status)
      .toBe(403);
    expect(previewUrl(request({ tls: { rejectUnauthorized: true, servername: 'evil.example' } }), policy).status)
      .toBe(403);
  });

  it('enforces time and size budgets', () => {
    expect(previewUrl(request({ elapsedMs: 3_000 }), policy).status).toBe(408);
    expect(previewUrl(request({ responseBytes: 1_001 }), policy).status).toBe(413);
    expect(previewUrl(request({ nextChunkBytes: 1_001 }), policy).status).toBe(413);
  });

  it('stops a redirect chain that exhausts the hop budget', () => {
    const hops = Array.from({ length: 4 }, () => ({
      status: 302,
      location: 'https://preview.example/loop',
      resolution: publicDns,
    }));
    expect(previewUrl(request({ redirectResponses: [...hops, { status: 200 }] }), policy))
      .toMatchObject({ status: 400, reason: 'Redirect budget exhausted' });
  });

  it('returns a generic denial reason without internal addresses', () => {
    const result = previewUrl(request({ connectedAddress: '10.0.0.5' }), policy);
    expect(result.reason).toBe('Connection skipped address validation');
    expect(result.reason).not.toContain('10.0.0.5');
  });
});
