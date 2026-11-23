import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildCurlCommand, buildDownloadUrl } from './DownloadDatasetsModal.helpers';

beforeEach(() => {
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://brainlife.io/api/warehouse/');
});
afterEach(() => {
    vi.unstubAllEnvs();
});

describe('buildDownloadUrl', () => {
    it('points at the dataset download route with the token in the at query parameter', () => {
        expect(buildDownloadUrl('abc123', 'tok')).toBe(
            'https://brainlife.io/api/warehouse/dataset/download/abc123?at=tok'
        );
    });
    it('url-encodes the token', () => {
        expect(buildDownloadUrl('abc123', 'a+b/c=d&e')).toContain('?at=a%2Bb%2Fc%3Dd%26e');
    });
});

describe('buildCurlCommand', () => {
    it('posts a find by id with limit 1 for a single dataset and pipes to bash', () => {
        const command = buildCurlCommand(['abc123'], 'tok');
        expect(command).toBe(
            `curl -H 'Content-Type: application/json' -H 'Authorization: Bearer tok' ` +
                `-d '{"limit":1,"find":{"_id":["abc123"]}}' -X POST "https://brainlife.io/api/warehouse/dataset/downscript" | bash`
        );
    });
    it('uses the selection count as the limit and lists every id', () => {
        const command = buildCurlCommand(['a', 'b', 'c'], 'tok');
        expect(command).toContain(`-d '{"limit":3,"find":{"_id":["a","b","c"]}}'`);
    });
    it('keeps a token containing a single quote from breaking out of the shell quoting', () => {
        const command = buildCurlCommand(['a'], `to'k`);
        expect(command).toContain(`-H 'Authorization: Bearer to'\\''k'`);
    });
});
