import type { IProject } from '@/domains/project/Project.model';
import type { IResource } from '@/domains/resource/Resource.model';
import { describe, expect, it } from 'vitest';
import {
    groupResourcesByOrganization,
    organizationMemberIds,
    organizationProjectOptions,
    resourceSettingsBreadcrumbs,
    resourceSettingsPath,
    splitOrganizationResources,
} from './ResourceOrganization.helpers';

const resource = (overrides: Partial<IResource>): IResource => ({ _id: 'r', name: 'R', avatar: '', ...overrides });
const project = (overrides: Partial<IProject>) => ({ admins: [], user_id: '9', ...overrides }) as IProject;

describe('splitOrganizationResources', () => {
    it('takes private organization resources apart and leaves public and plain ones', () => {
        const privateOrg = resource({ _id: 'a', organization: 'o1', gids: [5] });
        const publicOrg = resource({ _id: 'b', organization: 'o1', gids: [1] });
        const plain = resource({ _id: 'c', gids: [5] });

        expect(splitOrganizationResources([privateOrg, publicOrg, plain])).toEqual({
            organizationResources: [privateOrg],
            otherResources: [publicOrg, plain],
        });
        expect(splitOrganizationResources(undefined)).toEqual({ organizationResources: [], otherResources: [] });
    });
});

describe('groupResourcesByOrganization', () => {
    it('groups by organization name and puts organizations auth did not name last', () => {
        const groups = groupResourcesByOrganization(
            [
                resource({ _id: 'a', organization: 'o2' }),
                resource({ _id: 'b', organization: 'o1' }),
                resource({ _id: 'c', organization: 'unknown' }),
                resource({ _id: 'd', organization: 'o2' }),
            ],
            [
                { _id: 'o1', name: 'Zeta Lab', kind: 'lab' },
                { _id: 'o2', name: 'alpha Center', kind: 'center' },
            ]
        );

        expect(groups.map((group) => [group.organizationId, group.name, group.resources.map((r) => r._id)])).toEqual([
            ['o2', 'alpha Center', ['a', 'd']],
            ['o1', 'Zeta Lab', ['b']],
            [null, 'Other organization', ['c']],
        ]);
    });
});

describe('organizationMemberIds', () => {
    it('reads every role in either shape auth stores, and the owner', () => {
        expect(
            organizationMemberIds({
                roles: [
                    { role: 'admin', members: ['u1'] },
                    { role: 'member', members: ['u2', 3] },
                ],
                owner: 'u0',
            })
        ).toEqual(new Set(['u1', 'u2', '3', 'u0']));
        expect(organizationMemberIds({ roles: { admin: ['u1'], staffs: ['u4'] } })).toEqual(new Set(['u1', 'u4']));
        expect(organizationMemberIds({})).toEqual(new Set());
    });
});

describe('organizationProjectOptions', () => {
    it('offers projects the user owns or administers, and keeps already enabled ones', () => {
        const owned = project({ group_id: 1, user_id: '42' });
        const administered = project({ group_id: 2, admins: ['42'] });
        const enabled = project({ group_id: 3 });
        const other = project({ group_id: 4, members: ['42'] } as Partial<IProject>);

        expect(organizationProjectOptions([owned, administered, enabled, other], [3], '42')).toEqual([
            owned,
            administered,
            enabled,
        ]);
        expect(organizationProjectOptions([owned, enabled], [3], undefined)).toEqual([enabled]);
    });
});

describe('resource settings routes', () => {
    it('leads through the organization when its name is known', () => {
        const orgResource = { _id: 'r1', name: 'Cluster', organization: 'o1' };

        expect(resourceSettingsBreadcrumbs(orgResource, 'Vision Lab', 'Edit')).toEqual([
            { name: 'Organizations', path: '/organizations' },
            { name: 'Vision Lab', path: '/organizations/o1' },
            { name: 'Cluster', path: '/resources/r1' },
            { name: 'Edit' },
        ]);
        expect(resourceSettingsBreadcrumbs(orgResource, undefined, 'Edit')[0]).toEqual({
            name: 'Resources',
            path: '/resources',
        });
        expect(resourceSettingsPath(orgResource)).toBe('/organizations/o1/resources/r1/settings');
        expect(resourceSettingsPath({ _id: 'r2' })).toBe('/resources/r2/settings');
    });
});
