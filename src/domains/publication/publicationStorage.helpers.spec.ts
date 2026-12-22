import { describe, expect, it } from 'vitest';
import {
    buildBreadcrumbs,
    buildRootEntries,
    canonicalCohortName,
    coerceRootEntry,
    datasetIdFromKey,
    ensureTrailingSlash,
    findActiveRoot,
    joinS3Url,
    normalizeKey,
    normalizePrefix,
    parentFolder,
    parseS3Level,
    sortCohorts,
} from './publicationStorage.helpers';

describe('canonicalCohortName', () => {
    it('spells known cohorts the standard way and passes others through', () => {
        expect(canonicalCohortName('cam_can')).toBe('CamCAN');
        expect(canonicalCohortName('ADNI')).toBe('ADNI');
    });

    it.each([
        ['HCP', 'HCP'],
        ['hcp', 'HCP'],
        ['PING', 'PING'],
        ['ping', 'PING'],
        ['P-ing', 'PING'],
        ['camcan', 'CamCAN'],
        ['Cam-CAN', 'CamCAN'],
        ['cam can', 'CamCAN'],
    ])('spells %s as %s', (cohort, spelled) => {
        expect(canonicalCohortName(cohort)).toBe(spelled);
    });
});

describe('sortCohorts', () => {
    it('puts known cohorts first in their fixed order, then the rest by name', () => {
        expect(sortCohorts(['ADNI', 'ping', 'cam-can', 'BIDS', 'HCP'])).toEqual([
            'HCP',
            'cam-can',
            'ping',
            'ADNI',
            'BIDS',
        ]);
    });

    it('does not change the list it is given', () => {
        const cohorts = ['PING', 'HCP'];
        sortCohorts(cohorts);
        expect(cohorts).toEqual(['PING', 'HCP']);
    });
});

describe('key helpers', () => {
    it('strips spaces and leading slashes from a key', () => {
        expect(normalizeKey('  //a/b ')).toBe('a/b');
    });

    it('adds one trailing slash only when missing', () => {
        expect(ensureTrailingSlash('a')).toBe('a/');
        expect(ensureTrailingSlash('a/')).toBe('a/');
    });

    it('turns a root prefix into a folder key, or empty when absent', () => {
        expect(normalizePrefix(undefined)).toBe('');
        expect(normalizePrefix('')).toBe('');
        expect(normalizePrefix('/root')).toBe('root/');
    });
});

describe('coerceRootEntry', () => {
    it('reads a string with no extension as a folder', () => {
        expect(coerceRootEntry('/project/data')).toEqual({ name: 'data', key: 'project/data/', isFolder: true });
    });

    it('reads a string with an extension as a file', () => {
        expect(coerceRootEntry('project/a.txt')).toEqual({ name: 'a.txt', key: 'project/a.txt', isFolder: false });
    });

    it('reads an object by path or key, with an explicit folder flag and a direct url', () => {
        expect(
            coerceRootEntry({ path: 'p/file.bin', name: 'Label', isFolder: false, download_url: 'https://x/y' })
        ).toEqual({ name: 'Label', key: 'p/file.bin', isFolder: false, url: 'https://x/y' });
        expect(coerceRootEntry({ key: 'p/folder.v1', isFolder: true })).toEqual({
            name: 'folder.v1',
            key: 'p/folder.v1/',
            isFolder: true,
            url: undefined,
        });
    });

    it('prefers path over key and downloadUrl over download_url', () => {
        expect(coerceRootEntry({ path: 'p/a.txt', key: 'q/b.txt' })?.key).toBe('p/a.txt');
        expect(
            coerceRootEntry({ key: 'a.txt', downloadUrl: 'https://x/camel', download_url: 'https://x/snake' })?.url
        ).toBe('https://x/camel');
    });

    it('ignores a url that is not http', () => {
        expect(coerceRootEntry({ key: 'a.txt', url: 'ftp://x' })?.url).toBeUndefined();
        expect(coerceRootEntry({ key: 'a.txt', url: 'https://x' })?.url).toBe('https://x');
    });

    it.each([null, undefined, 3, '', '  /', {}, { path: '' }])('returns null for %j', (value) => {
        expect(coerceRootEntry(value)).toBeNull();
    });
});

describe('buildRootEntries', () => {
    it('drops invalid and repeated paths, listing folders before files by name', () => {
        const entries = buildRootEntries(['b/', 'z.txt', 'a/', 'b', null, 'a.txt']);
        expect(entries.map((entry) => entry.key)).toEqual(['a/', 'b/', 'a.txt', 'z.txt']);
    });

    it('keeps the first entry when a key repeats', () => {
        const entries = buildRootEntries([
            { key: 'b/', name: 'First' },
            { key: 'b/', name: 'Second' },
        ]);
        expect(entries.map((entry) => entry.name)).toEqual(['First']);
    });
});

describe('findActiveRoot', () => {
    it('picks the longest root that contains the folder', () => {
        expect(findActiveRoot(['a/', 'a/b/'], 'a/b/c/')).toBe('a/b/');
        expect(findActiveRoot(['a/', 'a/b/'], 'a/x/')).toBe('a/');
    });

    it('returns undefined when no root contains the folder', () => {
        expect(findActiveRoot(['a/'], 'b/')).toBeUndefined();
    });
});

describe('buildBreadcrumbs', () => {
    const rootEntries = [{ name: 'Root', key: 'a/', isFolder: true }];

    it('starts at the active root and adds one crumb per folder below it', () => {
        expect(buildBreadcrumbs('a/b/c/', rootEntries, 'a/')).toEqual([
            { label: 'Root', path: 'a/' },
            { label: 'b', path: 'a/b/' },
            { label: 'c', path: 'a/b/c/' },
        ]);
    });

    it('labels an unnamed root with its key', () => {
        expect(buildBreadcrumbs('z/', [], 'z/')).toEqual([{ label: 'z/', path: 'z/' }]);
    });

    it('has no crumbs at the top or outside every root', () => {
        expect(buildBreadcrumbs('', rootEntries, 'a/')).toEqual([]);
        expect(buildBreadcrumbs('q/', rootEntries, undefined)).toEqual([]);
    });
});

describe('parentFolder', () => {
    it('goes up one folder inside the active root', () => {
        expect(parentFolder('a/b/c/', 'a/')).toBe('a/b/');
    });

    it('goes back to the top from the root itself or outside every root', () => {
        expect(parentFolder('a/', 'a/')).toBe('');
        expect(parentFolder('q/', undefined)).toBe('');
    });

    it('does not leave a root that sits below the bucket top', () => {
        expect(parentFolder('a/b/c/', 'a/b/c/')).toBe('');
        expect(parentFolder('a/b/c/d/', 'a/b/c/')).toBe('a/b/c/');
    });

    it('stays at the top when already there', () => {
        expect(parentFolder('', 'a/')).toBe('');
    });
});

describe('joinS3Url', () => {
    it('encodes each segment and skips empty ones', () => {
        expect(joinS3Url('bucket', '/a b//c#d.txt')).toBe('https://bucket.s3.amazonaws.com/a%20b/c%23d.txt');
    });
});

describe('datasetIdFromKey', () => {
    it('finds a 24 character id as the last path segment', () => {
        expect(datasetIdFromKey('p/aaaaaaaaaaaaaaaaaaaaaaaa/')).toBe('aaaaaaaaaaaaaaaaaaaaaaaa');
        expect(datasetIdFromKey('aaaaaaaaaaaaaaaaaaaaaaaa')).toBe('aaaaaaaaaaaaaaaaaaaaaaaa');
    });

    it('returns undefined for other keys', () => {
        expect(datasetIdFromKey('p/short/')).toBeUndefined();
        expect(datasetIdFromKey('p/aaaaaaaaaaaaaaaaaaaaaaaa/child/')).toBeUndefined();
    });
});

describe('parseS3Level', () => {
    const listing = (body: string) => `<?xml version="1.0"?><ListBucketResult>${body}</ListBucketResult>`;

    it('reads folders, direct files and paging info', () => {
        const level = parseS3Level(
            listing(`
                <CommonPrefixes><Prefix>p/</Prefix></CommonPrefixes>
                <CommonPrefixes><Prefix>p/sub/</Prefix></CommonPrefixes>
                <Contents><Key>p/</Key></Contents>
                <Contents><Key>p/a.txt</Key><Size>12</Size><LastModified>2020-01-01</LastModified></Contents>
                <Contents><Key>p/deep/b.txt</Key></Contents>
                <IsTruncated>true</IsTruncated>
                <NextContinuationToken>next</NextContinuationToken>`),
            'p/'
        );
        expect(level.folders).toEqual([{ name: 'sub', key: 'p/sub/', isFile: false, isFolder: true }]);
        expect(level.files).toEqual([
            { name: 'a.txt', key: 'p/a.txt', isFile: true, isFolder: false, size: 12, lastModified: '2020-01-01' },
        ]);
        expect(level.isTruncated).toBe(true);
        expect(level.nextContinuationToken).toBe('next');
    });

    it('reports a complete listing when not truncated', () => {
        const level = parseS3Level(listing('<IsTruncated>false</IsTruncated>'), '');
        expect(level).toEqual({ folders: [], files: [], isTruncated: false, nextContinuationToken: undefined });
    });

    it('throws the S3 error message', () => {
        expect(() => parseS3Level('<Error><Message>Access Denied</Message></Error>', '')).toThrow('Access Denied');
    });

    it('throws on text that is not XML', () => {
        expect(() => parseS3Level('not xml <', '')).toThrow('Invalid S3 listing response.');
    });
});
