import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import plainHttp from './plainHttp';

const send = vi.fn<(request: Request) => Promise<Response>>();
const throughFetch = {
    adapter: 'fetch' as const,
    env: { fetch: (input: URL | Request | string, init?: RequestInit) => send(new Request(input, init)) },
};
const sentHeaders = () => send.mock.calls[0][0].headers;

beforeEach(() => {
    send.mockReset().mockImplementation(async () => new Response('ok'));
    localStorage.setItem('jwt', 'secret-token');
});
afterEach(() => localStorage.clear());

describe('plainHttp', () => {
    it('never sends the signed-in user token', async () => {
        await plainHttp.get('https://bucket.s3.amazonaws.com/file', throughFetch);
        expect(sentHeaders().has('Authorization')).toBe(false);
    });

    it('sends no JSON content type on reads or uploads', async () => {
        await plainHttp.get('https://bucket.s3.amazonaws.com/file', throughFetch);
        await plainHttp.put('https://bucket.s3.amazonaws.com/file', 'text', throughFetch);
        const contentTypes = send.mock.calls.map(([request]) => request.headers.get('Content-Type'));
        expect(contentTypes[0]).toBeNull();
        expect(contentTypes[1]).not.toContain('json');
    });

    it('sets no User-Agent, which would force a CORS preflight in Firefox', async () => {
        await plainHttp.get('https://bucket.s3.amazonaws.com/file', throughFetch);
        expect(sentHeaders().has('User-Agent')).toBe(false);
    });
});
