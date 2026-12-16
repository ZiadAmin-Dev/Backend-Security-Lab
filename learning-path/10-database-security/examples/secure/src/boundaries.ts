/**
 * A shared database is a shared trust boundary. Database-per-service is the
 * cleaner answer: each service owns its schema and no other service has a
 * credential to it. Where sharing is unavoidable, grant exactly one narrow
 * object and keep the schemas separate.
 *
 * The same idea applies to regions, replicas, workers and event payloads:
 * a boundary is only real if the database enforces it, not just the code.
 */

export interface ServiceGrant {
  readonly service: string;
  readonly schema: string;
  readonly objects: readonly string[];
}

export function serviceMayRead(service: string, schema: string, object: string, grants: readonly ServiceGrant[]): boolean {
  return grants.some((grant) =>
    grant.service === service && grant.schema === schema && grant.objects.includes(object));
}

export function regionalBoundary(dataRegion: string, serviceRegion: string): boolean {
  // Region is part of the authorization decision, not a deployment detail.
  return dataRegion === serviceRegion;
}

export function sharedDatabaseRisks(services: readonly string[]): string[] {
  // Naming the risks keeps the design conversation honest.
  return services.length > 1
    ? ['shared credentials', 'one service can read another schema', 'migrations couple deployments']
    : [];
}

export function outboxEvent(order: { id: string; tenantId: string }, region: string): {
  readonly payload: Record<string, unknown>;
  readonly headers: Record<string, string>;
} {
  // Put tenant and region in the message envelope so a worker can enforce the
  // same boundary as the service that wrote the row.
  return {
    payload: { id: order.id, tenantId: order.tenantId },
    headers: { tenant: order.tenantId, region },
  };
}

export function rotationReady(config: {
  readonly previousKeyRetained: boolean;
  readonly oldCredentialRevoked: boolean;
  readonly workersUpdated: boolean;
}): boolean {
  // Rotation is a plan you execute before an incident, not during one.
  return config.previousKeyRetained && config.oldCredentialRevoked && config.workersUpdated;
}
