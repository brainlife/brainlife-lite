import { describe, expect, it } from 'vitest';
import {
    buildApaCitation,
    getActivationKey,
    getContactLabel,
    getGroupPaths,
    getPlaylistVideos,
    getViewerLinks,
    isViewerActivated,
    publicationListsUser,
} from './PublicationPagePub2.helpers';

describe('getViewerLinks', () => {
    it('keeps the original index and drops links without a url', () => {
        const links = getViewerLinks({
            viewerLinks: [{ title: 'a' }, { title: 'b', url: 'https://b' }, { title: 'c', url: 'https://c' }],
        });
        expect(links.map((link) => [link.title, link.index])).toEqual([
            ['b', 1],
            ['c', 2],
        ]);
    });

    it('is empty without a group', () => {
        expect(getViewerLinks(undefined)).toEqual([]);
    });
});

describe('getPlaylistVideos', () => {
    it('drops movies without a url', () => {
        expect(getPlaylistVideos({ videoPlaylist: [{ title: 'a' }, { url: 'https://v' }] })).toEqual([
            { url: 'https://v' },
        ]);
    });
});

describe('getGroupPaths', () => {
    it('uses the chosen subject paths when any subject has paths', () => {
        const group = { subjects: [{ paths: ['a'] }, { paths: ['b'] }], selectedPaths: ['z'] };
        expect(getGroupPaths(group, 1)).toEqual({ hasSubjectPaths: true, groupPaths: ['b'] });
    });

    it('falls back to the group selected paths when no subject has paths', () => {
        expect(getGroupPaths({ subjects: [{ label: 'x' }], selectedPaths: ['z'] }, 0)).toEqual({
            hasSubjectPaths: false,
            groupPaths: ['z'],
        });
        expect(getGroupPaths(undefined, 0)).toEqual({ hasSubjectPaths: false, groupPaths: [] });
    });

    it('uses subject paths, even empty ones, when only some subjects have paths', () => {
        const group = { subjects: [{ paths: [] }, { paths: ['b'] }], selectedPaths: ['z'] };
        expect(getGroupPaths(group, 0)).toEqual({ hasSubjectPaths: true, groupPaths: [] });
    });
});

describe('isViewerActivated', () => {
    it('loads by default and for neuroglancer and zarrview even when autoload is off', () => {
        expect(isViewerActivated({ viewer: 'niivue' }, false)).toBe(true);
        expect(isViewerActivated({ viewer: 'neuroglancer', autoload: false }, false)).toBe(true);
        expect(isViewerActivated({ viewer: 'zarrview', autoload: false }, false)).toBe(true);
    });

    it('waits for a click when autoload is off for other viewers', () => {
        expect(isViewerActivated({ viewer: 'niivue', autoload: false }, false)).toBe(false);
        expect(isViewerActivated({ viewer: 'niivue', autoload: false }, true)).toBe(true);
    });
});

describe('getActivationKey', () => {
    it('joins the group tab and item index', () => {
        expect(getActivationKey(2, 5)).toBe('2-5');
    });
});

describe('publicationListsUser', () => {
    it('is false without a user id', () => {
        expect(publicationListsUser(['u1'], undefined)).toBe(false);
    });

    it('matches string, number and object-with-sub entries by their string form', () => {
        expect(publicationListsUser(['u1'], 'u1')).toBe(true);
        expect(publicationListsUser([7], '7')).toBe(true);
        expect(publicationListsUser([{ sub: 'u1' }], 'u1')).toBe(true);
        expect(publicationListsUser([{ sub: 9 }], '9')).toBe(true);
    });

    it('ignores entries without a matching sub and missing lists', () => {
        expect(publicationListsUser([{ sub: 'other' }, { name: 'u1' }, null, { sub: {} }], 'u1')).toBe(false);
        expect(publicationListsUser(undefined, 'u1')).toBe(false);
    });
});

describe('getContactLabel', () => {
    it('prefers a string, then full name, then email, then Unknown', () => {
        expect(getContactLabel('Ada')).toBe('Ada');
        expect(getContactLabel({ fullname: 'Ada L', email: 'a@x.org' })).toBe('Ada L');
        expect(getContactLabel({ email: 'a@x.org' })).toBe('a@x.org');
        expect(getContactLabel({})).toBe('Unknown');
        expect(getContactLabel(null)).toBe('Unknown');
    });
});

describe('buildApaCitation', () => {
    const base = { createDate: '2024-06-01T00:00:00Z', title: 'A study', doi: '10.1/abc' };

    it('lists one author alone', () => {
        expect(buildApaCitation({ ...base, authorNames: ['Ada'] })).toBe(
            'Ada (2024). A study. https://doi.org/10.1/abc'
        );
    });

    it('joins several authors with an ampersand before the last', () => {
        expect(buildApaCitation({ ...base, authorNames: ['Ada', 'Bo', 'Cy'] })).toContain('Ada, Bo, & Cy (2024).');
    });

    it('skips the author and doi when missing and uses n.d. without a date', () => {
        expect(buildApaCitation({ authorNames: [], title: 'A study' })).toBe('(n.d.). A study.');
    });
});
