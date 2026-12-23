import { describe, expect, it } from 'vitest';
import { IProject } from '@/domains/project/Project.model';
import { IResource } from './Resource.model';
import {
    getAdministratedResources,
    getMyResources,
    getPublicResources,
    getSharedResources,
    isPublicResource,
    isResourceAdmin,
    isResourceOwner,
    organizationProjectOptions,
    ownedResources,
    projectResources,
    resourceSettingsPath,
    summarizeComputeByResource,
} from './Resource.helpers';

const resource = (overrides: Partial<IResource> & Pick<IResource, '_id' | 'name'>): IResource => ({
    avatar: '',
    active: true,
    ...overrides,
});

describe('isPublicResource', () => {
    it('returns true when gid 1 is present', () => {
        expect(isPublicResource(resource({ _id: '1', name: 'Public', gids: [1] }))).toBe(true);
        expect(isPublicResource(resource({ _id: '2', name: 'Public mixed', gids: [42, 1] }))).toBe(true);
    });

    it('returns false when gid 1 is absent', () => {
        expect(isPublicResource(resource({ _id: '3', name: 'Private', gids: [] }))).toBe(false);
        expect(isPublicResource(resource({ _id: '4', name: 'Project', gids: [42] }))).toBe(false);
    });
});

const projectWithResources = (overrides: Partial<IProject> & { _id: string }): IProject =>
    ({ stats: { datasets: {}, apps: [] }, ...overrides }) as IProject;

const hcp = projectWithResources({
    _id: 'hcp',
    stats: {
        apps: [],
        datasets: {},
        resources: [
            { resource_id: 'quartz', name: 'quartz', total_walltime: 7_200_000, count: 3 },
            { resource_id: 'aws', name: 'AWS', total_walltime: 3_600_000, count: 1 },
        ],
    },
});
const ping = projectWithResources({
    _id: 'ping',
    stats: {
        apps: [],
        datasets: {},
        resources: [{ resource_id: 'quartz', name: 'quartz', total_walltime: 3_600_000, count: 2 }],
    },
});

describe('summarizeComputeByResource', () => {
    it('sums hours and runs per resource, most used first', () => {
        expect(summarizeComputeByResource([hcp, ping])).toEqual([
            { resourceId: 'quartz', name: 'quartz', hours: 3, runs: 5 },
            { resourceId: 'aws', name: 'AWS', hours: 1, runs: 1 },
        ]);
    });
});

describe('ownedResources', () => {
    const resource = (_id: string, fields: Partial<IResource>) =>
        ({ _id, name: _id, avatar: '', ...fields }) as IResource;
    it('keeps resources the user owns or administers, busiest first', () => {
        const resources = [
            resource('mine-quiet', { user_id: '1', stats: { total: { finished: 2, failed: 1 } } }),
            resource('admin-busy', { user_id: '2', admins: ['1'], stats: { total: { finished: 90, failed: 10 } } }),
            resource('shared', { user_id: '2', gids: [1] }),
        ];
        expect(ownedResources(resources, '1').map((r) => r._id)).toEqual(['admin-busy', 'mine-quiet']);
        expect(ownedResources(resources, undefined)).toEqual([]);
    });
});

describe('projectResources', () => {
    const scoped = projectWithResources({
        _id: 'p',
        user_id: 'owner',
        admins: ['admin'],
        members: ['member'],
        guests: ['guest'],
        group_id: 42,
    } as Partial<IProject> & { _id: string });

    it("projectResources lists resources enabled for the group or run on by the project, the project's busiest first", () => {
        const withRuns = {
            ...scoped,
            stats: {
                ...scoped.stats,
                resources: [{ resource_id: 'public', name: 'Public', total_walltime: 1, count: 3 }],
            },
        } as IProject;
        const resources = [
            { _id: 'enabled', name: 'Enabled', gids: [42], stats: { total: { finished: 99 } } },
            { _id: 'public', name: 'Public', gids: [], stats: { total: { finished: 1 } } },
            { _id: 'other', name: 'Other', gids: [7] },
        ] as IResource[];
        expect(projectResources(resources, withRuns).map((r) => r._id)).toEqual(['public', 'enabled']);
    });
});

describe('isResourceOwner', () => {
    it('returns true only when the user owns the resource', () => {
        expect(isResourceOwner(resource({ _id: '1', name: 'Mine', user_id: 'user-1' }), 'user-1')).toBe(true);
        expect(
            isResourceOwner(resource({ _id: '2', name: 'Admin only', user_id: 'user-2', admins: ['user-1'] }), 'user-1')
        ).toBe(false);
    });

    it('returns false when userId is missing', () => {
        expect(isResourceOwner(resource({ _id: '1', name: 'Mine', user_id: 'user-1' }), undefined)).toBe(false);
    });
});

describe('isResourceAdmin', () => {
    it('returns true when the user is listed as an admin', () => {
        expect(
            isResourceAdmin(resource({ _id: '1', name: 'Admin', user_id: 'user-2', admins: ['user-1'] }), 'user-1')
        ).toBe(true);
    });

    it('returns false when the user is only the owner', () => {
        expect(isResourceAdmin(resource({ _id: '1', name: 'Mine', user_id: 'user-1' }), 'user-1')).toBe(false);
    });

    it('returns false when userId is missing', () => {
        expect(
            isResourceAdmin(resource({ _id: '1', name: 'Admin', user_id: 'user-2', admins: ['user-1'] }), undefined)
        ).toBe(false);
    });
});

describe('getPublicResources', () => {
    it('returns only resources with public gid', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Public A', gids: [1] }),
            resource({ _id: '2', name: 'Private', gids: [] }),
            resource({ _id: '3', name: 'Project scoped', gids: [42] }),
            resource({ _id: '4', name: 'Org resource', gids: [1], organization: 'org-1' }),
            resource({ _id: '5', name: 'Public B', gids: [1, 99], active: false }),
        ];

        expect(getPublicResources(resources).map((item) => item._id)).toEqual(['4', '1', '5']);
    });

    it('returns an empty list when resources is undefined', () => {
        expect(getPublicResources(undefined)).toEqual([]);
    });

    it('sorts active resources before inactive, then by name', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Zeta', gids: [1], active: false }),
            resource({ _id: '2', name: 'Alpha', gids: [1] }),
            resource({ _id: '3', name: 'Beta', gids: [1] }),
        ];

        expect(getPublicResources(resources).map((item) => item.name)).toEqual(['Alpha', 'Beta', 'Zeta']);
    });

    it('does not mutate the input array', () => {
        const resources: IResource[] = [
            resource({ _id: '2', name: 'Beta', gids: [1] }),
            resource({ _id: '1', name: 'Alpha', gids: [1], active: false }),
        ];

        getPublicResources(resources);

        expect(resources.map((item) => item._id)).toEqual(['2', '1']);
    });
});

describe('getMyResources', () => {
    it('returns only non-public resources owned by the user', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Mine', gids: [42], user_id: 'user-1' }),
            resource({ _id: '2', name: 'Private mine', gids: [], user_id: 'user-1' }),
            resource({ _id: '3', name: 'Public', gids: [1], user_id: 'user-1' }),
            resource({ _id: '4', name: 'Shared', gids: [42], user_id: 'user-2' }),
            resource({
                _id: '5',
                name: 'Administered',
                gids: [42],
                user_id: 'user-2',
                admins: ['user-1'],
            }),
            resource({ _id: '6', name: 'Org', gids: [42], user_id: 'user-1', organization: 'org-1' }),
        ];

        expect(getMyResources(resources, 'user-1').map((item) => item._id)).toEqual(['1', '6', '2']);
    });

    it('excludes resources the user only administers', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Administered', gids: [42], user_id: 'user-2', admins: ['user-1'] }),
        ];

        expect(getMyResources(resources, 'user-1')).toEqual([]);
    });

    it('excludes public resources even when the user owns them', () => {
        const resources: IResource[] = [resource({ _id: '1', name: 'Public mine', gids: [1], user_id: 'user-1' })];

        expect(getMyResources(resources, 'user-1')).toEqual([]);
    });

    it('returns an empty list when userId is missing', () => {
        const resources: IResource[] = [resource({ _id: '1', name: 'Mine', gids: [42], user_id: 'user-1' })];

        expect(getMyResources(resources, undefined)).toEqual([]);
    });

    it('returns an empty list when resources is undefined', () => {
        expect(getMyResources(undefined, 'user-1')).toEqual([]);
    });

    it('sorts active resources before inactive, then by name', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Zeta', gids: [], user_id: 'user-1', active: false }),
            resource({ _id: '2', name: 'Alpha', gids: [42], user_id: 'user-1' }),
            resource({ _id: '3', name: 'Beta', gids: [], user_id: 'user-1' }),
        ];

        expect(getMyResources(resources, 'user-1').map((item) => item.name)).toEqual(['Alpha', 'Beta', 'Zeta']);
    });
});

describe('getAdministratedResources', () => {
    it('returns only non-public resources the user administers but does not own', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Mine', gids: [42], user_id: 'user-1' }),
            resource({ _id: '2', name: 'Public admin', gids: [1], user_id: 'user-2', admins: ['user-1'] }),
            resource({ _id: '3', name: 'Shared', gids: [42], user_id: 'user-2' }),
            resource({ _id: '4', name: 'Administered', gids: [42], user_id: 'user-2', admins: ['user-1'] }),
            resource({ _id: '5', name: 'Also administered', gids: [], user_id: 'user-3', admins: ['user-1'] }),
        ];

        expect(getAdministratedResources(resources, 'user-1').map((item) => item._id)).toEqual(['4', '5']);
    });

    it('returns an empty list when userId is missing', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Administered', gids: [42], user_id: 'user-2', admins: ['user-1'] }),
        ];

        expect(getAdministratedResources(resources, undefined)).toEqual([]);
    });

    it('returns an empty list when resources is undefined', () => {
        expect(getAdministratedResources(undefined, 'user-1')).toEqual([]);
    });

    it('sorts active resources before inactive, then by name', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Zeta', gids: [42], user_id: 'user-2', admins: ['user-1'], active: false }),
            resource({ _id: '2', name: 'Alpha', gids: [42], user_id: 'user-2', admins: ['user-1'] }),
            resource({ _id: '3', name: 'Beta', gids: [99], user_id: 'user-2', admins: ['user-1'] }),
        ];

        expect(getAdministratedResources(resources, 'user-1').map((item) => item.name)).toEqual([
            'Alpha',
            'Beta',
            'Zeta',
        ]);
    });
});

describe('getSharedResources', () => {
    it('returns only non-public resources the user does not own or administer', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Mine', gids: [42], user_id: 'user-1' }),
            resource({ _id: '2', name: 'Private mine', gids: [], user_id: 'user-1' }),
            resource({ _id: '3', name: 'Public', gids: [1], user_id: 'user-2' }),
            resource({ _id: '4', name: 'Shared', gids: [42], user_id: 'user-2' }),
            resource({
                _id: '5',
                name: 'Administered',
                gids: [42],
                user_id: 'user-2',
                admins: ['user-1'],
            }),
            resource({ _id: '6', name: 'Org', gids: [42], user_id: 'user-2', organization: 'org-1' }),
        ];

        expect(getSharedResources(resources, 'user-1').map((item) => item._id)).toEqual(['6', '4']);
    });

    it('returns an empty list when userId is missing', () => {
        const resources: IResource[] = [resource({ _id: '1', name: 'Shared', gids: [42], user_id: 'user-2' })];

        expect(getSharedResources(resources, undefined)).toEqual([]);
    });

    it('returns an empty list when resources is undefined', () => {
        expect(getSharedResources(undefined, 'user-1')).toEqual([]);
    });

    it('sorts active resources before inactive, then by name', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Zeta', gids: [42], user_id: 'user-2', active: false }),
            resource({ _id: '2', name: 'Alpha', gids: [42], user_id: 'user-2' }),
            resource({ _id: '3', name: 'Beta', gids: [99], user_id: 'user-2' }),
        ];

        expect(getSharedResources(resources, 'user-1').map((item) => item.name)).toEqual(['Alpha', 'Beta', 'Zeta']);
    });
});

describe('resource list partitioning', () => {
    it('splits a resource list into non-overlapping public, mine, administrated, and shared buckets', () => {
        const resources: IResource[] = [
            resource({ _id: '1', name: 'Mine', gids: [42], user_id: 'user-1' }),
            resource({ _id: '2', name: 'Private mine', gids: [], user_id: 'user-1' }),
            resource({ _id: '3', name: 'Public', gids: [1], user_id: 'user-2' }),
            resource({ _id: '4', name: 'Shared', gids: [42], user_id: 'user-2' }),
            resource({
                _id: '5',
                name: 'Administered',
                gids: [42],
                user_id: 'user-2',
                admins: ['user-1'],
            }),
        ];
        const userId = 'user-1';

        const publicIds = getPublicResources(resources).map((item) => item._id);
        const mineIds = getMyResources(resources, userId).map((item) => item._id);
        const administratedIds = getAdministratedResources(resources, userId).map((item) => item._id);
        const sharedIds = getSharedResources(resources, userId).map((item) => item._id);

        expect(publicIds).toEqual(['3']);
        expect(mineIds).toEqual(['1', '2']);
        expect(administratedIds).toEqual(['5']);
        expect(sharedIds).toEqual(['4']);

        const buckets = [publicIds, mineIds, administratedIds, sharedIds];
        buckets.forEach((bucket, index) => {
            buckets.slice(index + 1).forEach((other) => {
                expect(bucket.some((id) => other.includes(id))).toBe(false);
            });
        });
        expect([...publicIds, ...mineIds, ...administratedIds, ...sharedIds].sort()).toEqual(
            resources.map((item) => item._id).sort()
        );
    });
});

const organizationProject = (overrides: Partial<IProject>) => ({ admins: [], user_id: '9', ...overrides }) as IProject;

describe('organizationProjectOptions', () => {
    it('offers projects the user owns or administers, and keeps already enabled ones', () => {
        const owned = organizationProject({ group_id: 1, user_id: '42' });
        const administered = organizationProject({ group_id: 2, admins: ['42'] });
        const enabled = organizationProject({ group_id: 3 });
        const other = organizationProject({ group_id: 4, members: ['42'] } as Partial<IProject>);

        expect(organizationProjectOptions([owned, administered, enabled, other], [3], '42')).toEqual([
            owned,
            administered,
            enabled,
        ]);
        expect(organizationProjectOptions([owned, enabled], [3], undefined)).toEqual([enabled]);
    });
});

describe('resourceSettingsPath', () => {
    it('leads through the organization for an organization resource', () => {
        expect(resourceSettingsPath({ _id: 'r1', organization: 'o1' })).toBe('/organizations/o1/resources/r1/settings');
        expect(resourceSettingsPath({ _id: 'r2' })).toBe('/resources/r2/settings');
    });
});
