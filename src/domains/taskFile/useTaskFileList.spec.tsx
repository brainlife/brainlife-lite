import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import { ReactNode, useState } from 'react';
import { useTaskFileList } from './useTaskFileList';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
beforeEach(() => {
    mocks.get.mockReset();
});
function Wrapper({ children }: { children: ReactNode }) {
    const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
const runChanged = { response: { status: 409, data: { code: 'TASK_RUN_CHANGED' } } };

it('tells the parent once when the run changed, and stays closed after moving to another folder', async () => {
    mocks.get.mockRejectedValue(runChanged);
    const onRunInvalidated = vi.fn();
    const { result, rerender } = renderHook(
        ({ path }) => useTaskFileList({ taskId: 'task', awsRunId: 'run', onRunInvalidated, path }),
        { wrapper: Wrapper, initialProps: { path: '' } }
    );
    await waitFor(() => expect(result.current.invalidated).toBe(true));
    expect(onRunInvalidated).toHaveBeenCalledTimes(1);

    rerender({ path: 'nested' });
    expect(result.current.invalidated).toBe(true);
    expect(result.current.available).toBe(false);
    expect(mocks.get).toHaveBeenCalledTimes(1);
    expect(onRunInvalidated).toHaveBeenCalledTimes(1);
});

it('does not tell the parent about other failures', async () => {
    mocks.get.mockRejectedValue({ response: { status: 500, data: {} } });
    const onRunInvalidated = vi.fn();
    const { result } = renderHook(
        () => useTaskFileList({ taskId: 'task', awsRunId: 'run', onRunInvalidated, path: '' }),
        { wrapper: Wrapper }
    );
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.invalidated).toBe(false);
    expect(onRunInvalidated).not.toHaveBeenCalled();
});

it.each([
    [409, 'run', 'This task has a newer run. Refresh the task to view its current logs.'],
    [500, 'run', 'raw failure'],
    [409, undefined, 'raw failure'],
])('explains a %s for run %s as "%s"', async (status, awsRunId, message) => {
    mocks.get.mockRejectedValue({ response: { status, data: { message: 'raw failure' } } });
    const { result } = renderHook(() => useTaskFileList({ taskId: 'task', awsRunId, path: '' }), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.error).toBe(message));
});
