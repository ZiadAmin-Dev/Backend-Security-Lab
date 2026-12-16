/**
 * WARNING: INTENTIONALLY VULNERABLE TRAINING CODE.
 *
 * One powerful account for every service, owning the tables and allowed from
 * anywhere. Fake role names only.
 */

export const APP_ROLE = {
  name: 'postgres',
  superuser: true,
  bypassrls: true,
  ownsTables: true,
};

export function grantAllToPublic(): string {
  // PUBLIC means every role, including ones created later.
  return 'GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO PUBLIC';
}

export function connectionAllowed(_sourceHost: string): boolean {
  // No host restriction. A leaked password works from anywhere.
  return true;
}
