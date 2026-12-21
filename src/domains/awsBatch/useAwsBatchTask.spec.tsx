import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEffect } from 'react';
import { ITask } from '@/domains/instance/Instance.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { useAwsBatchTask } from './useAwsBatchTask';

const mocks = vi.hoisted(() => ({ get: vi.fn(), downloadFile: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('@/lib/downloadFile', () => ({ downloadFile: mocks.downloadFile }));

const task: ITask = {
    _id: 'task',
    aws_job_id: 'job',
    resource_id: '6af34e0fd3dfad1b73a18656',
    status: ETaskStatus.FAILED,
};
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
);

beforeEach(() => {
    client.clear();
    mocks.get.mockReset();
    mocks.downloadFile.mockReset();
    mocks.get.mockImplementation((url: string) =>
        Promise.resolve({
            data: url.includes('/awslogs')
                ? { events: [{ timestamp: 0, message: 'line one' }] }
                : { status: 'FAILED', exitCode: 1 },
        })
    );
});
afterEach(cleanup);

const renderTaskHook = (overrides: Partial<Parameters<typeof useAwsBatchTask>[0]> = {}) =>
    renderHook(() => useAwsBatchTask({ task, runInvalidated: false, ...overrides }), { wrapper });

describe('useAwsBatchTask', () => {
    it('loads job details and downloads the loaded logs', async () => {
        const { result } = renderTaskHook();
        await waitFor(() => expect(result.current.details?.status).toBe('FAILED'));
        await waitFor(() => expect(result.current.logs.events).toHaveLength(1));
        act(() => result.current.handleLogDownload());
        expect(mocks.downloadFile).toHaveBeenCalledWith(
            'aws-batch-job.log',
            '[1970-01-01T00:00:00.000Z] line one',
            'text/plain;charset=utf-8'
        );
    });

    it('reports copy success and failure', async () => {
        const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('denied'));
        Object.assign(navigator, { clipboard: { writeText } });
        const { result } = renderTaskHook();
        await waitFor(() => expect(result.current.logs.events).toHaveLength(1));
        await act(() => result.current.handleLogCopy());
        expect(result.current.feedback).toBe('Loaded logs copied.');
        await act(() => result.current.handleLogCopy());
        expect(result.current.feedback).toBe('Copy failed. Use Download loaded logs instead.');
    });

    it('clears details when the run was invalidated', () => {
        const { result } = renderTaskHook({ runInvalidated: true });
        expect(result.current.invalid).toBe(true);
        expect(result.current.details).toBeUndefined();
        expect(mocks.get).not.toHaveBeenCalled();
    });

    it('notifies the parent when the logs report a newer run', async () => {
        const onRunInvalidated = vi.fn();
        mocks.get.mockRejectedValue({
            response: { status: 409, data: { message: 'Refresh the task for its newer run.' } },
        });
        const { result } = renderTaskHook({ onRunInvalidated });
        await waitFor(() => expect(result.current.logs.runChanged).toBe(true));
        expect(onRunInvalidated).toHaveBeenCalled();
    });

    it('toggles pause only through the handler', async () => {
        const { result } = renderTaskHook();
        expect(result.current.paused).toBe(false);
        act(() => result.current.handlePauseToggle());
        expect(result.current.paused).toBe(true);
    });

    describe('saved log', () => {
        const logTarget = { path: 'output/recon.log', text: 'fault', line: 1, offset: 0 };
        const savedLog = {
            path: logTarget.path,
            text: 'fault\nnext',
            offset: 0,
            size: 10,
            truncated: false,
            binary: false,
        };
        const mockSavedLog = () =>
            mocks.get.mockImplementation((url: string) => {
                if (url.includes('/s3preview')) return Promise.resolve({ data: savedLog });
                if (url.includes('/awslogs')) {
                    return Promise.resolve({ data: { events: [{ timestamp: 0, message: 'cloud' }], nextToken: 'x' } });
                }
                return Promise.resolve({ data: { status: 'FAILED' } });
            });
        const openSavedLog = async () => {
            mockSavedLog();
            const view = renderTaskHook({ logTarget });
            await waitFor(() => expect(view.result.current.focusedLog.data).toBeDefined());
            return view.result;
        };

        it('copies and downloads the saved excerpt with matching feedback', async () => {
            const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('denied'));
            Object.assign(navigator, { clipboard: { writeText } });
            const result = await openSavedLog();
            await act(() => result.current.handleLogCopy());
            expect(writeText).toHaveBeenCalledWith('fault\nnext');
            expect(result.current.feedback).toBe('Log excerpt copied.');
            await act(() => result.current.handleLogCopy());
            expect(result.current.feedback).toBe('Copy failed. Use Download log instead.');
            act(() => result.current.handleLogDownload());
            expect(mocks.downloadFile).toHaveBeenCalledWith(
                'aws-batch-job.log',
                'fault\nnext',
                'text/plain;charset=utf-8'
            );
        });

        it('expands and stops following on the same render a saved log opens', () => {
            mockSavedLog();
            const committed: { target?: string; expanded: boolean; follow: boolean }[] = [];
            const { result, rerender } = renderHook(
                ({ target }: { target?: typeof logTarget }) => {
                    const state = useAwsBatchTask({ task, runInvalidated: false, logTarget: target });
                    useEffect(() => {
                        committed.push({
                            target: state.focusedLog.target?.path,
                            expanded: state.expanded,
                            follow: state.follow,
                        });
                    });
                    return state;
                },
                { wrapper, initialProps: {} }
            );
            act(() => result.current.setExpanded(false));
            committed.length = 0;
            rerender({ target: logTarget });
            expect(committed).toEqual([{ target: logTarget.path, expanded: true, follow: false }]);
        });

        it('clears old copy feedback when a new saved log opens', async () => {
            Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
            mockSavedLog();
            const { result, rerender } = renderHook(
                ({ target }: { target?: typeof logTarget }) =>
                    useAwsBatchTask({ task, runInvalidated: false, logTarget: target }),
                { wrapper, initialProps: {} }
            );
            await waitFor(() => expect(result.current.logs.events).toHaveLength(1));
            await act(() => result.current.handleLogCopy());
            expect(result.current.feedback).toBe('Loaded logs copied.');
            rerender({ target: logTarget });
            expect(result.current.feedback).toBe('');
        });

        it('does not request live CloudWatch logs while a saved log is shown', async () => {
            await openSavedLog();
            expect(mocks.get.mock.calls.some(([url]) => String(url).includes('/awslogs'))).toBe(false);
        });

        it('stops following while a saved log is open and resumes on going back', async () => {
            const result = await openSavedLog();
            expect(result.current.follow).toBe(false);
            expect(result.current.expanded).toBe(true);
            act(() => result.current.handleBackToCloudWatch());
            expect(result.current.follow).toBe(true);
            expect(result.current.feedback).toBe('');
            expect(result.current.focusedLog.target).toBeUndefined();
        });
    });

    describe('streaming and polling', () => {
        const runningTask = { ...task, status: ETaskStatus.RUNNING };
        const mockRunning = (jobStatus: string) =>
            mocks.get.mockImplementation((url: string) =>
                Promise.resolve({
                    data: url.includes('/awslogs')
                        ? { events: [{ timestamp: 0, message: 'x' }], nextToken: 't', logStreamName: 'stream' }
                        : { status: jobStatus },
                })
            );
        const renderRunning = (jobStatus: string) => {
            mockRunning(jobStatus);
            return renderTaskHook({ task: runningTask });
        };

        it('streams while the task runs and a log stream exists', async () => {
            const { result } = renderRunning('RUNNING');
            await waitFor(() => expect(result.current.details?.status).toBe('RUNNING'));
            await waitFor(() => expect(result.current.streaming).toBe(true));
        });

        it('does not stream once the AWS job reports SUCCEEDED or FAILED', async () => {
            for (const jobStatus of ['SUCCEEDED', 'FAILED']) {
                client.clear();
                const { result, unmount } = renderRunning(jobStatus);
                await waitFor(() => expect(result.current.details?.status).toBe(jobStatus));
                await waitFor(() => expect(result.current.logs.stream).not.toBe(''));
                expect(result.current.streaming).toBe(false);
                unmount();
            }
        });

        it('does not stream without a log stream or for a finished task', async () => {
            mocks.get.mockImplementation((url: string) =>
                Promise.resolve({
                    data: url.includes('/awslogs') ? { events: [], nextToken: 't' } : { status: 'RUNNING' },
                })
            );
            const noStream = renderTaskHook({ task: runningTask });
            await waitFor(() => expect(noStream.result.current.details?.status).toBe('RUNNING'));
            expect(noStream.result.current.streaming).toBe(false);
            noStream.unmount();
            const { result } = renderTaskHook();
            await waitFor(() => expect(result.current.logs.phase).not.toBe('loading'));
            expect(result.current.streaming).toBe(false);
        });

        it('keeps showing the stream controls while paused after a log error', async () => {
            vi.useFakeTimers({ shouldAdvanceTime: true });
            try {
                let logCalls = 0;
                mocks.get.mockImplementation((url: string) => {
                    if (!url.includes('/awslogs')) return Promise.resolve({ data: { status: 'RUNNING' } });
                    logCalls += 1;
                    return logCalls === 1
                        ? Promise.resolve({
                              data: { events: [{ timestamp: 0, message: 'x' }], nextToken: 't', logStreamName: 's' },
                          })
                        : Promise.reject({ response: { status: 500, data: { message: 'down' } } });
                });
                const { result } = renderTaskHook({ task: runningTask });
                await waitFor(() => expect(result.current.logs.stream).toBe('s'));
                await act(() => vi.advanceTimersByTimeAsync(6000));
                await waitFor(() => expect(result.current.logs.phase).toBe('error'));
                expect(result.current.streaming).toBe(false);
                act(() => result.current.handlePauseToggle());
                expect(result.current.streaming).toBe(true);
            } finally {
                vi.useRealTimers();
            }
        });

        it('keeps the stream available while paused and stops polling logs', async () => {
            vi.useFakeTimers({ shouldAdvanceTime: true });
            try {
                const { result } = renderRunning('RUNNING');
                await waitFor(() => expect(result.current.streaming).toBe(true));
                act(() => result.current.handlePauseToggle());
                expect(result.current.paused).toBe(true);
                expect(result.current.streaming).toBe(true);
                const logCalls = () => mocks.get.mock.calls.filter(([url]) => String(url).includes('/awslogs')).length;
                const before = logCalls();
                await act(() => vi.advanceTimersByTimeAsync(12000));
                expect(logCalls()).toBe(before);
            } finally {
                vi.useRealTimers();
            }
        });
    });
});
