import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { apiError, awsBatchRequestError, isTaskRunChangedError, useAwsBatchLogs } from './useAwsBatchLogs';
const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
const page = (message: string, nextToken: string) => ({
    data: { events: message ? [{ timestamp: 1, message }] : [], nextToken },
});
const flush = async () => {
    await act(async () => {
        await Promise.resolve();
    });
};
const tick = async (ms: number) => {
    await act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
    });
};
beforeEach(() => {
    vi.useFakeTimers();
    mocks.get.mockReset();
});
afterEach(() => {
    cleanup();
    vi.useRealTimers();
});

describe('CloudWatch log polling', () => {
    it('pins requests to the selected run and clears logs when that run is stale', async () => {
        mocks.get.mockResolvedValueOnce(page('old run', 'a')).mockRejectedValueOnce({
            response: { status: 409, data: { message: 'Refresh the task for its newer run.' } },
        });
        const { result } = renderHook(() => useAwsBatchLogs('task', ETaskStatus.FAILED, true, 'selected-job'));
        await flush();
        expect(mocks.get.mock.calls[0][1].params.runId).toBe('selected-job');
        expect(result.current.events).toHaveLength(1);
        await tick(100);
        expect(result.current.events).toEqual([]);
        expect(result.current.phase).toBe('error');
        expect(result.current.error).toContain('newer run');
        expect(result.current.runChanged).toBe(true);
        act(() => result.current.refresh());
        await tick(10000);
        expect(mocks.get).toHaveBeenCalledTimes(2);
    });
    it('bounds retained logs and labels truncation', async () => {
        mocks.get
            .mockResolvedValueOnce({
                data: {
                    events: Array.from({ length: 10001 }, (_, i) => ({ timestamp: i, message: String(i) })),
                    nextToken: 'a',
                },
            })
            .mockResolvedValue(page('', 'a'));
        const { result } = renderHook(() => useAwsBatchLogs('task', ETaskStatus.FINISHED, true));
        await flush();
        await tick(100);
        expect(result.current.events).toHaveLength(10000);
        expect(result.current.events[0].message).toBe('1');
        expect(result.current.truncated).toBe(true);
    });
    it('fetches final events when a running task completes', async () => {
        mocks.get
            .mockResolvedValueOnce(page('running', 'a'))
            .mockResolvedValueOnce(page('', 'a'))
            .mockResolvedValueOnce(page('finished', 'b'))
            .mockResolvedValue(page('', 'b'));
        const { result, rerender } = renderHook(({ status }) => useAwsBatchLogs('task', status, true), {
            initialProps: { status: ETaskStatus.RUNNING },
        });
        await flush();
        await tick(100);
        rerender({ status: ETaskStatus.FINISHED });
        await flush();
        await tick(10000);
        expect(result.current.events.map((e) => e.message)).toEqual(['running', 'finished']);
        expect(result.current.phase).toBe('complete');
        expect(mocks.get).toHaveBeenCalledTimes(4);
    });

    it('drains completed jobs across empty pages and stops on the unchanged token', async () => {
        mocks.get
            .mockResolvedValueOnce(page('first', 'a'))
            .mockResolvedValueOnce(page('', 'b'))
            .mockResolvedValueOnce(page('last', 'c'))
            .mockResolvedValue(page('', 'c'));
        const { result } = renderHook(() => useAwsBatchLogs('task', ETaskStatus.FINISHED, true));
        await flush();
        await tick(1000);
        expect(result.current.events.map((e) => e.message)).toEqual(['first', 'last']);
        expect(result.current.phase).toBe('complete');
        expect(mocks.get).toHaveBeenCalledTimes(4);
        await tick(10000);
        expect(mocks.get).toHaveBeenCalledTimes(4);
    });
    it('keeps identical legitimate messages and ignores repeated-token pages', async () => {
        mocks.get
            .mockResolvedValueOnce(page('same', 'a'))
            .mockResolvedValueOnce(page('same', 'b'))
            .mockResolvedValue(page('same', 'b'));
        const { result } = renderHook(() => useAwsBatchLogs('task', ETaskStatus.FINISHED, true));
        await flush();
        await tick(500);
        expect(result.current.events).toHaveLength(2);
    });
    it('waits for a delayed stream but treats a missing task as an error', async () => {
        mocks.get
            .mockRejectedValueOnce({
                response: {
                    status: 404,
                    data: { message: 'Log stream not yet available. Job may still be starting.' },
                },
            })
            .mockRejectedValue({ response: { status: 404, data: { message: 'Task not found' } } });
        const { result } = renderHook(() => useAwsBatchLogs('task', ETaskStatus.RUNNING, true));
        await flush();
        expect(result.current.phase).toBe('waiting');
        await tick(5000);
        expect(result.current.error).toBe('We couldn’t find CloudWatch logs for this run.');
        expect(result.current.canRetry).toBe(false);
        await tick(10000);
        expect(mocks.get).toHaveBeenCalledTimes(2);
    });
    it('stops waiting for an unavailable stream after completion', async () => {
        mocks.get.mockRejectedValue({ response: { status: 404, data: { message: 'Log stream not yet available.' } } });
        const { result } = renderHook(() => useAwsBatchLogs('task', ETaskStatus.FAILED, true));
        await flush();
        await tick(10000);
        expect(result.current.phase).toBe('complete');
        expect(mocks.get).toHaveBeenCalledTimes(1);
    });
    it('pauses requests and resumes from the saved cursor', async () => {
        mocks.get.mockResolvedValue(page('first', 'a'));
        const { result, rerender } = renderHook(
            ({ enabled }) => useAwsBatchLogs('task', ETaskStatus.RUNNING, enabled),
            { initialProps: { enabled: true } }
        );
        await flush();
        rerender({ enabled: false });
        await tick(10000);
        expect(mocks.get).toHaveBeenCalledTimes(1);
        rerender({ enabled: true });
        await flush();
        expect(mocks.get.mock.calls[1][1].params.nextToken).toBe('a');
        expect(result.current.events).toHaveLength(1);
    });
    it('aborts requests and ignores late results when closed', async () => {
        let resolve!: (value: ReturnType<typeof page>) => void;
        mocks.get.mockImplementation(
            () =>
                new Promise((r) => {
                    resolve = r;
                })
        );
        const { result, rerender } = renderHook(
            ({ enabled }) => useAwsBatchLogs('task', ETaskStatus.RUNNING, enabled),
            { initialProps: { enabled: true } }
        );
        rerender({ enabled: false });
        expect(mocks.get.mock.calls[0][1].signal.aborted).toBe(true);
        await act(async () => {
            resolve(page('late', 'a'));
        });
        expect(result.current.events).toEqual([]);
    });
    it('retains loaded logs on failure and retries the failed cursor', async () => {
        mocks.get
            .mockResolvedValueOnce(page('first', 'a'))
            .mockRejectedValueOnce(new Error('Connection lost'))
            .mockResolvedValue(page('', 'a'));
        const { result } = renderHook(() => useAwsBatchLogs('task', ETaskStatus.FAILED, true));
        await flush();
        await tick(100);
        expect(result.current.error).toBe('We couldn’t load CloudWatch logs. Try again in a moment.');
        expect(result.current.canRetry).toBe(true);
        expect(result.current.events).toHaveLength(1);
        act(() => result.current.refresh());
        await flush();
        expect(mocks.get.mock.calls[2][1].params.nextToken).toBe('a');
        expect(result.current.error).toBe('');
    });
});

describe('task conflict classification', () => {
    it.each([
        { code: 'TASK_FILE_CHANGED' },
        { code: 'TASK_FILE_UNVERIFIED' },
        { message: 'This file is not verified for the current run' },
        { message: 'This file has changed since the diagnostic upload; refresh the task' },
        { message: 'The file changed; refresh the task diagnostics' },
    ])('keeps a recognized file conflict local and retryable: %j', (data) => {
        const error = { response: { status: 409, data } };
        expect(isTaskRunChangedError(error)).toBe(false);
        expect(awsBatchRequestError(error).retryable).toBe(true);
        expect(awsBatchRequestError(error).message).not.toContain('newer run');
    });
    it.each([
        { code: 'TASK_RUN_CHANGED' },
        { code: 'TASK_RUN_CHANGED', message: 'This file is not verified for the current run' },
        { code: 'UNKNOWN_CONFLICT', message: 'The file changed; refresh the task diagnostics' },
        { message: 'The task has a newer run; refresh its diagnostics' },
        { message: 'Unknown conflict' },
        {},
    ])('preserves run protection for run or unclassified conflicts: %j', (data) => {
        const error = { response: { status: 409, data } };
        expect(isTaskRunChangedError(error)).toBe(true);
        expect(awsBatchRequestError(error).retryable).toBe(false);
    });
    it('preserves structured conflict codes without treating other errors as run changes', () => {
        const error = { response: { status: 409, data: { code: 'TASK_FILE_CHANGED' } } };
        expect(apiError(error).code).toBe('TASK_FILE_CHANGED');
        expect(isTaskRunChangedError(undefined)).toBe(false);
        expect(isTaskRunChangedError(new Error('Network error'))).toBe(false);
        expect(isTaskRunChangedError({ response: { status: 500 } })).toBe(false);
    });
});
