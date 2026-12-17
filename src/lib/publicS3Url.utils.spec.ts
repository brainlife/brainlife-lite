import { describe, expect, it } from 'vitest';
import { buildPublicS3ObjectUrl, buildPublicS3StoreUrl } from './publicS3Url.utils';

describe('buildPublicS3StoreUrl', () => {
    it('builds an encoded S3 store-root URL without enumerating objects', () => {
        expect(buildPublicS3StoreUrl('public-bucket', 'project/sub 01/image.ome.zarr/')).toBe(
            'https://public-bucket.s3.amazonaws.com/project/sub%2001/image.ome.zarr/'
        );
    });

    it('uses the regional endpoint for the connects bucket', () => {
        expect(buildPublicS3StoreUrl('apex-connects', 'project/image.ome.zarr')).toBe(
            'https://apex-connects.s3.us-east-2.amazonaws.com/project/image.ome.zarr/'
        );
    });

    it('strips leading and trailing slashes and ends with one slash', () => {
        expect(buildPublicS3StoreUrl('bucket', '//a/b.zarr//')).toBe('https://bucket.s3.amazonaws.com/a/b.zarr/');
    });

    it.each([
        ['', 'a/b.zarr'],
        ['bucket', ''],
        ['bucket', '///'],
        ['bucket', 'a/../b.zarr'],
    ])('refuses bucket %j with prefix %j', (bucket, prefix) => {
        expect(() => buildPublicS3StoreUrl(bucket, prefix)).toThrow('Invalid S3 store location');
    });

    it('allows dots that are not a parent-folder step', () => {
        expect(buildPublicS3StoreUrl('bucket', 'a/..b/c.zarr')).toBe('https://bucket.s3.amazonaws.com/a/..b/c.zarr/');
    });
});

describe('buildPublicS3ObjectUrl', () => {
    it('builds an encoded object URL without a trailing slash', () => {
        expect(buildPublicS3ObjectUrl('public-bucket', '/project/sub 01/scan#1.tif/')).toBe(
            'https://public-bucket.s3.amazonaws.com/project/sub%2001/scan%231.tif'
        );
    });

    it('uses the regional endpoint for the connects bucket', () => {
        expect(buildPublicS3ObjectUrl('apex-connects', 'a/b.tif')).toBe(
            'https://apex-connects.s3.us-east-2.amazonaws.com/a/b.tif'
        );
    });

    it.each([
        ['', 'a/b.tif'],
        ['bucket', ''],
        ['bucket', '/'],
        ['bucket', '../b.tif'],
    ])('refuses bucket %j with key %j', (bucket, key) => {
        expect(() => buildPublicS3ObjectUrl(bucket, key)).toThrow('Invalid S3 object location');
    });
});
