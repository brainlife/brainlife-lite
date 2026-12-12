import { IResource } from '@/domains/resource/Resource.model';
import maingearAvatar from '@/assets/resource-maingear-f131.png';
import bridgesAvatar from '@/assets/resource-bridges.jpg';
import ramAvatar from '@/assets/resource-ram.png';
import { describe, expect, it } from 'vitest';
import {
    canCreateResource,
    formatResourceLastChecked,
    getAdministratedResources,
    getMyResources,
    getPublicResources,
    getSharedResources,
    isPrivateResource,
    isPublicResource,
    isResourceAdmin,
    isResourceOwner,
    resolveResourceAvatar,
} from './ResourcesPage.helpers';

const resource = (overrides: Partial<IResource> & Pick<IResource, '_id' | 'name'>): IResource => ({
    avatar: '',
    active: true,
    ...overrides,
});

describe('resolveResourceAvatar', () => {
    it.each([
        [
            'https://d1k3jiaf8cocae.cloudfront.net/wp-content/uploads/maingear-png-f131-hero_transparency.png',
            maingearAvatar,
        ],
        ['https://insidehpc.com/wp-content/uploads/2016/01/bridges-300x227.jpg', bridgesAvatar],
        ['https://assets.escapefromduckov.net/items/item_1425.png', ramAvatar],
    ])('uses a local copy of the original image for %s', (brokenUrl, restoredUrl) => {
        expect(resolveResourceAvatar(brokenUrl)).toBe(restoredUrl);
        expect(restoredUrl).not.toMatch(/^https?:/);
    });

    it.each([
        'https://example.com/custom.png',
        'https://assets.escapefromduckov.net/items/item_1426.png',
        '/custom-avatar.png',
        '',
        undefined,
    ])('preserves any other custom avatar or missing value: %s', (avatar) => {
        expect(resolveResourceAvatar(avatar)).toBe(avatar);
    });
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

describe('isPrivateResource', () => {
    it('returns true only when gids is empty or missing', () => {
        expect(isPrivateResource(resource({ _id: '1', name: 'Private', gids: [] }))).toBe(true);
        expect(isPrivateResource(resource({ _id: '2', name: 'No gids' }))).toBe(true);
    });

    it('returns false when any gid is present', () => {
        expect(isPrivateResource(resource({ _id: '3', name: 'Public', gids: [1] }))).toBe(false);
        expect(isPrivateResource(resource({ _id: '4', name: 'Project', gids: [42] }))).toBe(false);
    });

    it('is mutually exclusive with public for typical gids', () => {
        const privateResource = resource({ _id: '1', name: 'Private', gids: [] });
        const publicResource = resource({ _id: '2', name: 'Public', gids: [1] });
        const projectResource = resource({ _id: '3', name: 'Project', gids: [42] });

        expect(isPrivateResource(privateResource)).toBe(true);
        expect(isPublicResource(privateResource)).toBe(false);

        expect(isPrivateResource(publicResource)).toBe(false);
        expect(isPublicResource(publicResource)).toBe(true);

        expect(isPrivateResource(projectResource)).toBe(false);
        expect(isPublicResource(projectResource)).toBe(false);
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

describe('canCreateResource', () => {
    it('allows only the resource.create amaretti role', () => {
        expect(canCreateResource(['resource.create'])).toBe(true);
        expect(canCreateResource(['admin', 'resource.create'])).toBe(true);
        expect(canCreateResource(['admin'])).toBe(false);
        expect(canCreateResource(undefined)).toBe(false);
    });
});

describe('formatResourceLastChecked', () => {
    it('returns a short fallback when lastok_date is missing', () => {
        expect(formatResourceLastChecked(undefined)).toBe('Never');
    });

    it('formats a valid date string', () => {
        const formatted = formatResourceLastChecked('2024-06-15T12:00:00.000Z');
        expect(formatted).not.toBe('Never');
        expect(formatted).toContain('2024');
    });
});
