import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import plainHttp from '@/lib/plainHttp';
import { loadTiffPreviewDataUrl } from './S3PreviewModal.tiff.helpers';

const tiff = vi.hoisted(() => ({ decode: vi.fn(), isBig: vi.fn() }));
vi.mock('@/ui/TiffImageViewer.helpers', () => ({
    TIFF_PREVIEW_RANGE_STEPS: [10, 100],
    TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES: 1000,
    isBigTiffBuffer: tiff.isBig,
    tryDecodeTiffToPngDataUrl: tiff.decode,
}));

vi.mock('@/lib/plainHttp', () => ({ default: { head: vi.fn(), get: vi.fn() } }));
const head = vi.mocked(plainHttp.head);
const get = vi.mocked(plainHttp.get);
const answerHead = (headers: Record<string, string>, status = 200) => head.mockResolvedValueOnce({ status, headers });
const body = (bytes: number, status = 200) => ({ status, data: new ArrayBuffer(bytes) });
const range = (value: string) => expect.objectContaining({ headers: { Range: value } });

beforeEach(() => {
    tiff.isBig.mockReturnValue(false);
    tiff.decode.mockReturnValue(null);
});
afterEach(() => {
    vi.resetAllMocks();
});

describe('loadTiffPreviewDataUrl', () => {
    it('refuses when there is no url', async () => {
        await expect(loadTiffPreviewDataUrl('', 5)).rejects.toThrow('Could not generate a URL for this TIFF file.');
        expect(head).not.toHaveBeenCalled();
        expect(get).not.toHaveBeenCalled();
    });

    it('stops at the first range that decodes, asking for no more bytes than the file has', async () => {
        answerHead({ 'content-length': '50', 'accept-ranges': 'bytes' });
        get.mockResolvedValueOnce(body(10)).mockResolvedValueOnce(body(50));
        tiff.decode.mockReturnValueOnce(null).mockReturnValueOnce('data:image/png;base64,OK');

        await expect(loadTiffPreviewDataUrl('u', undefined)).resolves.toBe('data:image/png;base64,OK');

        expect(head).toHaveBeenCalledWith('u', expect.anything());
        expect(get).toHaveBeenNthCalledWith(1, 'u', range('bytes=0-9'));
        expect(get).toHaveBeenNthCalledWith(2, 'u', range('bytes=0-49'));
        expect(get).toHaveBeenCalledTimes(2);
    });

    it('stops after the first range that decodes on a larger file', async () => {
        answerHead({ 'content-length': '500', 'accept-ranges': 'bytes' });
        get.mockResolvedValue(body(10));
        tiff.decode.mockReturnValueOnce('data:first').mockReturnValue(null);
        await expect(loadTiffPreviewDataUrl('u', undefined)).resolves.toBe('data:first');
        expect(get).toHaveBeenCalledTimes(1);
    });

    it('reads the Accept-Ranges value without caring about case', async () => {
        answerHead({ 'content-length': '5', 'accept-ranges': 'Bytes' });
        get.mockResolvedValueOnce(body(5));
        tiff.decode.mockReturnValueOnce('data:ok');
        await loadTiffPreviewDataUrl('u', undefined);
        expect(get).toHaveBeenNthCalledWith(1, 'u', range('bytes=0-4'));
    });

    it('uses the listed size when the server does not send one', async () => {
        answerHead({ 'accept-ranges': 'bytes' });
        get.mockResolvedValueOnce(body(5));
        tiff.decode.mockReturnValueOnce('data:ok');
        await loadTiffPreviewDataUrl('u', 5);
        expect(get).toHaveBeenNthCalledWith(1, 'u', range('bytes=0-4'));
    });

    it('stops asking once the whole file has been read', async () => {
        answerHead({ 'content-length': '5', 'accept-ranges': 'bytes' });
        get.mockResolvedValueOnce(body(5));
        get.mockResolvedValueOnce(body(5));
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('Could not decode a quick TIFF preview');
        expect(get).toHaveBeenCalledTimes(2);
    });

    it('fails on a bad range response', async () => {
        answerHead({ 'content-length': '500', 'accept-ranges': 'bytes' });
        get.mockResolvedValueOnce(body(0, 416));
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('Failed to fetch TIFF preview bytes (416).');
    });

    it('rejects a BigTIFF', async () => {
        answerHead({ 'content-length': '500', 'accept-ranges': 'bytes' });
        get.mockResolvedValueOnce(body(10));
        tiff.isBig.mockReturnValue(true);
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('large BigTIFF');
    });

    it('goes on with the listed size when the header request is refused', async () => {
        answerHead({}, 403);
        get.mockResolvedValueOnce(body(5));
        tiff.decode.mockReturnValueOnce('data:ok');
        await expect(loadTiffPreviewDataUrl('u', 5)).resolves.toBe('data:ok');
    });

    it('refuses a big file when ranges are not supported', async () => {
        answerHead({ 'content-length': '1001' });
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('TIFF is very large and byte-range preview');
        expect(get).not.toHaveBeenCalled();
    });

    it('loads a small file in full when ranges are not supported', async () => {
        answerHead({ 'content-length': '1000' });
        get.mockResolvedValueOnce(body(1000));
        tiff.decode.mockReturnValueOnce('data:full');
        await expect(loadTiffPreviewDataUrl('u', 5)).resolves.toBe('data:full');
        expect(get).toHaveBeenCalledWith('u', expect.objectContaining({ headers: {} }));
    });

    it('fails when the full download fails', async () => {
        answerHead({ 'content-length': '10' });
        get.mockResolvedValueOnce(body(0, 500));
        await expect(loadTiffPreviewDataUrl('u', 5)).rejects.toThrow('Failed to fetch TIFF file (500).');
    });

    it('does not download a file of unknown size without ranges', async () => {
        answerHead({});
        await expect(loadTiffPreviewDataUrl('u', undefined)).rejects.toThrow('Could not decode a quick TIFF preview');
        expect(get).not.toHaveBeenCalled();
    });
});
