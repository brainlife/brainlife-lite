import { ComponentProps, ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ETaskStatus, ITask } from '@models/Instance.model';
import { ITaskDiagnostics } from '@models/TaskDiagnostics.model';
import { taskDiagnosticQueries } from '@hooks/taskDiagnosticQueries';
import TaskDiagnostics from './TaskDiagnostics';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/axios.config', () => ({ default: { get: mocks.get } }));
const task: ITask = { _id: 'task', aws_job_id: 'job', status: ETaskStatus.FAILED };
const summary: ITaskDiagnostics = {
    runId: 'job',
    provenance: 'current',
    uploadStatus: 'complete',
    summary: {
        kind: 'application-crash',
        title: 'Surface reconstruction crashed',
        detail: 'A segmentation fault was recorded. The underlying cause is unknown.',
        nextSteps: ['Inspect the detailed application log.'],
        evidence: [
            { path: 'output/scripts/recon-all.log', text: '<script>evidence()</script>', line: 42, offset: 120 },
        ],
    },
};

function setup(props: ComponentProps<typeof TaskDiagnostics> = { task }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    function wrapper({ children }: { children: ReactNode }) {
        return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    }
    return { ...render(<TaskDiagnostics {...props} />, { wrapper }), client };
}

beforeEach(() => {
    mocks.get.mockReset();
    mocks.get.mockResolvedValue({ data: summary });
});
afterEach(cleanup);

it.each([...Object.values(ETaskStatus).filter((status) => status !== ETaskStatus.FAILED), undefined])(
    'renders nothing and makes no requests for status %s',
    (status) => {
        const { container } = setup({ task: { ...task, status } });
        expect(container).toBeEmptyDOMElement();
        expect(mocks.get).not.toHaveBeenCalled();
    }
);

it.each([
    { ...task, aws_job_id: undefined },
    { ...task, _id: undefined },
])('makes no requests without both task and AWS job IDs', (incompleteTask) => {
    const { container } = setup({ task: incompleteTask });
    expect(container).toBeEmptyDOMElement();
    expect(mocks.get).not.toHaveBeenCalled();
});

it('shows a compact failure explanation and opens the exact evidence through the existing log view', async () => {
    const onOpenEvidence = vi.fn();
    const { container } = setup({ task, onOpenEvidence });
    expect(await screen.findByText('Surface reconstruction crashed')).toBeInTheDocument();
    expect(screen.getByText(/underlying cause is unknown/)).toBeInTheDocument();
    expect(screen.getByText('Inspect the detailed application log.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Jump to error' }));
    expect(onOpenEvidence).toHaveBeenCalledWith(summary.summary?.evidence[0]);
    expect(mocks.get).toHaveBeenCalledOnce();
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringContaining('task/task/diagnostics'),
        expect.objectContaining({ params: { runId: 'job' }, signal: expect.any(AbortSignal) })
    );
    expect(container.querySelector('pre, table, script')).toBeNull();
    expect(screen.queryByText('<script>evidence()</script>')).toBeNull();
    expect(screen.queryByText(/Saved diagnostic files|Run: job|explanation and files/)).toBeNull();
});

it('keeps additional evidence collapsed and sends the selected log location to the log view', async () => {
    const relatedEvidence = { path: 'output/rh.log', text: 'worker stopped', line: 18, offset: 340 };
    mocks.get.mockResolvedValue({
        data: {
            ...summary,
            summary: { ...summary.summary, evidence: [...summary.summary!.evidence, relatedEvidence] },
        },
    });
    const onOpenEvidence = vi.fn();
    setup({ task, onOpenEvidence });
    const relatedLogs = await screen.findByRole('button', { name: 'Related logs' });
    expect(relatedLogs).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('output/rh.log:18')).toBeNull();
    fireEvent.click(relatedLogs);
    fireEvent.click(await screen.findByRole('button', { name: 'output/rh.log:18' }));
    expect(onOpenEvidence).toHaveBeenCalledWith(relatedEvidence);
    expect(screen.queryByText('worker stopped')).toBeNull();
});

it('preserves an unknown explanation and offers Open logs only when a handler is supplied', async () => {
    mocks.get.mockResolvedValue({
        data: {
            ...summary,
            summary: {
                kind: 'unknown',
                title: 'Task failed',
                detail: 'The cause could not be determined.',
                nextSteps: [],
                evidence: [],
            },
        },
    });
    const onOpenLogs = vi.fn();
    const { rerender } = setup({ task, onOpenLogs });
    expect(await screen.findByText('The cause could not be determined.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Open logs' }));
    expect(onOpenLogs).toHaveBeenCalledOnce();
    rerender(<TaskDiagnostics task={task} />);
    expect(screen.queryByRole('button', { name: 'Open logs' })).toBeNull();
    expect(screen.getByText(/Check the CloudWatch logs below/)).toBeInTheDocument();
});

it('points to CloudWatch when no failure explanation is available', async () => {
    mocks.get.mockResolvedValue({ data: { ...summary, summary: null } });
    setup();
    expect(await screen.findByText(/No specific cause was identified/)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
});

describe.each(['pending', 'partial', 'failed', 'unknown'] as const)('upload state %s', (uploadStatus) => {
    it('does not offer a jump into unverified logs', async () => {
        mocks.get.mockResolvedValue({ data: { ...summary, uploadStatus } });
        setup({ task, onOpenEvidence: vi.fn() });
        await screen.findByText('Surface reconstruction crashed');
        expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
        expect(screen.getByText(/Check the CloudWatch logs below/)).toBeInTheDocument();
        expect(mocks.get).toHaveBeenCalledOnce();
    });
});

it.each(['legacy', 'unavailable'] as const)('does not jump to logs with %s provenance', async (provenance) => {
    mocks.get.mockResolvedValue({ data: { ...summary, provenance } });
    setup({ task, onOpenEvidence: vi.fn() });
    await screen.findByText('Surface reconstruction crashed');
    expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
});

it('allows retrying a failed summary request', async () => {
    mocks.get.mockRejectedValueOnce(new Error('Network unavailable'));
    setup({ task, onOpenEvidence: vi.fn() });
    expect(await screen.findByText('Failure explanation unavailable')).toBeInTheDocument();
    expect(screen.getByText(/Check the CloudWatch logs below/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Surface reconstruction crashed')).toBeInTheDocument();
    expect(screen.queryByText('Failure explanation unavailable')).toBeNull();
    expect(mocks.get).toHaveBeenCalledTimes(2);
});

it('hides a cached explanation when refreshing it fails', async () => {
    const { client } = setup({ task, onOpenEvidence: vi.fn() });
    await screen.findByText('Surface reconstruction crashed');
    mocks.get.mockRejectedValue(new Error('Request failed'));
    await act(async () => {
        await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    });
    expect(await screen.findByText('Failure explanation unavailable')).toBeInTheDocument();
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
});

it('hides cached details, notifies the parent, and stops summary requests after a 409', async () => {
    const onRunInvalidated = vi.fn();
    const { client } = setup({ task, onOpenEvidence: vi.fn(), onRunInvalidated });
    await screen.findByText('Surface reconstruction crashed');
    mocks.get.mockRejectedValue({ response: { status: 409, data: { message: 'The task has a newer run.' } } });
    await act(async () => {
        await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    });
    expect(await screen.findByText(/Previous failure details are hidden/)).toBeInTheDocument();
    expect(onRunInvalidated).toHaveBeenCalledOnce();
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    expect(mocks.get).toHaveBeenCalledTimes(2);
});

it('rejects a summary labeled with a different run', async () => {
    const onRunInvalidated = vi.fn();
    mocks.get.mockResolvedValue({ data: { ...summary, runId: 'older-job' } });
    setup({ task, onOpenEvidence: vi.fn(), onRunInvalidated });
    expect(await screen.findByText(/Previous failure details are hidden/)).toBeInTheDocument();
    expect(onRunInvalidated).toHaveBeenCalledOnce();
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
});

it('aborts the old summary and discards late responses after switching runs', async () => {
    let resolveOld: (value: unknown) => void = () => {};
    mocks.get.mockImplementationOnce(() => new Promise((resolve) => (resolveOld = resolve)));
    const { rerender } = setup();
    await waitFor(() => expect(mocks.get).toHaveBeenCalledOnce());
    const oldSignal = mocks.get.mock.calls[0][1].signal as AbortSignal;
    mocks.get.mockResolvedValue({
        data: { ...summary, runId: 'new-job', summary: { ...summary.summary, title: 'New run failed' } },
    });
    rerender(<TaskDiagnostics task={{ ...task, aws_job_id: 'new-job' }} />);
    expect(await screen.findByText('New run failed')).toBeInTheDocument();
    expect(oldSignal.aborted).toBe(true);
    await act(async () => resolveOld({ data: summary }));
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.getByText('New run failed')).toBeInTheDocument();
});

it('aborts pending diagnostics and removes the explanation when a task resumes', async () => {
    let resolveOld: (value: unknown) => void = () => {};
    mocks.get.mockImplementationOnce(() => new Promise((resolve) => (resolveOld = resolve)));
    const { rerender, container } = setup();
    await waitFor(() => expect(mocks.get).toHaveBeenCalledOnce());
    const oldSignal = mocks.get.mock.calls[0][1].signal as AbortSignal;
    rerender(<TaskDiagnostics task={{ ...task, status: ETaskStatus.RUNNING }} />);
    expect(oldSignal.aborted).toBe(true);
    await act(async () => resolveOld({ data: summary }));
    expect(container).toBeEmptyDOMElement();
    expect(mocks.get).toHaveBeenCalledOnce();
});

it('cancels pending diagnostics when another log request invalidates the run', async () => {
    let resolveOld: (value: unknown) => void = () => {};
    mocks.get.mockImplementationOnce(() => new Promise((resolve) => (resolveOld = resolve)));
    const onRunInvalidated = vi.fn();
    const { rerender, client } = setup({ task, onRunInvalidated });
    await waitFor(() => expect(mocks.get).toHaveBeenCalledOnce());
    const oldSignal = mocks.get.mock.calls[0][1].signal as AbortSignal;
    rerender(<TaskDiagnostics task={task} runInvalidated onRunInvalidated={onRunInvalidated} />);
    expect(oldSignal.aborted).toBe(true);
    expect(screen.getByText(/Previous failure details are hidden/)).toBeInTheDocument();
    await act(async () => resolveOld({ data: summary }));
    await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(mocks.get).toHaveBeenCalledOnce();
    expect(onRunInvalidated).not.toHaveBeenCalled();
});
