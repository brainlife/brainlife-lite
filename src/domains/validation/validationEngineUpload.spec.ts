import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import plainHttp from '@/lib/plainHttp';
import { putUploadPart } from './validationEngineUpload';

const originalAdapter = plainHttp.defaults.adapter;
const sent: { url?: string; method?: string; data: unknown; headers: Record<string, unknown> }[] = [];

beforeEach(() => {
    sent.length = 0;
    localStorage.setItem('jwt', 'secret-token');
    plainHttp.defaults.adapter = async (config) => {
        sent.push({ url: config.url, method: config.method, data: config.data, headers: config.headers.toJSON() });
        config.onUploadProgress?.({ loaded: 3, bytes: 3, lengthComputable: true });
        return { data: '', status: 200, statusText: 'OK', headers: { etag: '"part-1"' }, config };
    };
});
afterEach(() => {
    plainHttp.defaults.adapter = originalAdapter;
    localStorage.clear();
});

describe('putUploadPart', () => {
    it('sends the part to storage as raw bytes, without the user token', async () => {
        const part = new Blob(['abc']);
        const loaded: number[] = [];

        const response = await putUploadPart('https://bucket.s3.amazonaws.com/part', part, (bytes) =>
            loaded.push(bytes)
        );

        expect(sent).toHaveLength(1);
        expect(sent[0]).toMatchObject({ url: 'https://bucket.s3.amazonaws.com/part', method: 'put', data: part });
        expect(sent[0].headers['Content-Type']).toBe('application/octet-stream');
        expect(sent[0].headers).not.toHaveProperty('Authorization');
        expect(loaded).toEqual([3]);
        expect(response.headers.etag).toBe('"part-1"');
    });
});
