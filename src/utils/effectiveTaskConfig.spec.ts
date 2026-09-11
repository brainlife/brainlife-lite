import { describe, expect, it } from 'vitest';
import { effectiveConfigJson, redactEffectiveConfig } from './effectiveTaskConfig';

describe('effective task config redaction', () => {
    it('redacts secrets recursively while retaining reference metadata', () => {
        expect(
            redactEffectiveConfig({
                input: 's3://example/store.ome.zarr',
                access_scheme: 's3',
                source: { access: 's3-prefix', token: 'hidden', credentials: { accessKeyId: 'hidden' } },
                nested: [{ password: 'hidden', integrity: { value: 'etag' } }],
            })
        ).toEqual({
            input: 's3://example/store.ome.zarr',
            access_scheme: 's3',
            source: { access: 's3-prefix', token: '[REDACTED]', credentials: '[REDACTED]' },
            nested: [{ password: '[REDACTED]', integrity: { value: 'etag' } }],
        });
    });

    it('redacts signing parameters but keeps ordinary URL parameters', () => {
        const result = redactEffectiveConfig({
            url: 'https://bucket.example/file?version=2&X-Amz-Credential=secret&X-Amz-Signature=signed#part',
        }) as { url: string };
        const url = new URL(result.url);
        expect(url.searchParams.get('version')).toBe('2');
        expect(url.searchParams.get('X-Amz-Credential')).toBe('[REDACTED]');
        expect(url.searchParams.get('X-Amz-Signature')).toBe('[REDACTED]');
        expect(url.hash).toBe('#part');
        expect(result.url).not.toContain('secret');
        expect(result.url).not.toContain('signed');
    });

    it('returns valid formatted JSON for an empty config', () => {
        expect(JSON.parse(effectiveConfigJson(undefined))).toEqual({});
    });
});
