import { describe, expect, it } from 'vitest';
import {
    getGroupPaths,
    getPlaylistVideos,
    getViewerLinks,
    isViewerLoadedOnPageOpen,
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
});

describe('isViewerLoadedOnPageOpen', () => {
    it('loads by default and for neuroglancer and zarrview even when autoload is off', () => {
        expect(isViewerLoadedOnPageOpen({ viewer: 'niivue' }, false)).toBe(true);
        expect(isViewerLoadedOnPageOpen({ viewer: 'neuroglancer', autoload: false }, false)).toBe(true);
        expect(isViewerLoadedOnPageOpen({ viewer: 'zarrview', autoload: false }, false)).toBe(true);
    });

    it('waits for a click when autoload is off for other viewers', () => {
        expect(isViewerLoadedOnPageOpen({ viewer: 'niivue', autoload: false }, false)).toBe(false);
        expect(isViewerLoadedOnPageOpen({ viewer: 'niivue', autoload: false }, true)).toBe(true);
    });
});
