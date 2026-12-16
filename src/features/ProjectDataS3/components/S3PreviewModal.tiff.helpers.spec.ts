import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadTiffPreviewDataUrl } from './S3PreviewModal.tiff.helpers';

const tiff = vi.hoisted(() => ({ decode: vi.fn(), isBig: vi.fn() }));
vi.mock('@/ui/TiffImageViewer.helpers', () => ({
    TIFF_PREVIEW_RANGE_STEPS: [10, 100],
    TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES: 1000,
    isBigTiffBuffer: tiff.isBig,
    tryDecodeTiffToPngDataUrl: tiff.decode,
}));

const fetchMock = vi.fn();
const head = (headers: Record<string, string>) => ({ headers: new Headers(headers) });
const body = (bytes: number, ok = true, status = 200) => ({
    ok,
    status,
    arrayBuffer: () => Promise.resolve(new ArrayBuffer(bytes)),
});

beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    tiff.isBig.mockReturnValue(false);
    tiff.decode.mockReturnValue(null);
});
afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
});

describe('loadTiffPreviewDataUrl', () => {
    it('refuses when there is no url', async () => {
        await expect(loadTiffPreviewDataUrl('', 5)).rejects.toThrow('Could not generate a URL for this TIFF file.');
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('stops at the first range that decodes, asking for no more bytes than the file has', async () => {
        fetchMock
            .mockResolvedValueOnce(head({ 'content-length': '50', 'accept-ranges': 'bytes' }))
            .mockResolvedValueOnce(body(10))
            .mockResolvedValueOnce(body(50));
        tiff.decode.mockReturnValueOnce(null).mockReturnValueOnce('data:image/png;base64,OK');

        await expect(loadTiffPreviewDataUrl('u', undefined)).resolves.toBe('data:image/png;base64,OK');

        expect(fetchMock).toHaveBeenNthCalledWith(1, 'u', { method: 'HEAD' });
        expect(fetchMock).toHaveBeenNthCalledWith(2, 'u', { headers: { Range: 'bytes=0-9' } });
        expect(fetchMock).toHaveBeenNthCalledWith(3, 'u', { headers: { Range: 'bytes=0-49' } });
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it('stops after the first range that decodes on a larger file', async () => {
        fetchMock
            .mockResolvedValueOnce(head({ 'content-length': '500', 'accept-ranges': 'bytes' }))
            .mockResolvedValue(body(10));
        tiff.decode.mockReturnValueOnce('data:first').mockReturnValue(null);
        await expect(loadTiffPreviewDataUrl('u', undefined)).resolves.toBe('data:first');
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('reads the Accept-Ranges value without caring about case', async () => {
        fetchMock
            .mockResolvedValueOnce(head({ 'content-length': '5', 'accept-ranges': 'Bytes' }))
            .mockResolvedValueOnce(body(5));
        tiff.decode.mockReturnValueOnce('data:ok');
        await loadTiffPreviewDataUrl('u', undefined);
        expect(fetchMock).toHaveBeenNthCalledWith(2, 'u', { headers: { Range: 'bytes=0-4' } });
    });

    it('uses the listed size when the server does not send one', async () => {
        fetchMock.mockResolvedValueOnce(head({ 'accept-ranges': 'bytes' })).mockResolvedValueOnce(body(5));
        tiff.decode.mockReturnValueOnce('data:ok');
        await loadTiffPreviewDataUrl('u', 5);
        expect(fetchMock).toHaveBeenNthCalledWith(2, 'u', { headers: { Range: 'bytes=0-4' } });
    });

    it('stops asking once the whole file has been read', async () => {
        fetchMock.mockResolvedValueOnce(head({ 'content-length': '5', 'accept-ranges': 'bytes' }));
        fetchMock.mockResolvedValueOnce(body(5));
        fetchMock.mockResolvedValueOnce(body(5));
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('Could not decode a quick TIFF preview');
        expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it('fails on a bad range response', async () => {
        fetchMock
            .mockResolvedValueOnce(head({ 'content-length': '500', 'accept-ranges': 'bytes' }))
            .mockResolvedValueOnce(body(0, false, 416));
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('Failed to fetch TIFF preview bytes (416).');
    });

    it('rejects a BigTIFF', async () => {
        fetchMock
            .mockResolvedValueOnce(head({ 'content-length': '500', 'accept-ranges': 'bytes' }))
            .mockResolvedValueOnce(body(10));
        tiff.isBig.mockReturnValue(true);
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('large BigTIFF');
    });

    it('refuses a big file when ranges are not supported', async () => {
        fetchMock.mockResolvedValueOnce(head({ 'content-length': '1001' }));
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('TIFF is very large and byte-range preview');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('loads a small file in full when ranges are not supported', async () => {
        fetchMock.mockResolvedValueOnce(head({ 'content-length': '1000' })).mockResolvedValueOnce(body(1000));
        tiff.decode.mockReturnValueOnce('data:full');
        await expect(loadTiffPreviewDataUrl('u', 5)).resolves.toBe('data:full');
        expect(fetchMock).toHaveBeenNthCalledWith(2, 'u');
    });

    it('fails when the full download fails', async () => {
        fetchMock.mockResolvedValueOnce(head({ 'content-length': '10' })).mockResolvedValueOnce(body(0, false, 500));
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('Failed to fetch TIFF file (500).');
    });

    it('does not download a file of unknown size without ranges', async () => {
        fetchMock.mockResolvedValueOnce(head({}));
        await expect(loadTiffPreviewDataUrl('u', undefined)).rejects.toThrow('Could not decode a quick TIFF preview');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });
});
