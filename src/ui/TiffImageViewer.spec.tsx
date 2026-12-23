import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import plainHttp from '@/lib/plainHttp';
import TiffImageViewer from './TiffImageViewer';

vi.mock('@/lib/plainHttp', () => ({ default: { head: vi.fn(), get: vi.fn() } }));
const head = vi.mocked(plainHttp.head);
const get = vi.mocked(plainHttp.get);

const tiff = vi.hoisted(() => ({ decode: vi.fn(), isBig: vi.fn() }));
vi.mock('./TiffImageViewer.helpers', () => ({
    TIFF_PREVIEW_RANGE_STEPS: [10, 100],
    TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES: 1000,
    isBigTiffBuffer: tiff.isBig,
    tryDecodeTiffToPngDataUrl: tiff.decode,
}));

const PNG = 'data:image/png;base64,OK';
const answerHead = (headers: Record<string, string>, status = 200) => head.mockResolvedValue({ status, headers });
const answerGet = (bytes: number, status = 200) => get.mockResolvedValueOnce({ status, data: new ArrayBuffer(bytes) });
const requestedRanges = () => get.mock.calls.map(([, config]) => config?.headers?.Range);

const renderViewer = (fileSize?: number) =>
    render(<TiffImageViewer fileUrl="https://bucket.example/scan.tif" fileName="scan.tif" fileSize={fileSize} />);

beforeEach(() => {
    tiff.isBig.mockReturnValue(false);
    tiff.decode.mockReturnValue(null);
});
afterEach(() => vi.resetAllMocks());

it('reads growing ranges until one decodes, asking for no more bytes than the file has', async () => {
    answerHead({ 'content-length': '50', 'accept-ranges': 'Bytes' });
    answerGet(10, 206);
    answerGet(50, 206);
    tiff.decode.mockReturnValueOnce(null).mockReturnValueOnce(PNG);
    renderViewer();
    expect(await screen.findByRole('img', { name: 'scan.tif' })).toHaveAttribute('src', PNG);
    expect(requestedRanges()).toEqual(['bytes=0-9', 'bytes=0-49']);
});

it('uses the known file size when the server does not send one', async () => {
    answerHead({ 'accept-ranges': 'bytes' });
    answerGet(5, 206);
    tiff.decode.mockReturnValueOnce(PNG);
    renderViewer(5);
    await screen.findByRole('img');
    expect(requestedRanges()).toEqual(['bytes=0-4']);
});

it('reads a small file whole when the server has no range support', async () => {
    answerHead({ 'content-length': '1000' });
    answerGet(1000);
    tiff.decode.mockReturnValueOnce(PNG);
    renderViewer();
    await screen.findByRole('img');
    expect(requestedRanges()).toEqual([undefined]);
});

it('stops when the headers cannot be read', async () => {
    answerHead({}, 403);
    renderViewer();
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not access TIFF (403).');
    expect(get).not.toHaveBeenCalled();
});

it('refuses a large file without range support before reading it', async () => {
    answerHead({ 'content-length': '1001' });
    renderViewer();
    expect(await screen.findByRole('alert')).toHaveTextContent('too large for a browser preview');
    expect(get).not.toHaveBeenCalled();
});

it.each([
    { acceptRanges: 'bytes', message: 'Could not read TIFF preview (416).' },
    { acceptRanges: 'none', message: 'Could not read TIFF (416).' },
])('shows "$message" when the read fails', async ({ acceptRanges, message }) => {
    answerHead({ 'content-length': '500', 'accept-ranges': acceptRanges });
    answerGet(0, 416);
    renderViewer();
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
});

it('refuses a BigTIFF', async () => {
    answerHead({ 'content-length': '500', 'accept-ranges': 'bytes' });
    answerGet(10, 206);
    tiff.isBig.mockReturnValue(true);
    renderViewer();
    expect(await screen.findByRole('alert')).toHaveTextContent('BigTIFF needs a pyramidal preview');
});
