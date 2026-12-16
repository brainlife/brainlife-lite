import { describe, expect, it } from 'vitest';
import { IProject } from './Project.model';
import { flattenUserProjects, memberOrGuestProjects } from './Project.helpers';

const project = (overrides: Partial<IProject> & { _id: string }): IProject =>
    ({ stats: { datasets: {}, apps: [] }, ...overrides }) as IProject;

const hcp = project({ _id: 'hcp', update_date: '2026-11-20' });
const ping = project({ _id: 'ping', update_date: '2026-11-22' });

describe('flattenUserProjects', () => {
    it('lists each project once, newest first', () => {
        expect(
            flattenUserProjects({ iOwn: [hcp], adminOf: [ping, hcp], memberOf: [], guestOf: [] }).map((p) => p._id)
        ).toEqual(['ping', 'hcp']);
        expect(flattenUserProjects(undefined)).toEqual([]);
    });
});

describe('memberOrGuestProjects', () => {
    const scoped = project({
        _id: 'p',
        user_id: 'owner',
        admins: ['admin'],
        members: ['member'],
        guests: ['guest'],
        group_id: 42,
    } as Partial<IProject> & { _id: string });

    it('memberOrGuestProjects keeps the project only for a member or guest', () => {
        expect(memberOrGuestProjects([scoped], 'member')).toEqual([scoped]);
        expect(memberOrGuestProjects([scoped], 'guest')).toEqual([scoped]);
        expect(memberOrGuestProjects([scoped], 'owner')).toEqual([]);
        expect(memberOrGuestProjects([scoped], 'admin')).toEqual([]);
        expect(memberOrGuestProjects([scoped], undefined)).toEqual([]);
    });
});
