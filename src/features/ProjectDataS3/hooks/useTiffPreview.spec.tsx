import { act, renderHook, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import useTiffPreview from './useTiffPreview';

const loadTiffPreviewDataUrl = vi.hoisted(() => vi.fn());
vi.mock('../components/S3PreviewModal.tiff.helpers', () => ({ loadTiffPreviewDataUrl }));

const file = (name: string, size?: number): S3Item => ({ name, path: name, type: 'file', size, selected: false });

function setup(currentFile: S3Item | undefined, isOpen = true) {
    return renderHook(
        (props: { currentFile: S3Item | undefined; isOpen: boolean }) => {
            const [iframeLoading, setIframeLoading] = useState(false);
            const [iframeError, setIframeError] = useState<string | null>(null);
            const tiffPreviewUrl = useTiffPreview({
                isOpen: props.isOpen,
                currentFile: props.currentFile,
                currentFileUrl: 'url',
                setIframeLoading,
                setIframeError,
            });
            return { tiffPreviewUrl, iframeLoading, iframeError };
        },
        { initialProps: { currentFile, isOpen } }
    );
}

afterEach(() => vi.clearAllMocks());

it('loads a preview for a tiff file and stops the loading state', async () => {
    loadTiffPreviewDataUrl.mockResolvedValue('data:png');
    const { result } = setup(file('a.tif', 7));
    await waitFor(() => expect(result.current.tiffPreviewUrl).toBe('data:png'));
    expect(loadTiffPreviewDataUrl).toHaveBeenCalledWith('url', 7);
    expect(result.current.iframeLoading).toBe(false);
    expect(result.current.iframeError).toBeNull();
});

it('reports a readable error when the preview cannot be made', async () => {
    loadTiffPreviewDataUrl.mockRejectedValue(new Error('too big'));
    const { result } = setup(file('a.tiff'));
    await waitFor(() => expect(result.current.iframeError).toBe('Failed to decode TIFF preview: too big'));
    expect(result.current.tiffPreviewUrl).toBeNull();
    expect(result.current.iframeLoading).toBe(false);
});

it('says unknown error for a non-error rejection', async () => {
    loadTiffPreviewDataUrl.mockRejectedValue('x');
    const { result } = setup(file('a.tif'));
    await waitFor(() => expect(result.current.iframeError).toBe('Failed to decode TIFF preview: unknown error'));
});

it('does not load for other files, while closed, or with no file', () => {
    setup(file('a.png'));
    setup(file('a.tif'), false);
    setup(undefined);
    expect(loadTiffPreviewDataUrl).not.toHaveBeenCalled();
});

it('drops the preview when moving to a non-tiff file and ignores a stale result', async () => {
    let resolveFirst: (v: string) => void = () => undefined;
    loadTiffPreviewDataUrl.mockReturnValueOnce(
        new Promise<string>((resolve) => {
            resolveFirst = resolve;
        })
    );
    const { result, rerender } = setup(file('a.tif'));
    rerender({ currentFile: file('b.png'), isOpen: true });
    await act(async () => {
        resolveFirst('data:stale');
        await Promise.resolve();
    });
    expect(result.current.tiffPreviewUrl).toBeNull();
});

it('ignores an error from a decode that was replaced by another file', async () => {
    let rejectFirst: (e: Error) => void = () => undefined;
    loadTiffPreviewDataUrl.mockReturnValueOnce(
        new Promise<string>((_resolve, reject) => {
            rejectFirst = reject;
        })
    );
    const { result, rerender } = setup(file('a.tif'));
    rerender({ currentFile: file('b.png'), isOpen: true });
    await act(async () => {
        rejectFirst(new Error('stale'));
        await Promise.resolve();
    });
    expect(result.current.iframeError).toBeNull();
});

it('ignores an error that arrives after the preview was unmounted', async () => {
    let rejectFirst: (e: Error) => void = () => undefined;
    const setIframeError = vi.fn();
    loadTiffPreviewDataUrl.mockReturnValueOnce(
        new Promise<string>((_resolve, reject) => {
            rejectFirst = reject;
        })
    );
    const { unmount } = renderHook(() =>
        useTiffPreview({
            isOpen: true,
            currentFile: file('a.tif'),
            currentFileUrl: 'url',
            setIframeLoading: vi.fn(),
            setIframeError,
        })
    );
    unmount();
    await act(async () => {
        rejectFirst(new Error('late'));
        await Promise.resolve();
    });
    expect(setIframeError).not.toHaveBeenCalledWith(expect.stringContaining('late'));
});
