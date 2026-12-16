/**
 * The best way to protect data is to not collect it, or to collect less.
 *
 * Classification is not a label for a slide deck. It drives what gets stored,
 * who may read a field, how it is masked in a test database, and when it must
 * be deleted. Every record here is synthetic — no real personal data lives in
 * this stage.
 */

export type Classification = 'public' | 'internal' | 'confidential' | 'restricted';

export interface FieldRule {
  readonly field: string;
  readonly classification: Classification;
  readonly personal: boolean;
}

export function projection(
  record: Readonly<Record<string, unknown>>,
  rules: readonly FieldRule[],
  viewer: Classification,
): Record<string, unknown> {
  const order: readonly Classification[] = ['public', 'internal', 'confidential', 'restricted'];
  const result: Record<string, unknown> = {};
  for (const rule of rules) {
    // Cherry-pick and compare ranks. A new secret column is invisible until
    // somebody deliberately adds a rule — never the other way around.
    if (order.indexOf(rule.classification) <= order.indexOf(viewer)) {
      result[rule.field] = record[rule.field];
    }
  }
  return result;
}

export function mask(value: string, kind: 'email' | 'phone' | 'none'): string {
  // Test data should look realistic enough to exercise code but never be real.
  if (kind === 'email') return value.replace(/^[^@]+/, 'user');
  if (kind === 'phone') return value.replace(/\d/g, (digit, index) => index < 6 ? digit : 'X');
  return value;
}

export function retentionExpired(createdAt: number, now: number, days: number): boolean {
  // Retention is a decision with a date, not "keep until someone complains".
  return now - createdAt > days * 86_400_000;
}

export function looksLikeRealPersonalData(value: string): boolean {
  // A deliberately crude guard for lab fixtures: real-looking emails and long
  // digit sequences do not belong in committed test data.
  return /@[a-z]+\.(com|net|org)/i.test(value) || /\d{9,}/.test(value);
}
