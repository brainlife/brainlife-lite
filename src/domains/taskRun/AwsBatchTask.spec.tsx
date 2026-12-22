import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import AwsBatchTask from './AwsBatchTask';
const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
const task: ITask = {
    _id: 'task',
    aws_job_id: 'job',
    resource_id: '6af34e0fd3dfad1b73a18656',
    status: ETaskStatus.FAILED,
};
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
    expect(screen.queryByRole('button', { name: 'Pause' })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch', { name: 'Follow logs' })).not.toBeInTheDocument();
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

const evidence = {
    path: 'output/scripts/recon-all.log',
    text: '<script>Segmentation fault</script>',
    line: 42,
    offset: 900,
};
const savedLog = {
    path: evidence.path,
    text: `${evidence.text}\nnext line`,
    offset: 900,
    size: 1000,
    truncated: true,
    binary: false,
};
function mockSavedLog(failure?: number) {
    mocks.get.mockImplementation((url: string) => {
        if (url.includes('/s3preview')) {
            return failure
                ? Promise.reject({
                      response: {
                          status: failure,
                          data: { message: failure === 409 ? 'Run changed' : 'File not found' },
                      },
                  })
                : Promise.resolve({ data: savedLog });
        }
        return Promise.resolve({
            data: url.includes('/awslogs')
                ? { events: [{ timestamp: 1, message: 'original CloudWatch output' }], nextToken: 'last' }
                : { status: 'FAILED' },
        });
    });
}
it('leaves the original AWS log view intact without a jump and never requests saved files', async () => {
    render(<AwsBatchTask task={task} />, { wrapper });
    await screen.findByText('<script>unsafe()</script>');
    expect(screen.getByRole('region', { name: 'CloudWatch log output' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download loaded logs' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back to CloudWatch' })).not.toBeInTheDocument();
    expect(mocks.get.mock.calls.some(([url]) => /s3preview|s3ls/.test(url))).toBe(false);
});
it('opens the collapsed original log panel and highlights the error safely in its single log area', async () => {
    mockSavedLog();
    const { container, rerender } = render(<AwsBatchTask task={task} />, { wrapper });
    await screen.findByText('original CloudWatch output');
    const accordion = screen.getByRole('button', { name: /AWS Batch · CloudWatch logs/ });
    fireEvent.click(accordion);
    expect(accordion).toHaveAttribute('aria-expanded', 'false');
    rerender(<AwsBatchTask task={task} logTarget={evidence} />);
    expect(await screen.findByLabelText('Selected log line')).toHaveTextContent(
        '42 <script>Segmentation fault</script>'
    );
    expect(accordion).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('region', { name: /log output/ })).toHaveLength(1);
    expect(screen.getByRole('region', { name: 'Selected log output' })).toHaveFocus();
    expect(container.querySelector('script')).toBeNull();
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringContaining('/s3preview'),
        expect.objectContaining({ params: { runId: 'job', p: evidence.path, offset: 900 } })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Back to CloudWatch' }));
    expect(await screen.findByText('original CloudWatch output')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download loaded logs' })).toBeInTheDocument();
    expect(screen.queryByText(evidence.text)).not.toBeInTheDocument();
});
it('does not open a failure log when the task is successful', async () => {
    mockSavedLog();
    render(<AwsBatchTask task={{ ...task, status: ETaskStatus.FINISHED }} logTarget={evidence} />, { wrapper });
    await screen.findByText('original CloudWatch output');
    expect(screen.queryByRole('region', { name: 'Selected log output' })).not.toBeInTheDocument();
    expect(mocks.get.mock.calls.some(([url]) => url.includes('/s3preview'))).toBe(false);
});
it('shows a missing-file error without substituting or highlighting another log', async () => {
    mockSavedLog(404);
    render(<AwsBatchTask task={task} logTarget={evidence} />, { wrapper });
    expect(await screen.findByText('We couldn’t find the saved log for this run.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Selected log line')).not.toBeInTheDocument();
    expect(screen.queryByText('original CloudWatch output')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Copy excerpt' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Download log' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Back to CloudWatch' }));
    expect(await screen.findByText('original CloudWatch output')).toBeInTheDocument();
});
it('does not attribute legacy saved logs to a cached error target', async () => {
    mocks.get.mockImplementation((url: string) => {
        if (url.includes('/s3preview')) {
            return Promise.resolve({
                data: { ...savedLog, provenance: 'legacy', uploadStatus: 'unknown', runId: 'job' },
            });
        }
        if (url.includes('/awslogs')) {
            return Promise.resolve({ data: { events: [{ timestamp: 1, message: 'original CloudWatch output' }] } });
        }
        return Promise.resolve({ data: { status: 'FAILED' } });
    });
    const onRunInvalidated = vi.fn();
    render(<AwsBatchTask task={task} logTarget={evidence} onRunInvalidated={onRunInvalidated} />, { wrapper });
    expect(await screen.findByText(/Open it in Files\/Logs to inspect it/)).toBeInTheDocument();
    expect(screen.queryByLabelText('Selected log line')).toBeNull();
    expect(screen.queryByText(/line 42/)).toBeNull();
    expect(screen.queryByText(evidence.text)).toBeNull();
    expect(screen.queryByRole('region', { name: 'Selected log output' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Download log' })).toBeNull();
    expect(onRunInvalidated).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Back to CloudWatch' }));
    expect(await screen.findByText('original CloudWatch output')).toBeInTheDocument();
});
it('clears both saved and CloudWatch output when a saved log reports a changed run', async () => {
    mockSavedLog(409);
    const onRunInvalidated = vi.fn();
    render(<AwsBatchTask task={task} logTarget={evidence} onRunInvalidated={onRunInvalidated} />, { wrapper });
    expect(await screen.findByText('Logs hidden because the task run changed.')).toBeInTheDocument();
    expect(onRunInvalidated).toHaveBeenCalled();
    expect(screen.queryByText('original CloudWatch output')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Copy|Download/ })).not.toBeInTheDocument();
});
it('clears a loaded saved log when another request invalidates the run', async () => {
    mockSavedLog();
    const { rerender } = render(<AwsBatchTask task={task} logTarget={evidence} />, { wrapper });
    await screen.findByLabelText('Selected log line');
    rerender(<AwsBatchTask task={task} logTarget={evidence} runInvalidated />);
    expect(screen.queryByLabelText('Selected log line')).not.toBeInTheDocument();
    expect(screen.queryByText('original CloudWatch output')).not.toBeInTheDocument();
    expect(screen.getByText('Logs hidden because the task run changed.')).toBeInTheDocument();
});
it('resets an opened saved log when a new AWS run replaces the task', async () => {
    mockSavedLog();
    const { rerender } = render(<AwsBatchTask task={task} logTarget={evidence} />, { wrapper });
    await screen.findByLabelText('Selected log line');
    rerender(<AwsBatchTask task={{ ...task, aws_job_id: 'new-job', status: ETaskStatus.RUNNING }} />);
    expect(screen.queryByLabelText('Selected log line')).not.toBeInTheDocument();
    expect(await screen.findByRole('region', { name: 'CloudWatch log output' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Back to CloudWatch' })).not.toBeInTheDocument();
});
it('clears the loaded logs and invalidates diagnostics when CloudWatch reports a changed run', async () => {
    mockSavedLog();
    const onRunInvalidated = vi.fn();
    render(<AwsBatchTask task={task} onRunInvalidated={onRunInvalidated} />, { wrapper });
    await screen.findByText('original CloudWatch output');
    mocks.get.mockRejectedValue({ response: { status: 409, data: { message: 'Run changed' } } });
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(await screen.findByText('Logs hidden because the task run changed.')).toBeInTheDocument();
    expect(onRunInvalidated).toHaveBeenCalled();
    expect(screen.queryByText('original CloudWatch output')).not.toBeInTheDocument();
});
it('invalidates an already displayed log if its full-file download reports a changed run', async () => {
    mockSavedLog();
    const onRunInvalidated = vi.fn();
    render(<AwsBatchTask task={task} logTarget={evidence} onRunInvalidated={onRunInvalidated} />, { wrapper });
    await screen.findByLabelText('Selected log line');
    mocks.get.mockRejectedValue({ response: { status: 409, data: { message: 'Run changed' } } });
    fireEvent.click(screen.getByRole('button', { name: 'Download log' }));
    expect(await screen.findByText('Logs hidden because the task run changed.')).toBeInTheDocument();
    expect(onRunInvalidated).toHaveBeenCalled();
    expect(screen.queryByLabelText('Selected log line')).not.toBeInTheDocument();
});

it.each([undefined, 'undefined', 'invalid-id'])(
    'shows one quiet availability message without requests or unusable controls for resource %s',
    (resourceId) => {
        render(<AwsBatchTask task={{ ...task, resource_id: resourceId }} />, { wrapper });
        expect(
            screen.getByText(
                'AWS logs are unavailable because this task’s compute resource or run details are missing.'
            )
        ).toBeInTheDocument();
        expect(mocks.get).not.toHaveBeenCalled();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
        expect(screen.queryByRole('region')).not.toBeInTheDocument();
    }
);
it('does not add AWS UI for a known dependency failure with a retained job ID', () => {
    const { container } = render(<AwsBatchTask task={{ ...task, status_msg: 'Dependency removed.' }} />, { wrapper });
    expect(container).toBeEmptyDOMElement();
    expect(mocks.get).not.toHaveBeenCalled();
});
it('only shows streaming controls for an active stream', async () => {
    mocks.get.mockImplementation((url: string) =>
        Promise.resolve({
            data: url.includes('/awslogs')
                ? { events: [{ timestamp: 1, message: 'live output' }], nextToken: 'last', logStreamName: 'stream' }
                : { status: 'RUNNING' },
        })
    );
    const { rerender } = render(<AwsBatchTask task={{ ...task, status: ETaskStatus.RUNNING }} />, { wrapper });
    fireEvent.click(await screen.findByRole('button', { name: 'Pause' }));
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'Follow logs' })).toBeInTheDocument();
    rerender(<AwsBatchTask task={{ ...task, status: ETaskStatus.FAILED }} />);
    expect(screen.queryByRole('button', { name: 'Resume' })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch', { name: 'Follow logs' })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Refresh' })).not.toBeDisabled());
});
it('does not expose server internals and offers retry only for recoverable requests', async () => {
    mocks.get.mockRejectedValue({
        response: {
            status: 404,
            data: { message: 'CastError: Mongo ObjectId at resource undefined\n at Query.exec (mongoose/model.js:89)' },
        },
    });
    const { container } = render(<AwsBatchTask task={task} />, { wrapper });
    expect(await screen.findByText('We couldn’t find CloudWatch logs for this run.')).toBeInTheDocument();
    expect(await screen.findByText('We couldn’t find AWS job details for this run.')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/CastError|Mongo|mongoose|Query\.exec/);
    expect(screen.queryByRole('button', { name: /Retry|Refresh|Copy|Download|Pause/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'CloudWatch log output' })).not.toBeInTheDocument();
});
it('provides a friendly retry for a temporary CloudWatch failure without empty export controls', async () => {
    mocks.get.mockImplementation((url: string) =>
        url.includes('/awslogs')
            ? Promise.reject({ response: { status: 503, data: { message: 'Internal Mongo server failure' } } })
            : Promise.resolve({ data: { status: 'FAILED' } })
    );
    render(<AwsBatchTask task={task} />, { wrapper });
    expect(await screen.findByText('We couldn’t load CloudWatch logs. Try again in a moment.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Copy|Download|Pause/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'CloudWatch log output' })).not.toBeInTheDocument();
});
