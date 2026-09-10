import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import AwsBatchTask from './AwsBatchTask';
const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/axios.config', () => ({ default: { get: mocks.get } }));
const task: ITask = { _id: 'task', aws_job_id: 'job', resource_id: 'resource', status: ETaskStatus.FAILED };
function wrapper({ children }: { children: React.ReactNode }) {
    return (
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            {children}
        </QueryClientProvider>
    );
}
beforeEach(() => {
    mocks.get.mockReset();
    mocks.get.mockImplementation((url: string) =>
        Promise.resolve({
            data: url.includes('/awslogs')
                ? { events: [{ timestamp: 1, message: '<script>unsafe()</script>' }] }
                : { status: 'FAILED', vcpus: 2, memory: 4096, exitCode: 1, exitReason: 'Container failed' },
        })
    );
});
afterEach(cleanup);
it('shows actual backend resource fields and completed-job logs as plain text', async () => {
    const { container } = render(<AwsBatchTask task={task} />, { wrapper });
    expect(await screen.findByText('2 vCPU')).toBeInTheDocument();
    expect(screen.getByText('4.0 GiB RAM')).toBeInTheDocument();
    expect(screen.getByText('Exit code 1')).toBeInTheDocument();
    expect(await screen.findByText('<script>unsafe()</script>')).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument();
});
it('does not request AWS endpoints for non-AWS tasks', () => {
    render(<AwsBatchTask task={{ _id: 'ssh' }} />, { wrapper });
    expect(mocks.get).not.toHaveBeenCalled();
});
it('clears the previous run when the AWS job changes', async () => {
    const { rerender } = render(<AwsBatchTask task={task} />, { wrapper });
    await screen.findByText('<script>unsafe()</script>');
    mocks.get.mockImplementation(() => new Promise(() => {}));
    rerender(<AwsBatchTask task={{ ...task, aws_job_id: 'new-job' }} />);
    await waitFor(() => expect(screen.queryByText('<script>unsafe()</script>')).not.toBeInTheDocument());
    expect(screen.getByText('Job ID: new-job')).toBeInTheDocument();
});
