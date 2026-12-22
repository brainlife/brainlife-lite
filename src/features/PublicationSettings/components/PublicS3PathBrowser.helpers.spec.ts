import {
    buildBreadcrumbs,
    formatDate,
    normalizePrefix,
    parentPathWithinRoot,
    parentPrefix,
    parseS3Listing,
} from './PublicS3PathBrowser.helpers';

describe('PublicS3PathBrowser.helpers', () => {
    it('normalizes prefixes', () => {
        expect(normalizePrefix('  /a/b ')).toBe('a/b/');
        expect(normalizePrefix('a/')).toBe('a/');
        expect(normalizePrefix('  ')).toBe('');
    });

    it('formats dates and ignores bad ones', () => {
        expect(formatDate(undefined)).toBe('');
        expect(formatDate('nope')).toBe('');
        expect(formatDate('2024-01-02T12:00:00Z')).not.toBe('');
    });

    it('builds breadcrumbs from the root', () => {
        expect(buildBreadcrumbs('root', 'root/a/b/')).toEqual([
            { label: 'root', path: 'root/' },
            { label: 'a', path: 'root/a/' },
            { label: 'b', path: 'root/a/b/' },
        ]);
        expect(buildBreadcrumbs('', '')).toEqual([{ label: 'root', path: '' }]);
    });

    it('parses folders before files and skips nested or self entries', () => {
        const xml = `<ListBucketResult>
            <CommonPrefixes><Prefix>p/zdir/</Prefix></CommonPrefixes>
            <CommonPrefixes><Prefix>p/</Prefix></CommonPrefixes>
            <Contents><Key>p/</Key></Contents>
            <Contents><Key>p/b.txt</Key><Size>5</Size><LastModified>2024-01-01T00:00:00Z</LastModified></Contents>
            <Contents><Key>p/a.txt</Key><Size>3</Size></Contents>
            <Contents><Key>p/c.txt</Key></Contents>
            <Contents><Key>p/x/y.txt</Key></Contents>
        </ListBucketResult>`;
        const items = parseS3Listing(xml, 'p/');
        expect(items.map((item) => item.key)).toEqual(['zdir', 'a.txt', 'b.txt', 'c.txt']);
        expect(items[0].isFolder).toBe(true);
        expect(items[1]).toMatchObject({ size: 3, lastModified: undefined });
        expect(items[2]).toMatchObject({ size: 5, lastModified: '2024-01-01T00:00:00Z' });
        expect(items[3].size).toBe(0);
    });

    it('throws the S3 error message', () => {
        expect(() => parseS3Listing('<Error><Message>Denied</Message></Error>', 'p/')).toThrow('Denied');
    });

    it('finds the parent prefix of a path', () => {
        expect(parentPrefix('root/a/b.txt', 'root/')).toBe('root/a/');
        expect(parentPrefix('root/a/', 'root/')).toBe('root/');
        expect(parentPrefix('solo', 'root/')).toBe('root/');
        expect(parentPrefix('other/a/b.txt', 'root/')).toBe('root/');
    });

    it('goes up but not above the root', () => {
        expect(parentPathWithinRoot('root/a/b/', 'root/')).toBe('root/a/');
        expect(parentPathWithinRoot('root/a/', 'root/')).toBe('root/');
        expect(parentPathWithinRoot('root/', 'root/')).toBe('root/');
        expect(parentPathWithinRoot('a/', '')).toBe('');
        expect(parentPathWithinRoot('other/a/b/', 'root/')).toBe('root/');
    });
});
