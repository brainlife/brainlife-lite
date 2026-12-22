import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider, focusManager, useQuery } from '@tanstack/react-query';
import { createElement, ReactNode, useEffect } from 'react';
import { ITaskDiagnosticPreview } from '@/domains/taskDiagnostic/TaskDiagnostics.model';
import { diagnosticLogLines, useAwsTaskLogTarget } from './useAwsTaskLogTarget';
import { taskDiagnosticQueries } from '@/domains/taskDiagnostic/taskDiagnosticQueries';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});
afterEach(() => {
    cleanup();
    focusManager.setFocused(undefined);
});

const preview: ITaskDiagnosticPreview = {
    path: 'output/scripts/recon-all.log',
    text: 'before\nSegmentation fault\nafter',
    offset: 0,
    size: 100,
    truncated: false,
    binary: false,
};

describe('diagnosticLogLines', () => {
    it('uses global line numbers when the excerpt begins at the start of the file', () => {
        expect(diagnosticLogLines(preview, { path: preview.path, text: 'Segmentation fault', line: 2 })).toEqual([
            { text: 'before', lineNumber: 1, highlighted: false },
            { text: 'Segmentation fault', lineNumber: 2, highlighted: true },
            { text: 'after', lineNumber: 3, highlighted: false },
        ]);
    });
    it('anchors a later excerpt to the exact evidence byte offset and known line', () => {
        const lines = diagnosticLogLines(
            { ...preview, offset: 900, text: 'Segmentation fault\nafter' },
            { path: preview.path, text: 'Segmentation fault', line: 102, offset: 900 }
        );
        expect(lines[0]).toEqual({ text: 'Segmentation fault', lineNumber: 102, highlighted: true });
        expect(lines[1].lineNumber).toBe(103);
    });
    it('does not invent global line numbers when only the byte offset is known', () => {
        const lines = diagnosticLogLines(
            { ...preview, offset: 900, text: 'Segmentation fault\nafter' },
            { path: preview.path, text: 'Segmentation fault', offset: 900 }
        );
        expect(lines[0]).toEqual({ text: 'Segmentation fault', lineNumber: undefined, highlighted: true });
        expect(lines[1].lineNumber).toBeUndefined();
    });
    it('matches evidence text within an unnumbered tail excerpt', () => {
        const lines = diagnosticLogLines(
            { ...preview, offset: 900 },
            { path: preview.path, text: 'Segmentation fault' }
        );
        expect(lines[1].highlighted).toBe(true);
        expect(lines.every((line) => line.lineNumber === undefined)).toBe(true);
    });
    it('does not highlight unrelated content when the reported line is outside the excerpt', () => {
        const lines = diagnosticLogLines(preview, { path: preview.path, text: 'missing evidence', line: 100 });
        expect(lines.some((line) => line.highlighted)).toBe(false);
    });
    it.each([0, 900])('does not attribute legacy text to evidence at byte offset %s', (offset) => {
        const lines = diagnosticLogLines(
            { ...preview, provenance: 'legacy', uploadStatus: 'unknown', offset, text: 'Segmentation fault\nafter' },
            { path: preview.path, text: 'Segmentation fault', line: 102, offset }
        );
        expect(lines.some((line) => line.highlighted)).toBe(false);
        expect(lines[0].lineNumber).toBe(offset === 0 ? 1 : undefined);
    });
});

it('does not highlight a repeated message when the server returns an unexpected byte offset', () => {
    const lines = diagnosticLogLines(
        { ...preview, offset: 1200, text: 'Segmentation fault\nafter' },
        { path: preview.path, text: 'Segmentation fault', line: 102, offset: 900 }
    );
    expect(lines.some((line) => line.highlighted)).toBe(false);
    expect(lines.every((line) => line.lineNumber === undefined)).toBe(true);
});
it('does not substitute another matching line when the text at the known position differs', () => {
    const lines = diagnosticLogLines(
        { ...preview, text: 'Segmentation fault\nunrelated line\nSegmentation fault' },
        { path: preview.path, text: 'Segmentation fault', line: 2 }
    );
    expect(lines.some((line) => line.highlighted)).toBe(false);
});
it('matches truncated evidence in a full CRLF log line', () => {
    const text = `Segmentation fault ${'x'.repeat(600)}`;
    const lines = diagnosticLogLines(
        { ...preview, text: `${text}\r\nnext line`, offset: 900 },
        { path: preview.path, text: text.slice(0, 500), offset: 900 }
    );
    expect(lines[0].highlighted).toBe(true);
});

function wrapper({ children }: { children: ReactNode }) {
    return createElement(
        QueryClientProvider,
        { client: new QueryClient({ defaultOptions: { queries: { retry: false } } }) },
        children
    );
}

it('rejects legacy evidence content without invalidating the run or requesting a download', async () => {
    const target = { path: preview.path, text: 'Segmentation fault', line: 2, offset: 7 };
    mocks.get.mockResolvedValue({ data: { ...preview, provenance: 'legacy', uploadStatus: 'unknown' } });
    const { result } = renderHook(() => useAwsTaskLogTarget('task', 'run', target, true), { wrapper });
    await waitFor(() => expect(result.current.error).toContain('Open it in Files/Logs'));
    expect(result.current.data).toBeUndefined();
    expect(result.current.lines).toBeUndefined();
    expect(result.current.target).toEqual({ path: preview.path, text: '' });
    expect(result.current.runChanged).toBe(false);
    expect(result.current.retryable).toBe(false);
    await act(async () => result.current.download());
    expect(mocks.get).toHaveBeenCalledOnce();
    expect(mocks.get.mock.calls[0][1].params.runId).toBe('run');
});

it('refreshes only the selected run summary once after legacy evidence replaces a cached current summary', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const summaryOptions = taskDiagnosticQueries.summary('task', 'run');
    const currentSummary = {
        runId: 'run',
        provenance: 'current' as const,
        uploadStatus: 'complete' as const,
        summary: { kind: 'error', title: 'Cached failure', detail: '', nextSteps: [], evidence: [] },
    };
    client.setQueryData(summaryOptions.queryKey, currentSummary);
    const unrelatedKey = taskDiagnosticQueries.summary('other-task', 'run').queryKey;
    client.setQueryData(unrelatedKey, currentSummary);
    const invalidation = vi.spyOn(client, 'invalidateQueries');
    mocks.get.mockImplementation((url: string) =>
        Promise.resolve({
            data: url.endsWith('/diagnostics')
                ? { ...currentSummary, provenance: 'legacy', uploadStatus: 'unknown', summary: null }
                : { ...preview, provenance: 'legacy', uploadStatus: 'unknown' },
        })
    );
    const target = { path: preview.path, text: 'Segmentation fault', line: 2 };
    const { result } = renderHook(
        () => ({
            summary: useQuery({ ...summaryOptions, staleTime: Infinity }),
            log: useAwsTaskLogTarget('task', 'run', target, true),
        }),
        { wrapper: ({ children }) => createElement(QueryClientProvider, { client }, children) }
    );
    await waitFor(() => expect(result.current.summary.data?.provenance).toBe('legacy'));
    expect(result.current.summary.data?.summary).toBeNull();
    expect(invalidation).toHaveBeenCalledOnce();
    expect(invalidation).toHaveBeenCalledWith({ queryKey: summaryOptions.queryKey, exact: true });
    expect(client.getQueryState(unrelatedKey)?.isInvalidated).toBe(false);
    act(() => result.current.log.refresh());
    await waitFor(() => expect(mocks.get.mock.calls.filter(([url]) => url.endsWith('/s3preview'))).toHaveLength(2));
    expect(invalidation).toHaveBeenCalledOnce();
    expect(result.current.log.runChanged).toBe(false);
});

it('keeps preview run invalidation sticky across focus, refresh, and failed-status toggles', async () => {
    const target = { path: preview.path, text: 'Segmentation fault', line: 2 };
    mocks.get
        .mockResolvedValueOnce({ data: preview })
        .mockRejectedValue({ response: { status: 409, data: { message: 'Run changed' } } });
    const { result, rerender } = renderHook(({ enabled }) => useAwsTaskLogTarget('task', 'run', target, enabled), {
        wrapper,
        initialProps: { enabled: true },
    });
    await waitFor(() => expect(result.current.data?.text).toBe(preview.text));
    act(() => result.current.refresh());
    await waitFor(() => expect(result.current.runChanged).toBe(true));
    expect(result.current.data).toBeUndefined();
    rerender({ enabled: false });
    rerender({ enabled: true });
    await act(async () => {
        focusManager.setFocused(false);
        focusManager.setFocused(true);
        result.current.refresh();
    });
    expect(result.current.runChanged).toBe(true);
    expect(result.current.data).toBeUndefined();
    expect(mocks.get).toHaveBeenCalledTimes(2);
});

it('aborts an old preview and ignores its late response after another error log is selected', async () => {
    let resolveOld!: (value: { data: ITaskDiagnosticPreview }) => void;
    const oldTarget = { path: preview.path, text: 'Segmentation fault', line: 2 };
    const newTarget = { path: 'other.log', text: 'New error', line: 1 };
    const newPreview = { ...preview, path: newTarget.path, text: 'New error' };
    mocks.get.mockImplementation((_: string, options: { params: { p: string } }) =>
        options.params.p === oldTarget.path
            ? new Promise((resolve) => {
                  resolveOld = resolve;
              })
            : Promise.resolve({ data: newPreview })
    );
    const { result, rerender } = renderHook(({ target }) => useAwsTaskLogTarget('task', 'run', target, true), {
        wrapper,
        initialProps: { target: oldTarget },
    });
    await waitFor(() => expect(mocks.get).toHaveBeenCalledTimes(1));
    const oldSignal = mocks.get.mock.calls[0][1].signal as AbortSignal;
    rerender({ target: newTarget });
    await waitFor(() => expect(result.current.data?.text).toBe('New error'));
    expect(oldSignal.aborted).toBe(true);
    await act(async () => resolveOld({ data: preview }));
    expect(result.current.data?.text).toBe('New error');
    expect(result.current.target?.path).toBe('other.log');
});

it('ignores a pending download URL after the preview invalidates the run', async () => {
    let resolveDownload!: (value: { data: { url: string } }) => void;
    const target = { path: preview.path, text: 'Segmentation fault', line: 2 };
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    mocks.get.mockResolvedValueOnce({ data: preview }).mockImplementation((url: string) =>
        url.includes('/s3download')
            ? new Promise((resolve) => {
                  resolveDownload = resolve;
              })
            : Promise.reject({ response: { status: 409, data: { message: 'Run changed' } } })
    );
    try {
        const { result } = renderHook(() => useAwsTaskLogTarget('task', 'run', target, true), { wrapper });
        await waitFor(() => expect(result.current.data?.text).toBe(preview.text));
        act(() => {
            void result.current.download();
        });
        await waitFor(() => expect(result.current.downloading).toBe(true));
        act(() => result.current.refresh());
        await waitFor(() => expect(result.current.runChanged).toBe(true));
        await act(async () => resolveDownload({ data: { url: 'https://example.invalid/log' } }));
        expect(click).not.toHaveBeenCalled();
    } finally {
        click.mockRestore();
    }
});

it.each([{ code: 'TASK_FILE_CHANGED' }, { message: 'The file changed; refresh the task diagnostics' }])(
    'keeps an evidence-file conflict local and allows retry: %j',
    async (data) => {
        const target = { path: preview.path, text: 'Segmentation fault', line: 2 };
        mocks.get
            .mockResolvedValueOnce({ data: preview })
            .mockRejectedValueOnce({ response: { status: 409, data } })
            .mockResolvedValue({ data: preview });
        const { result } = renderHook(() => useAwsTaskLogTarget('task', 'run', target, true), { wrapper });
        await waitFor(() => expect(result.current.data).toBeDefined());
        act(() => result.current.refresh());
        await waitFor(() => expect(result.current.retryable).toBe(true));
        expect(result.current.runChanged).toBe(false);
        expect(result.current.data).toBeUndefined();
        act(() => result.current.refresh());
        await waitFor(() => expect(result.current.data?.text).toBe(preview.text));
        expect(result.current.runChanged).toBe(false);
    }
);

it('keeps a saved-log download conflict local and permits another download attempt', async () => {
    const target = { path: preview.path, text: 'Segmentation fault', line: 2 };
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    let failedDownload = false;
    mocks.get.mockImplementation((url: string) => {
        if (!url.includes('/s3download')) return Promise.resolve({ data: preview });
        if (!failedDownload) {
            failedDownload = true;
            return Promise.reject({ response: { status: 409, data: { code: 'TASK_FILE_UNVERIFIED' } } });
        }
        return Promise.resolve({ data: { url: 'https://example.invalid/current.log' } });
    });
    try {
        const { result } = renderHook(() => useAwsTaskLogTarget('task', 'run', target, true), { wrapper });
        await waitFor(() => expect(result.current.data).toBeDefined());
        await act(async () => {
            await result.current.download();
        });
        expect(result.current.downloadError).toContain('cannot be verified');
        expect(result.current.runChanged).toBe(false);
        expect(result.current.data?.text).toBe(preview.text);
        expect(click).not.toHaveBeenCalled();
        await act(async () => {
            await result.current.download();
        });
        expect(click).toHaveBeenCalledOnce();
        expect(result.current.downloadError).toBe('');
    } finally {
        click.mockRestore();
    }
});

it('follows the requested target on the same render, keeps it when the request clears and drops it when disabled', () => {
    mocks.get.mockReturnValue(new Promise(() => {}));
    const first = { path: 'first.log', text: 'one', line: 1 };
    const second = { path: 'second.log', text: 'two', line: 1 };
    const committedPaths: (string | undefined)[] = [];
    const { result, rerender } = renderHook(
        ({ target, enabled }: { target?: typeof first; enabled: boolean }) => {
            const log = useAwsTaskLogTarget('task', 'run', target, enabled);
            useEffect(() => {
                committedPaths.push(log.target?.path);
            });
            return log;
        },
        { wrapper, initialProps: { target: first as typeof first | undefined, enabled: true } }
    );
    expect(committedPaths).toEqual(['first.log']);
    rerender({ target: second, enabled: true });
    expect(committedPaths).toEqual(['first.log', 'second.log']);
    rerender({ target: undefined, enabled: true });
    expect(result.current.target?.path).toBe('second.log');
    rerender({ target: undefined, enabled: false });
    expect(result.current.target).toBeUndefined();
    rerender({ target: first, enabled: true });
    expect(result.current.target?.path).toBe('first.log');
    act(() => result.current.close());
    expect(result.current.target).toBeUndefined();
});

it('reopens a closed target when the same request is disabled and enabled again', () => {
    mocks.get.mockReturnValue(new Promise(() => {}));
    const target = { path: 'first.log', text: 'one', line: 1 };
    const { result, rerender } = renderHook(
        ({ enabled }: { enabled: boolean }) => useAwsTaskLogTarget('task', 'run', target, enabled),
        { wrapper, initialProps: { enabled: true } }
    );
    act(() => result.current.close());
    expect(result.current.target).toBeUndefined();
    rerender({ enabled: false });
    rerender({ enabled: true });
    expect(result.current.target?.path).toBe('first.log');
});
