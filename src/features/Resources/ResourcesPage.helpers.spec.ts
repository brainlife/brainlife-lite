import { IResource } from '@/models/Resource.model';
import { describe, expect, it } from 'vitest';
import {
    formatResourceLastChecked,
    getMyResources,
    getPublicResources,
    getSharedResources,
} from './ResourcesPage.helpers';

describe('getPublicResources', () => {
    it('returns only non-organization resources with public gid', () => {
        const resources: IResource[] = [
            { _id: '1', name: 'Public A', gids: [1], avatar: '', active: true },
            { _id: '2', name: 'Private', gids: [42], avatar: '', active: true },
            { _id: '3', name: 'Org resource', gids: [1], organization: 'org-1', avatar: '', active: true },
            { _id: '4', name: 'Public B', gids: [1, 99], avatar: '', active: false },
        ];

        expect(getPublicResources(resources).map((resource) => resource._id)).toEqual(['1', '4']);
    });

    it('sorts active resources before inactive, then by name', () => {
        const resources: IResource[] = [
            { _id: '1', name: 'Zeta', gids: [1], avatar: '', active: false },
            { _id: '2', name: 'Alpha', gids: [1], avatar: '', active: true },
            { _id: '3', name: 'Beta', gids: [1], avatar: '', active: true },
        ];

        expect(getPublicResources(resources).map((resource) => resource.name)).toEqual(['Alpha', 'Beta', 'Zeta']);
    });
});

describe('getMyResources', () => {
    it('returns only non-organization, non-public resources owned or administered by the user', () => {
        const resources: IResource[] = [
            { _id: '1', name: 'Mine', gids: [42], user_id: 'user-1', avatar: '', active: true },
            { _id: '2', name: 'Public', gids: [1], user_id: 'user-1', avatar: '', active: true },
            { _id: '3', name: 'Shared', gids: [42], user_id: 'user-2', avatar: '', active: true },
            {
                _id: '4',
                name: 'Administered',
                gids: [42],
                user_id: 'user-2',
                admins: ['user-1'],
                avatar: '',
                active: true,
            },
            { _id: '5', name: 'Org', gids: [42], user_id: 'user-1', organization: 'org-1', avatar: '', active: true },
        ];

        expect(getMyResources(resources, 'user-1').map((resource) => resource._id)).toEqual(['4', '1']);
    });

    it('returns an empty list when userId is missing', () => {
        const resources: IResource[] = [
            { _id: '1', name: 'Mine', gids: [42], user_id: 'user-1', avatar: '', active: true },
        ];

        expect(getMyResources(resources, undefined)).toEqual([]);
    });
});

describe('getSharedResources', () => {
    it('returns only non-organization, non-public resources shared with the user', () => {
        const resources: IResource[] = [
            { _id: '1', name: 'Mine', gids: [42], user_id: 'user-1', avatar: '', active: true },
            { _id: '2', name: 'Public', gids: [1], user_id: 'user-2', avatar: '', active: true },
            { _id: '3', name: 'Shared', gids: [42], user_id: 'user-2', avatar: '', active: true },
            {
                _id: '4',
                name: 'Administered',
                gids: [42],
                user_id: 'user-2',
                admins: ['user-1'],
                avatar: '',
                active: true,
            },
            { _id: '5', name: 'Org', gids: [42], user_id: 'user-2', organization: 'org-1', avatar: '', active: true },
        ];

        expect(getSharedResources(resources, 'user-1').map((resource) => resource._id)).toEqual(['3']);
    });

    it('returns an empty list when userId is missing', () => {
        const resources: IResource[] = [
            { _id: '1', name: 'Shared', gids: [42], user_id: 'user-2', avatar: '', active: true },
        ];

        expect(getSharedResources(resources, undefined)).toEqual([]);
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
