/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * Only the first URL is checked. Every `Location` after that is followed as-is,
 * including a hop to the metadata service or a non-HTTP scheme.
 */

export interface Redirect {
  status: number;
  location?: string;
}

export function followBlindly(firstUrl: string, redirects: readonly Redirect[]): string {
  validateFirstUrl(firstUrl); // the only check, and it never runs again
  let current = firstUrl;
  for (const redirect of redirects) {
    if (redirect.location !== undefined) current = redirect.location;
  }
  return current;
}

function validateFirstUrl(url: string): void {
  if (!url.startsWith('https://trusted.example')) throw new Error('blocked');
}
