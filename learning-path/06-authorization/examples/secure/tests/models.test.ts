import { describe, expect, it } from 'vitest';
import { createAcl, createRbac, createRebac, decideAbac, type DecisionRequest } from '../src/models.js';

/**
 * These tests are the proof that the models actually refuse things. Not a
 * vocabulary quiz — a permission denied, a cycle terminated, an approval
 * cancelled. If one of these goes red, a real boundary just got weaker.
 */
describe('authorization models all deny by default', () => {
  it('RBAC grants only named permissions and honours inheritance', () => {
    const rbac = createRbac({
      customer: { permissions: ['order:read'] },
      'tenant-admin': { permissions: ['order:refund'], inherits: ['customer'] },
    });

    // Inheritance is supposed to help. It should not hand out
    // admin:users:list just because the role sounds important.
    expect(rbac.permits(['tenant-admin'], 'order:read')).toBe(true);
    expect(rbac.permits(['tenant-admin'], 'admin:users:list')).toBe(false);
    // A made-up role grants nothing. Failing open here would be a gift.
    expect(rbac.permits(['made-up-role'], 'order:read')).toBe(false);
  });

  it('RBAC stops a cycle and enforces separation of duties', () => {
    const rbac = createRbac(
      {
        'cycle-a': { permissions: ['a:go'], inherits: ['cycle-b'] },
        'cycle-b': { permissions: ['b:go'], inherits: ['cycle-a'] },
        requester: { permissions: ['order:create'] },
        approver: { permissions: ['order:approve'] },
      },
      { conflictingRoleSets: [['requester', 'approver']] },
    );

    // A cycle in the role graph must terminate, not hang the request thread.
    expect(rbac.permits(['cycle-a'], 'b:go')).toBe(true);
    // Holding both roles is not extra power — it is a conflict. No approval.
    expect(rbac.hasConflict(['requester', 'approver'])).toBe(true);
    expect(rbac.permits(['requester', 'approver'], 'order:approve')).toBe(false);
    expect(rbac.permits(['approver'], 'order:approve')).toBe(true);
  });

  it('ABAC uses attributes and lets an explicit deny override an allow', () => {
    const request: DecisionRequest = {
      subject: { id: 'u1', tenantId: 't1', roles: ['customer'] },
      action: 'order:read',
      resource: { tenantId: 't1', sensitivity: 'high' },
      environment: { hour: 23 },
    };
    const policies = [
      { id: 'same-tenant', effect: 'allow' as const, matches: (r: DecisionRequest) => r.subject.tenantId === r.resource['tenantId'] },
      { id: 'no-high-at-night', effect: 'deny' as const, matches: (r: DecisionRequest) => r.resource['sensitivity'] === 'high' && Number(r.environment?.['hour']) > 18 },
    ];

    // Same tenant says yes. High sensitivity at 23:00 says no. No wins.
    expect(decideAbac(policies, request)).toBe('deny');
    expect(decideAbac(policies, { ...request, resource: { tenantId: 't1', sensitivity: 'normal' } })).toBe('allow');
    // No policies at all means no access, not "everyone".
    expect(decideAbac([], request)).toBe('deny');
  });

  it('ReBAC follows relationships and parents but stops after revocation', () => {
    const rebac = createRebac([{ subject: 'alice', relation: 'owner', resource: 'doc-1' }]);
    // Owner implies editor implies viewer. Convenient — and worth testing.
    expect(rebac.check('alice', 'viewer', 'doc-1')).toBe(true);

    rebac.setParent('doc-1', 'folder-1');
    rebac.grant('bob', 'viewer', 'folder-1');
    expect(rebac.check('bob', 'viewer', 'doc-1')).toBe(true);

    // Pull the relationship and the inherited access disappears with it.
    rebac.revoke('bob', 'viewer', 'folder-1');
    expect(rebac.check('bob', 'viewer', 'doc-1')).toBe(false);

    // A broken parent graph must not turn into an infinite walk.
    rebac.setParent('folder-1', 'doc-1');
    expect(rebac.check('bob', 'viewer', 'doc-1')).toBe(false);
  });

  it('ACLs are per object, not a global role', () => {
    const acl = createAcl();
    acl.grant('doc-1', 'alice', 'edit');
    expect(acl.check('doc-1', 'alice', 'edit')).toBe(true);
    // A grant on one object tells you nothing about the next one.
    expect(acl.check('doc-2', 'alice', 'edit')).toBe(false);
    acl.revoke('doc-1', 'alice', 'edit');
    expect(acl.check('doc-1', 'alice', 'edit')).toBe(false);
  });
});
