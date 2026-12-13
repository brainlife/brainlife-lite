import { IResource } from '@/domains/resource/Resource.model';
import maingearAvatar from '@/assets/resource-maingear-f131.png';
import bridgesAvatar from '@/assets/resource-bridges.jpg';
import ramAvatar from '@/assets/resource-ram.png';
import { isPublicResource } from '@/domains/resource/Resource.helpers';
import { describe, expect, it } from 'vitest';
import {
    canCreateResource,
    formatResourceLastChecked,
    getResourceTestErrorToast,
    getResourceTestResultToast,
    isPrivateResource,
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

describe('getResourceTestResultToast', () => {
    it('reports success when the status is ok', () => {
        expect(getResourceTestResultToast({ status: 'ok' })).toEqual({
            message: 'Resource test passed',
            variant: 'success',
        });
    });

    it('warns with the status message when the status is not ok', () => {
        expect(getResourceTestResultToast({ status: 'failed', status_msg: 'no route' })).toEqual({
            message: 'no route',
            variant: 'warning',
        });
    });

    it('warns with a default message when there is no status message', () => {
        expect(getResourceTestResultToast({})).toEqual({ message: 'Resource test failed', variant: 'warning' });
    });
});

describe('getResourceTestErrorToast', () => {
    it('uses the server message', () => {
        expect(getResourceTestErrorToast({ response: { data: { message: 'denied' } } })).toEqual({
            message: 'denied',
            variant: 'error',
        });
    });

    it('falls back to a default message', () => {
        expect(getResourceTestErrorToast({})).toEqual({ message: 'Resource test failed', variant: 'error' });
    });
});
