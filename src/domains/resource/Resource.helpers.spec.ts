import { describe, expect, it } from 'vitest';
import { IResource } from './Resource.model';
import { isPublicResource } from './Resource.helpers';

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
