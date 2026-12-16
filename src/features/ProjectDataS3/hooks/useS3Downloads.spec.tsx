import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { S3Item } from '../s3.helpers';
import useS3Downloads from './useS3Downloads';

const mocks = vi.hoisted(() => ({
    enqueueSnackbar: vi.fn(),
    downloadFile: vi.fn(),
    downloadMultiple: vi.fn(),
    singlePending: { value: false },
    saveBlob: vi.fn(),
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: mocks.enqueueSnackbar }) }));
vi.mock('@/domains/taskFile/useDownloadSingleFile', () => ({
    default: () => ({ mutateAsync: mocks.downloadFile, isPending: mocks.singlePending.value }),
}));
vi.mock('@/domains/taskFile/useDownloadMultipleFiles', () => ({
    default: () => ({ mutateAsync: mocks.downloadMultiple }),
}));
vi.mock('../s3.helpers', async (importOriginal) => ({
    ...(await importOriginal<typeof import('../s3.helpers')>()),
    saveBlob: mocks.saveBlob,
}));

const file = (name: string, size?: number): S3Item => ({ name, path: `d/${name}`, type: 'file', size, selected: true });
const folder: S3Item = { name: 'sub', path: 'd/sub/', type: 'folder', selected: true };

beforeEach(() => {
    vi.clearAllMocks();
    mocks.singlePending.value = false;
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

it('downloads a file, saves it under the server filename and reports success', async () => {
    mocks.downloadFile.mockResolvedValue({
        data: 'x',
        headers: { 'content-type': 'text/plain', 'content-disposition': 'attachment; filename="server.txt"' },
    });
    const { result } = renderHook(() => useS3Downloads('p1', 'd/', []));

    await act(() => result.current.handleDownloadSingleFile(file('a.txt')));

    expect(mocks.downloadFile).toHaveBeenCalledWith(expect.objectContaining({ projectId: 'p1', filePath: 'd/a.txt' }));
    const [blob, filename] = mocks.saveBlob.mock.calls[0] as [Blob, string];
    expect(filename).toBe('server.txt');
    expect(blob.type).toBe('text/plain');
    expect(mocks.enqueueSnackbar).toHaveBeenCalledWith('Download complete', { variant: 'success' });
    expect(result.current.openSnackbar).toBe(false);
    expect(result.current.downloadProgress).toBeUndefined();
});

it('falls back to the item name and a binary type for a single file', async () => {
    mocks.downloadFile.mockResolvedValue({ data: 'x', headers: {} });
    const { result } = renderHook(() => useS3Downloads('p1', '', []));

    await act(() => result.current.handleDownloadSingleFile(file('a.txt')));

    const [blob, filename] = mocks.saveBlob.mock.calls[0] as [Blob, string];
    expect(filename).toBe('a.txt');
    expect(blob.type).toBe('application/octet-stream');
});

it('shows progress using the file size as the total, then falls back to the event total', async () => {
    let resolveDownload: (value: unknown) => void = () => undefined;
    mocks.downloadFile.mockImplementation(
        () =>
            new Promise((resolve) => {
                resolveDownload = resolve;
            })
    );
    const { result } = renderHook(() => useS3Downloads('p1', '', []));

    let pending: Promise<void> = Promise.resolve();
    act(() => {
        pending = result.current.handleDownloadSingleFile(file('a.txt', 200));
    });
    expect(result.current.openSnackbar).toBe(true);

    const { onDownloadProgress } = mocks.downloadFile.mock.calls[0][0] as {
        onDownloadProgress: (e: { loaded: number; total?: number }) => void;
    };
    act(() => onDownloadProgress({ loaded: 50, total: 999 }));
    expect(result.current.downloadProgress).toEqual({
        type: 'single',
        progress: 50,
        total: 200,
        percentageComplete: 25,
    });

    await act(async () => {
        resolveDownload({ data: 'x', headers: {} });
        await pending;
    });
});

it('uses the event total when the file size is unknown', async () => {
    mocks.downloadFile.mockResolvedValue({ data: 'x', headers: {} });
    const { result } = renderHook(() => useS3Downloads('p1', '', []));
    await act(() => result.current.handleDownloadSingleFile(file('a.txt')));
    const { onDownloadProgress } = mocks.downloadFile.mock.calls[0][0] as {
        onDownloadProgress: (e: { loaded: number; total?: number }) => void;
    };
    act(() => onDownloadProgress({ loaded: 10, total: 40 }));
    expect(result.current.downloadProgress).toEqual({
        type: 'single',
        progress: 10,
        total: 40,
        percentageComplete: 25,
    });
});

it('reports a failed single download and closes the progress card', async () => {
    mocks.downloadFile.mockRejectedValue(new Error('boom'));
    const { result } = renderHook(() => useS3Downloads('p1', '', []));
    await act(() => result.current.handleDownloadSingleFile(file('a.txt')));
    expect(mocks.enqueueSnackbar).toHaveBeenCalledWith('Error downloading file', { variant: 'error' });
    expect(result.current.openSnackbar).toBe(false);
    expect(mocks.saveBlob).not.toHaveBeenCalled();
});

it('ignores a single download without a project or while one is already running', async () => {
    const { result } = renderHook(() => useS3Downloads(undefined, '', []));
    await act(() => result.current.handleDownloadSingleFile(file('a.txt')));
    mocks.singlePending.value = true;
    const pendingHook = renderHook(() => useS3Downloads('p1', '', []));
    await act(() => pendingHook.result.current.handleDownloadSingleFile(file('a.txt')));
    expect(mocks.downloadFile).not.toHaveBeenCalled();
});

it('downloads a folder as a tar for the current path with the multiple-download fallbacks', async () => {
    mocks.downloadMultiple.mockResolvedValue({ data: 'x', headers: {} });
    vi.spyOn(Date, 'now').mockReturnValue(123);
    const { result } = renderHook(() => useS3Downloads('p1', 'd/', []));

    act(() => result.current.handleItemDownload(folder));

    await waitFor(() => expect(mocks.saveBlob).toHaveBeenCalled());
    expect(mocks.downloadMultiple).toHaveBeenCalledWith(
        expect.objectContaining({ projectId: 'p1', currentPrefix: 'd/', items: [folder] })
    );
    const [blob, filename] = mocks.saveBlob.mock.calls[0] as [Blob, string];
    expect(filename).toBe('selected_items_123.tar');
    expect(blob.type).toBe('application/x-tar');
});

it('shows multiple-download progress from the event total only', async () => {
    mocks.downloadMultiple.mockResolvedValue({ data: 'x', headers: {} });
    const { result } = renderHook(() => useS3Downloads('p1', '', []));
    act(() => {
        result.current.handleItemDownload(folder);
    });
    await waitFor(() => expect(mocks.downloadMultiple).toHaveBeenCalled());
    const { onDownloadProgressCallback } = mocks.downloadMultiple.mock.calls[0][0] as {
        onDownloadProgressCallback: (e: { loaded: number; total?: number }) => void;
    };
    act(() => onDownloadProgressCallback({ loaded: 1, total: 4 }));
    expect(result.current.downloadProgress).toEqual({
        type: 'multiple',
        progress: 1,
        total: 4,
        percentageComplete: 25,
    });
});

it('reports a failed multiple download', async () => {
    mocks.downloadMultiple.mockRejectedValue(new Error('boom'));
    const { result } = renderHook(() => useS3Downloads('p1', '', []));
    act(() => {
        result.current.handleItemDownload(folder);
    });
    await waitFor(() => expect(mocks.enqueueSnackbar).toHaveBeenCalledWith('Error downloading', { variant: 'error' }));
    expect(result.current.openSnackbar).toBe(false);
});

it('downloads a single selected file on its own and anything else as a tar', async () => {
    mocks.downloadFile.mockResolvedValue({ data: 'x', headers: {} });
    mocks.downloadMultiple.mockResolvedValue({ data: 'x', headers: {} });

    const one = renderHook(() => useS3Downloads('p1', '', [file('a.txt')]));
    await act(() => one.result.current.handleSelectedDownload());
    expect(mocks.downloadFile).toHaveBeenCalledTimes(1);
    expect(mocks.downloadMultiple).not.toHaveBeenCalled();

    const many = renderHook(() => useS3Downloads('p1', '', [file('a.txt'), file('b.txt')]));
    await act(() => many.result.current.handleSelectedDownload());
    expect(mocks.downloadMultiple).toHaveBeenCalledTimes(1);

    const none = renderHook(() => useS3Downloads('p1', '', []));
    await act(() => none.result.current.handleSelectedDownload());
    expect(mocks.downloadFile).toHaveBeenCalledTimes(1);
    expect(mocks.downloadMultiple).toHaveBeenCalledTimes(1);
});

it('downloads a clicked file directly', async () => {
    mocks.downloadFile.mockResolvedValue({ data: 'x', headers: {} });
    const { result } = renderHook(() => useS3Downloads('p1', '', []));
    act(() => result.current.handleItemDownload(file('a.txt')));
    await waitFor(() => expect(mocks.saveBlob).toHaveBeenCalled());
    expect(mocks.downloadMultiple).not.toHaveBeenCalled();
});

it('sends exactly one selected folder to the multiple-item download', async () => {
    mocks.downloadMultiple.mockResolvedValue({ data: 'x', headers: {} });
    const { result } = renderHook(() => useS3Downloads('p1', 'd/', [folder]));
    await act(() => result.current.handleSelectedDownload());
    expect(mocks.downloadMultiple).toHaveBeenCalledWith(expect.objectContaining({ items: [folder] }));
    expect(mocks.downloadFile).not.toHaveBeenCalled();
});

it('clears the progress when a multiple download fails part way', async () => {
    let rejectDownload: (error: Error) => void = () => undefined;
    mocks.downloadMultiple.mockImplementation(
        () =>
            new Promise((_resolve, reject) => {
                rejectDownload = reject;
            })
    );
    const { result } = renderHook(() => useS3Downloads('p1', '', []));
    act(() => {
        result.current.handleItemDownload(folder);
    });
    const { onDownloadProgressCallback } = mocks.downloadMultiple.mock.calls[0][0] as {
        onDownloadProgressCallback: (e: { loaded: number; total?: number }) => void;
    };
    act(() => onDownloadProgressCallback({ loaded: 1, total: 4 }));
    expect(result.current.downloadProgress).toBeDefined();
    await act(async () => rejectDownload(new Error('boom')));
    expect(result.current.downloadProgress).toBeUndefined();
});
