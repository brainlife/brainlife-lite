import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadPreviewFromUrl, useTextPreviewLoader } from './useTextPreviewLoader';

afterEach(() => vi.unstubAllGlobals());

const stubFetch = (response: object) => vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));

describe('loadPreviewFromUrl', () => {
    it('decodes text content', async () => {
        stubFetch({
            ok: true,
            headers: new Headers({ 'content-type': 'text/plain' }),
            arrayBuffer: async () => new TextEncoder().encode('hello').buffer,
        });
        await expect(loadPreviewFromUrl('/a.txt')).resolves.toEqual({
            content: 'hello',
            contentType: 'text/plain',
            byteLength: 5,
        });
    });

    it('rejects failed, oversized and binary responses', async () => {
        stubFetch({ ok: false, status: 500 });
        await expect(loadPreviewFromUrl('/a')).rejects.toThrow('Failed to load preview (500)');
        stubFetch({ ok: true, headers: new Headers({ 'content-length': String(1024 ** 4) }) });
        await expect(loadPreviewFromUrl('/a')).rejects.toThrow('Preview limited to files smaller than');
        stubFetch({
            ok: true,
            headers: new Headers({ 'content-type': 'application/octet-stream' }),
            arrayBuffer: async () => new Uint8Array([0, 1, 2, 0]).buffer,
        });
        await expect(loadPreviewFromUrl('/a')).rejects.toThrow('looks binary');
    });
});

describe('useTextPreviewLoader', () => {
    const base = { open: true, fileName: 'a.txt', sourceUrl: null, allowJsonFormatting: true };

    it('uses supplied content without fetching', async () => {
        const fetchSpy = vi.fn();
        vi.stubGlobal('fetch', fetchSpy);
        const { result } = renderHook(() => useTextPreviewLoader({ ...base, preview: { content: 'one\ntwo' } }));
        await waitFor(() => expect(result.current.content).toBe('one\ntwo'));
        expect(result.current.contentBytes).toBe(7);
        expect(result.current.hasSource).toBe(true);
        expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('reports an error when the fetch fails', async () => {
        stubFetch({ ok: false, status: 404 });
        const { result } = renderHook(() => useTextPreviewLoader({ ...base, sourceUrl: '/missing.txt' }));
        await waitFor(() => expect(result.current.error).toBe('Failed to load preview (404)'));
        expect(result.current.content).toBe('');
    });

    it('clears content when closed', async () => {
        const { result, rerender } = renderHook((props) => useTextPreviewLoader(props), {
            initialProps: { ...base, preview: { content: 'x' } },
        });
        await waitFor(() => expect(result.current.content).toBe('x'));
        act(() => rerender({ ...base, open: false, preview: { content: 'x' } }));
        await waitFor(() => expect(result.current.content).toBe(''));
        expect(result.current.hasSource).toBe(false);
    });
});
