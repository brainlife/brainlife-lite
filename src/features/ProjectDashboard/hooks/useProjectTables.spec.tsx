import { retryUnlessRefused } from '@/hooks/tableQueries';
import type { IProject } from '@/models/Project.model';
import { describe, expect, it } from 'vitest';
import { canReadTables } from './useProjectTables';

const project = { user_id: 'owner', admins: ['admin'], members: ['member'], guests: ['guest'] } as unknown as IProject;

describe('canReadTables', () => {
    it('lets the owner, admins and members read the tables', () => {
        expect(['owner', 'admin', 'member'].map((user) => canReadTables(project, user))).toEqual([true, true, true]);
    });

    it('refuses guests, other users, signed-out viewers and an unloaded project', () => {
        expect(canReadTables(project, 'guest')).toBe(false);
        expect(canReadTables(project, 'stranger')).toBe(false);
        expect(canReadTables(project, undefined)).toBe(false);
        expect(canReadTables(undefined, 'owner')).toBe(false);
    });
});

describe('retryUnlessRefused', () => {
    it('does not retry an access refusal, retries other failures up to 3 times', () => {
        expect(retryUnlessRefused(0, { response: { status: 401 } })).toBe(false);
        expect(retryUnlessRefused(0, { response: { status: 403 } })).toBe(false);
        expect(retryUnlessRefused(0, { response: { status: 500 } })).toBe(true);
        expect(retryUnlessRefused(3, new Error('network'))).toBe(false);
    });
});
