import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
});
