/**
 * An API inventory is a list of what actually runs, not what the docs claim.
 *
 * The beta host that skipped rate limiting, the debug endpoint left on in
 * production, the old version nobody retired — each is an entry point an
 * attacker can find even though your documentation never mentions it. So the
 * inventory records environment, exposure, version and auth requirements,
 * and the router refuses anything that is not in it.
 *
 * A documented API is not an accurate inventory. Generate yours from code or
 * deployment config, and keep non-production data out of non-production hosts.
 */

export type Environment = 'production' | 'staging' | 'test' | 'development';
export type Exposure = 'public' | 'internal' | 'partners';

export interface EndpointRecord {
  readonly method: string;
  readonly path: string;
  readonly version: number;
  readonly environment: Environment;
  readonly exposure: Exposure;
  readonly deprecated: boolean;
  readonly documented: boolean;
  readonly authRequired: boolean;
  readonly usesProductionData: boolean;
}

export function createInventory(records: readonly EndpointRecord[]) {
  function find(method: string, path: string): EndpointRecord | undefined {
    return records.find((record) => record.method === method && record.path === path);
  }

  function undocumented(): EndpointRecord[] {
    // Deployed but not described. These are the routes nobody reviews.
    return records.filter((record) => !record.documented);
  }

  function deprecatedExposed(): EndpointRecord[] {
    // Old versions often have older, weaker controls. They need a retirement
    // date or the same protections as the current version.
    return records.filter((record) => record.deprecated && record.exposure === 'public');
  }

  function weakOutsideProduction(): EndpointRecord[] {
    // A test host with production data is a production host in disguise.
    return records.filter((record) =>
      record.environment !== 'production' && record.usesProductionData && !record.authRequired);
  }

  function assertRouteAllowed(method: string, path: string): EndpointRecord {
    const record = find(method, path);
    // Unknown and retired routes both answer the same way: no free map of the
    // API surface for someone probing it.
    if (record === undefined || record.deprecated) throw new Error('404 Not Found');
    return record;
  }

  function retire(version: number): EndpointRecord[] {
    // Callers must know which versions still exist. Inventory this decision,
    // do not just delete a route from the code.
    return records.filter((record) => record.version === version && !record.deprecated);
  }

  return { find, undocumented, deprecatedExposed, weakOutsideProduction, assertRouteAllowed, retire };
}
