import { ComponentProps, ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { ITaskDiagnostics } from '@/domains/taskDiagnostic/TaskDiagnostics.model';
import { taskDiagnosticQueries } from '@/domains/taskDiagnostic/taskDiagnosticQueries';
import TaskDiagnostics from './TaskDiagnostics';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
const task: ITask = {
    _id: 'task',
    aws_job_id: 'job',
    resource_id: '507f1f77bcf86cd799439011',
    status: ETaskStatus.FAILED,
};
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

it.each([undefined, '', 'undefined', 'not-a-resource', '507f1f77bcf86cd79943901'])(
    'makes no requests for unavailable resource %s',
    (resource_id) => {
        const { container } = setup({ task: { ...task, resource_id } });
        expect(container).toBeEmptyDOMElement();
        expect(mocks.get).not.toHaveBeenCalled();
    }
);

it.each(['Dependency removed.', 'Dependency failed.'])(
    'does not repeat the known reason or fetch diagnostics for %s',
    (status_msg) => {
        const { container } = setup({ task: { ...task, status_msg } });
        expect(container).toBeEmptyDOMElement();
        expect(mocks.get).not.toHaveBeenCalled();
    }
);

it('does not show a warning card while checking for additional details', () => {
    mocks.get.mockImplementation(() => new Promise(() => {}));
    setup();
    expect(screen.getByRole('status')).toHaveTextContent('Checking failure details…');
    expect(screen.queryByRole('alert')).toBeNull();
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
    expect(container.querySelector('script')).toBeNull();
    expect(screen.getByText('<script>evidence()</script>')).toBeInTheDocument();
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
    expect(screen.queryByText(/CloudWatch/)).toBeNull();
});

it('uses a neutral status when no failure explanation is available', async () => {
    mocks.get.mockResolvedValue({ data: { ...summary, summary: null } });
    setup();
    expect(await screen.findByText('No additional failure details are available for this run.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
});

it('renders nothing when no summary adds to the existing task failure reason', async () => {
    mocks.get.mockResolvedValue({ data: { ...summary, summary: null } });
    const { container } = setup({ task: { ...task, status_msg: 'The container exited with an error.' } });
    await waitFor(() => expect(container).toBeEmptyDOMElement());
    expect(mocks.get).toHaveBeenCalledOnce();
});

it('does not infer a failure explanation or offer evidence from legacy task files', async () => {
    mocks.get.mockResolvedValue({
        data: { ...summary, provenance: 'legacy', uploadStatus: 'unknown', summary: null },
    });
    const onOpenEvidence = vi.fn();
    const { container } = setup({
        task: { ...task, status_msg: 'The container exited with an error.' },
        onOpenEvidence,
    });
    await waitFor(() => expect(container).toBeEmptyDOMElement());
    expect(mocks.get).toHaveBeenCalledOnce();
    expect(mocks.get.mock.calls[0][0]).toContain('/diagnostics');
    expect(onOpenEvidence).not.toHaveBeenCalled();
});

describe.each(['pending', 'partial', 'failed', 'unknown'] as const)('upload state %s', (uploadStatus) => {
    it('does not offer a jump into unverified logs', async () => {
        mocks.get.mockResolvedValue({ data: { ...summary, uploadStatus } });
        setup({ task, onOpenEvidence: vi.fn() });
        await screen.findByText('Surface reconstruction crashed');
        expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
        expect(screen.queryByText(/CloudWatch/)).toBeNull();
        expect(mocks.get).toHaveBeenCalledOnce();
    });
});

it('does not attribute an erroneous legacy summary to the selected run', async () => {
    mocks.get.mockResolvedValue({ data: { ...summary, provenance: 'legacy', uploadStatus: 'unknown' } });
    const onRunInvalidated = vi.fn();
    setup({ task, onOpenEvidence: vi.fn(), onRunInvalidated });
    await screen.findByText('No additional failure details are available for this run.');
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
    expect(onRunInvalidated).not.toHaveBeenCalled();
});

it('does not jump to logs with unavailable provenance', async () => {
    mocks.get.mockResolvedValue({ data: { ...summary, provenance: 'unavailable' } });
    setup({ task, onOpenEvidence: vi.fn() });
    await screen.findByText('Surface reconstruction crashed');
    expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
});

it('allows retrying a failed summary request', async () => {
    mocks.get.mockRejectedValueOnce(new Error('Network unavailable'));
    setup({ task, onOpenEvidence: vi.fn() });
    expect(await screen.findByText('Additional failure details are unavailable.')).toBeInTheDocument();
    expect(screen.queryByText(/CloudWatch/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Surface reconstruction crashed')).toBeInTheDocument();
    expect(screen.queryByText('Additional failure details are unavailable.')).toBeNull();
    expect(mocks.get).toHaveBeenCalledTimes(2);
});

it.each([400, 403, 404, 422])('does not expose a raw error or retry unavailable diagnostics (%s)', async (status) => {
    mocks.get.mockRejectedValue({ response: { status, data: { message: 'resource/undefined could not be loaded' } } });
    const { client } = setup();
    expect(await screen.findByText('Additional failure details are unavailable.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
    expect(screen.queryByText(/resource\/undefined|CloudWatch/)).toBeNull();
    await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    expect(mocks.get).toHaveBeenCalledOnce();
});

it.each([408, 429, 500, 503])('allows retrying a temporary HTTP failure (%s)', async (status) => {
    mocks.get.mockRejectedValueOnce({ response: { status } });
    setup();
    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Surface reconstruction crashed')).toBeInTheDocument();
    expect(mocks.get).toHaveBeenCalledTimes(2);
});

it('hides a cached explanation when refreshing it fails', async () => {
    const { client } = setup({ task, onOpenEvidence: vi.fn() });
    await screen.findByText('Surface reconstruction crashed');
    mocks.get.mockRejectedValue(new Error('Request failed'));
    await act(async () => {
        await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    });
    expect(await screen.findByText('Additional failure details are unavailable.')).toBeInTheDocument();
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
    expect(await screen.findByText(/Task details changed/)).toBeInTheDocument();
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
    expect(await screen.findByText(/Task details changed/)).toBeInTheDocument();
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

it.each([
    ['resumes', { ...task, status: ETaskStatus.RUNNING }],
    ['loses its resource', { ...task, resource_id: undefined }],
    ['reports a removed dependency', { ...task, status_msg: 'Dependency removed.' }],
] as const)('aborts pending diagnostics and removes the explanation when a task %s', async (_, updatedTask) => {
    let resolveOld: (value: unknown) => void = () => {};
    mocks.get.mockImplementationOnce(() => new Promise((resolve) => (resolveOld = resolve)));
    const { rerender, container } = setup();
    await waitFor(() => expect(mocks.get).toHaveBeenCalledOnce());
    const oldSignal = mocks.get.mock.calls[0][1].signal as AbortSignal;
    rerender(<TaskDiagnostics task={updatedTask} />);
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
    expect(screen.getByText(/Task details changed/)).toBeInTheDocument();
    await act(async () => resolveOld({ data: summary }));
    await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(mocks.get).toHaveBeenCalledOnce();
    expect(onRunInvalidated).not.toHaveBeenCalled();
});

it.each([{ code: 'TASK_FILE_CHANGED' }, { message: 'The file changed; refresh the task diagnostics' }])(
    'allows retrying summary conflicts without invalidating the task run: %j',
    async (data) => {
        const onRunInvalidated = vi.fn();
        mocks.get.mockRejectedValueOnce({ response: { status: 409, data } });
        setup({ task, onRunInvalidated });
        fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
        expect(await screen.findByText('Surface reconstruction crashed')).toBeInTheDocument();
        expect(onRunInvalidated).not.toHaveBeenCalled();
        expect(screen.queryByText(/Task details changed/)).toBeNull();
    }
);
