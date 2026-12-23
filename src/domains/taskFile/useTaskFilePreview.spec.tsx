import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ReactNode, useState } from 'react';
import { AxiosRequestConfig } from 'axios';
import { ITaskDiagnosticPreview } from '@/domains/taskDiagnostic/TaskDiagnostics.model';
import { TASK_FILE_PREVIEW_MAX_BYTES } from './taskFileQueries';
import { useTaskFilePreview } from './useTaskFilePreview';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});
afterEach(cleanup);
function Wrapper({ children }: { children: ReactNode }) {
    const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
const awsData = (offset = 0): ITaskDiagnosticPreview => ({
    path: 'output.log',
    text: `page at ${offset}`,
    offset,
    size: 150000,
    binary: false,
    truncated: true,
    ...(offset + 65536 < 150000 ? { nextOffset: offset + 65536 } : {}),
});
const bytes = (text: string) => new TextEncoder().encode(text).buffer;

it('pins AWS previews to the current run and pages in bounded excerpts from the start', async () => {
    mocks.get.mockImplementation((_: string, options: AxiosRequestConfig) =>
        Promise.resolve({ data: awsData(options.params.offset ?? 84464) })
    );
    const { result } = renderHook(() => useTaskFilePreview({ taskId: 'task', awsRunId: 'run', path: 'output.log' }), {
        wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.data?.text).toBe('page at 0'));
    expect(mocks.get.mock.calls[0][1].params).toEqual({ runId: 'run', p: 'output.log', offset: 0 });
    expect(result.current.maxPreviewBytes).toBe(65536);
    expect(result.current.canNext).toBe(true);
    act(() => result.current.nextPage());
    await waitFor(() => expect(result.current.data?.offset).toBe(65536));
    expect(result.current.canPrevious).toBe(true);
    act(() => result.current.previousPage());
    await waitFor(() => expect(result.current.data?.offset).toBe(0));
    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.goToEnd());
    await waitFor(() => expect(result.current.data?.offset).toBe(84464));
    expect(result.current.canNext).toBe(false);
    act(() => result.current.previousPage());
    await waitFor(() => expect(result.current.data?.offset).toBe(18928));
    expect(mocks.get.mock.calls.every(([url]) => url.includes('/s3preview'))).toBe(true);
});

it('keeps SSH JSON source as text and does not offer fake pagination', async () => {
    const source = '{\n  "answer": 42, "name": "café"\n}\n';
    mocks.get.mockResolvedValue({ data: bytes(source), headers: { 'content-type': 'application/json' } });
    const { result } = renderHook(() => useTaskFilePreview({ taskId: 'ssh', path: 'nested/config.json', size: 50 }), {
        wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.data?.text).toBe(source));
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringContaining('task/download/ssh/nested/config.json?'),
        expect.objectContaining({ responseType: 'arraybuffer', signal: expect.any(AbortSignal) })
    );
    expect(result.current.data).toMatchObject({
        contentType: 'application/json',
        byteLength: new TextEncoder().encode(source).length,
        offset: 0,
        binary: false,
        truncated: false,
    });
    expect(result.current.canNext).toBe(false);
    expect(result.current.canPrevious).toBe(false);
    act(() => {
        result.current.nextPage();
        result.current.goToEnd();
    });
    expect(mocks.get).toHaveBeenCalledTimes(1);
});

it('marks binary content without turning it into text', async () => {
    mocks.get.mockResolvedValue({ data: new Uint8Array([0, 255, 1, 2]).buffer });
    const { result } = renderHook(() => useTaskFilePreview({ taskId: 'ssh', path: 'volume.nii' }), {
        wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.data?.binary).toBe(true));
    expect(result.current.data?.text).toBe('');
});

it('refuses known oversized SSH files before requesting them', async () => {
    const { result } = renderHook(
        () => useTaskFilePreview({ taskId: 'ssh', path: 'large.log', size: TASK_FILE_PREVIEW_MAX_BYTES + 1 }),
        { wrapper: Wrapper }
    );
    await waitFor(() => expect(result.current.error).toContain('1 MiB limit'));
    expect(result.current.canRetry).toBe(false);
    expect(mocks.get).not.toHaveBeenCalled();
});

it('aborts an unknown-size SSH response as soon as it exceeds the preview cap', async () => {
    let options!: AxiosRequestConfig;
    mocks.get.mockImplementation((_: string, config: AxiosRequestConfig) => {
        options = config;
        return new Promise((_, reject) =>
            config.signal?.addEventListener?.('abort', () => reject(new Error('cancelled')))
        );
    });
    const { result } = renderHook(() => useTaskFilePreview({ taskId: 'ssh', path: 'unknown.log' }), {
        wrapper: Wrapper,
    });
    await waitFor(() => expect(mocks.get).toHaveBeenCalledTimes(1));
    act(() =>
        options.onDownloadProgress?.({
            loaded: TASK_FILE_PREVIEW_MAX_BYTES + 1,
            bytes: TASK_FILE_PREVIEW_MAX_BYTES + 1,
            lengthComputable: false,
        })
    );
    await waitFor(() => expect(result.current.error).toContain('1 MiB limit'));
    expect(options.signal?.aborted).toBe(true);
    expect(result.current.data).toBeUndefined();
    expect(result.current.canRetry).toBe(false);
});

it('also rejects an oversized response if progress callbacks are unavailable', async () => {
    mocks.get.mockResolvedValue({ data: new ArrayBuffer(TASK_FILE_PREVIEW_MAX_BYTES + 1) });
    const { result } = renderHook(() => useTaskFilePreview({ taskId: 'ssh', path: 'unknown.log' }), {
        wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.error).toContain('1 MiB limit'));
    expect(result.current.data).toBeUndefined();
});

it('aborts a closed SSH preview and ignores a late response', async () => {
    let resolve!: (value: { data: ArrayBuffer }) => void;
    mocks.get.mockImplementation(
        () =>
            new Promise((done) => {
                resolve = done;
            })
    );
    const { result, rerender } = renderHook(
        ({ enabled }) => useTaskFilePreview({ taskId: 'ssh', path: 'output.log', enabled }),
        { wrapper: Wrapper, initialProps: { enabled: true } }
    );
    await waitFor(() => expect(mocks.get).toHaveBeenCalledTimes(1));
    const signal = mocks.get.mock.calls[0][1].signal as AbortSignal;
    rerender({ enabled: false });
    await waitFor(() => expect(signal.aborted).toBe(true));
    await act(async () => resolve({ data: bytes('late content') }));
    expect(result.current.data).toBeUndefined();
});

it('does not replace a new run preview with an old response', async () => {
    let resolveOld!: (value: { data: ITaskDiagnosticPreview }) => void;
    mocks.get.mockImplementation((_: string, options: AxiosRequestConfig) =>
        options.params.runId === 'old'
            ? new Promise((resolve) => {
                  resolveOld = resolve;
              })
            : Promise.resolve({ data: { ...awsData(), text: 'new run' } })
    );
    const { result, rerender } = renderHook(
        ({ awsRunId }) => useTaskFilePreview({ taskId: 'task', awsRunId, path: 'output.log' }),
        { wrapper: Wrapper, initialProps: { awsRunId: 'old' } }
    );
    await waitFor(() => expect(mocks.get).toHaveBeenCalledTimes(1));
    const signal = mocks.get.mock.calls[0][1].signal as AbortSignal;
    rerender({ awsRunId: 'new' });
    await waitFor(() => expect(result.current.data?.text).toBe('new run'));
    expect(signal.aborted).toBe(true);
    await act(async () => resolveOld({ data: { ...awsData(), text: 'old run' } }));
    expect(result.current.data?.text).toBe('new run');
});

it.each([undefined, 'TASK_RUN_CHANGED'])(
    'invalidates the run and hides cached content after run conflict %s',
    async (code) => {
        mocks.get
            .mockResolvedValueOnce({ data: awsData() })
            .mockRejectedValue({ response: { status: 409, data: { code, message: 'Run changed' } } });
        const onRunInvalidated = vi.fn();
        const { result, rerender } = renderHook(
            ({ enabled }) =>
                useTaskFilePreview({ taskId: 'task', awsRunId: 'run', path: 'output.log', enabled, onRunInvalidated }),
            { wrapper: Wrapper, initialProps: { enabled: true } }
        );
        await waitFor(() => expect(result.current.data?.text).toBe('page at 0'));
        act(() => result.current.refresh());
        await waitFor(() => expect(result.current.invalidated).toBe(true));
        expect(result.current.data).toBeUndefined();
        expect(onRunInvalidated).toHaveBeenCalled();
        rerender({ enabled: false });
        rerender({ enabled: true });
        act(() => result.current.refresh());
        expect(result.current.data).toBeUndefined();
        expect(mocks.get).toHaveBeenCalledTimes(2);
    }
);

it('uses friendly errors and only allows retry for transient failures', async () => {
    mocks.get.mockRejectedValue({ response: { status: 404, data: { message: 'CastError in Mongo internals' } } });
    const { result } = renderHook(() => useTaskFilePreview({ taskId: 'task', awsRunId: 'run', path: 'missing.log' }), {
        wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.error).toBe('We couldn’t find this file preview for this run.'));
    expect(result.current.canRetry).toBe(false);
    expect(result.current.data).toBeUndefined();
});

it.each([
    { code: 'TASK_FILE_CHANGED' },
    { code: 'TASK_FILE_UNVERIFIED' },
    { message: 'This file has changed since the diagnostic upload; refresh the task' },
    { message: 'The file changed; refresh the task diagnostics' },
    { message: 'This file is not verified for the current run' },
])('hides stale preview content but permits local retry for %j', async (data) => {
    mocks.get
        .mockResolvedValueOnce({ data: awsData() })
        .mockRejectedValueOnce({ response: { status: 409, data } })
        .mockResolvedValue({ data: { ...awsData(), text: 'verified current content' } });
    const onRunInvalidated = vi.fn();
    const { result } = renderHook(
        () =>
            useTaskFilePreview({
                taskId: 'task',
                awsRunId: 'run',
                path: 'cloudwatch.log',
                onRunInvalidated,
            }),
        { wrapper: Wrapper }
    );
    await waitFor(() => expect(result.current.data).toBeDefined());
    act(() => result.current.refresh());
    await waitFor(() => expect(result.current.canRetry).toBe(true));
    expect(result.current.data).toBeUndefined();
    expect(result.current.invalidated).toBe(false);
    expect(result.current.error).not.toContain('newer run');
    expect(onRunInvalidated).not.toHaveBeenCalled();
    act(() => result.current.refresh());
    await waitFor(() => expect(result.current.data?.text).toBe('verified current content'));
    expect(result.current.error).toBe('');
    expect(mocks.get).toHaveBeenCalledTimes(3);
});

it('tells the parent once when the run changed, and stays closed for another file', async () => {
    mocks.get.mockRejectedValue({ response: { status: 409, data: { code: 'TASK_RUN_CHANGED' } } });
    const onRunInvalidated = vi.fn();
    const { result, rerender } = renderHook(
        ({ path }) => useTaskFilePreview({ taskId: 'task', awsRunId: 'run', onRunInvalidated, path }),
        { wrapper: Wrapper, initialProps: { path: 'output.log' } }
    );
    await waitFor(() => expect(result.current.invalidated).toBe(true));
    expect(onRunInvalidated).toHaveBeenCalledTimes(1);

    rerender({ path: 'other.log' });
    expect(result.current.invalidated).toBe(true);
    expect(result.current.data).toBeUndefined();
    expect(mocks.get).toHaveBeenCalledTimes(1);
    expect(onRunInvalidated).toHaveBeenCalledTimes(1);
});

it('does not offer a retry for a file that is too large, but does for other failures', async () => {
    const { result, rerender } = renderHook(
        ({ size }) => useTaskFilePreview({ taskId: 'ssh', path: 'big.log', size }),
        { wrapper: Wrapper, initialProps: { size: TASK_FILE_PREVIEW_MAX_BYTES + 1 } }
    );
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.canRetry).toBe(false);

    mocks.get.mockRejectedValue({ response: { status: 500, data: {} } });
    rerender({ size: 10 });
    await waitFor(() =>
        expect(result.current.error).toBe('We couldn’t load this file preview. Try again in a moment.')
    );
    expect(result.current.canRetry).toBe(true);
});
