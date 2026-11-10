import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ETaskStatus, ITask } from '@models/Instance.model';
import { ITaskDiagnosticEvidence, ITaskDiagnostics } from '@models/TaskDiagnostics.model';
import { taskDiagnosticQueries } from '@hooks/taskDiagnosticQueries';
import SidePanelTaskRun from './SidePanelTaskRun';

interface AwsViewerProps {
    task: ITask;
    logTarget?: ITaskDiagnosticEvidence;
    runInvalidated?: boolean;
    onRunInvalidated?: () => void;
}

interface TaskFilesProps {
    taskId?: string;
    awsRunId?: string;
    runInvalidated?: boolean;
    onRunInvalidated?: () => void;
}

const mocks = vi.hoisted(() => ({ get: vi.fn(), awsViewer: vi.fn(), taskFiles: vi.fn() }));
vi.mock('@/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('@/components/DisplayService', () => ({ default: () => null }));
vi.mock('@/components/TaskStatus', () => ({ default: () => null }));
vi.mock('./SidePanelTaskRunConfigs', () => ({ default: () => <div>Task configuration</div> }));
vi.mock('./SidePanelTaskRunHistory', () => ({ default: () => <div>Task history</div> }));
vi.mock('./SidePanelTaskEffectiveConfig', () => ({ default: () => <div>Effective AWS configuration</div> }));
vi.mock('./SidePanelTaskRunLogs', () => ({ default: () => <div>Existing task files and logs</div> }));
vi.mock('@/components/TaskFiles/TaskFiles', () => ({
    default: (props: TaskFilesProps) => {
        mocks.taskFiles(props);
        return (
            <section aria-label="Shared task file tree">
                <span>{props.runInvalidated ? 'Files hidden' : 'Saved task files'}</span>
                <button onClick={props.onRunInvalidated}>Simulate file run conflict</button>
            </section>
        );
    },
}));
vi.mock('@/components/AwsBatchTask', () => ({
    default: (props: AwsViewerProps) => {
        mocks.awsViewer(props);
        return (
            <section aria-label="Existing AWS log viewer">
                <span>{props.logTarget?.path ?? 'CloudWatch logs'}</span>
                <span>{props.runInvalidated ? 'Run invalidated' : 'Run current'}</span>
                <button onClick={props.onRunInvalidated}>Simulate log run conflict</button>
            </section>
        );
    },
}));

const task: ITask = { _id: 'task', aws_job_id: 'job', status: ETaskStatus.FAILED };
const evidence: ITaskDiagnosticEvidence = {
    path: 'output/scripts/recon-all.log',
    text: 'Segmentation fault',
    line: 247,
    offset: 14000,
};
const diagnostics: ITaskDiagnostics = {
    runId: 'job',
    provenance: 'current',
    uploadStatus: 'complete',
    summary: {
        kind: 'application-crash',
        title: 'Surface reconstruction crashed',
        detail: 'A segmentation fault was recorded. The underlying cause is unknown.',
        nextSteps: ['Inspect the detailed application log.'],
        evidence: [evidence],
    },
};
const clients: QueryClient[] = [];

function renderRun(appTask = task) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    clients.push(client);
    return {
        client,
        ...render(<SidePanelTaskRun appTask={appTask} />, {
            wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
        }),
    };
}

function viewerProps(): AwsViewerProps {
    return mocks.awsViewer.mock.lastCall?.[0];
}

function fileTreeProps(): TaskFilesProps {
    return mocks.taskFiles.mock.lastCall?.[0];
}

beforeEach(() => {
    vi.stubEnv('VITE_AMARETTI_API_URL', '/api/');
    mocks.awsViewer.mockReset();
    mocks.taskFiles.mockReset();
    mocks.get.mockReset();
    mocks.get.mockResolvedValue({ data: diagnostics });
});

afterEach(() => {
    cleanup();
    clients.splice(0).forEach((client) => client.clear());
    vi.unstubAllEnvs();
});

it('opens failure evidence in the existing AWS viewer and allows jumping to the same error again', async () => {
    renderRun();
    expect(screen.getByRole('region', { name: 'Existing AWS log viewer' })).toHaveTextContent('CloudWatch logs');
    expect(screen.getByText('Effective AWS configuration')).toBeInTheDocument();
    const jump = await screen.findByRole('button', { name: 'Jump to error' });

    fireEvent.click(jump);
    const firstTarget = viewerProps().logTarget;
    expect(firstTarget).toEqual(evidence);
    expect(screen.getByRole('region', { name: 'Existing AWS log viewer' })).toHaveTextContent(evidence.path);

    fireEvent.click(jump);
    expect(viewerProps().logTarget).toEqual(evidence);
    expect(viewerProps().logTarget).not.toBe(firstTarget);
    expect(mocks.get).toHaveBeenCalledOnce();
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringContaining('/task/task/diagnostics'),
        expect.objectContaining({ params: { runId: 'job' } })
    );
    expect(screen.queryByText('Existing task files and logs')).toBeNull();
    expect(mocks.taskFiles).not.toHaveBeenCalled();
});

it('hides the explanation and selected error when the AWS viewer detects a changed run', async () => {
    const { client } = renderRun();
    fireEvent.click(await screen.findByRole('button', { name: 'Jump to error' }));
    fireEvent.click(screen.getByRole('button', { name: /Files\s*\/\s*Logs/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Simulate log run conflict' }));

    expect(await screen.findByText(/Previous failure details are hidden/)).toBeInTheDocument();
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
    expect(viewerProps().logTarget).toBeUndefined();
    expect(viewerProps().runInvalidated).toBe(true);
    expect(fileTreeProps().runInvalidated).toBe(true);
    await act(async () => {
        await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    });
    expect(mocks.get).toHaveBeenCalledOnce();
});

it('clears the AWS error target when refreshing the explanation returns a run conflict', async () => {
    const { client } = renderRun();
    fireEvent.click(await screen.findByRole('button', { name: 'Jump to error' }));
    fireEvent.click(screen.getByRole('button', { name: /Files\s*\/\s*Logs/i }));
    mocks.get.mockRejectedValue({ response: { status: 409, data: { message: 'The task has a newer run.' } } });

    await act(async () => {
        await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    });
    await waitFor(() => expect(viewerProps().runInvalidated).toBe(true));
    expect(viewerProps().logTarget).toBeUndefined();
    expect(fileTreeProps().runInvalidated).toBe(true);
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();

    await act(async () => {
        await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    });
    expect(mocks.get).toHaveBeenCalledTimes(2);
});

it('cancels a pending explanation when the AWS logs invalidate its run', async () => {
    let resolveResponse: (value: { data: ITaskDiagnostics }) => void = () => {};
    mocks.get.mockImplementation(() => new Promise((resolve) => (resolveResponse = resolve)));
    renderRun();
    await waitFor(() => expect(mocks.get).toHaveBeenCalledOnce());
    const signal: AbortSignal = mocks.get.mock.calls[0][1].signal;

    fireEvent.click(screen.getByRole('button', { name: 'Simulate log run conflict' }));
    expect(signal.aborted).toBe(true);
    await act(async () => resolveResponse({ data: diagnostics }));

    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
    expect(viewerProps().runInvalidated).toBe(true);
});

it('resets the selected error and invalidation when a new AWS run is loaded', async () => {
    const { rerender } = renderRun();
    fireEvent.click(await screen.findByRole('button', { name: 'Jump to error' }));
    fireEvent.click(screen.getByRole('button', { name: /Files\s*\/\s*Logs/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Simulate log run conflict' }));
    mocks.get.mockResolvedValue({ data: { ...diagnostics, runId: 'new-job' } });

    rerender(<SidePanelTaskRun appTask={{ ...task, aws_job_id: 'new-job' }} />);
    expect(await screen.findByRole('button', { name: 'Jump to error' })).toBeInTheDocument();
    expect(viewerProps().runInvalidated).toBe(false);
    expect(viewerProps().logTarget).toBeUndefined();
    expect(viewerProps().task.aws_job_id).toBe('new-job');
    expect(screen.queryByRole('region', { name: 'Shared task file tree' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Files\s*\/\s*Logs/i }));
    expect(fileTreeProps()).toEqual(
        expect.objectContaining({ taskId: 'task', awsRunId: 'new-job', runInvalidated: false })
    );
    expect(mocks.get).toHaveBeenLastCalledWith(
        expect.stringContaining('/task/task/diagnostics'),
        expect.objectContaining({ params: { runId: 'new-job' } })
    );
});

it('removes the explanation and error target when the task is no longer failed', async () => {
    const { rerender } = renderRun();
    fireEvent.click(await screen.findByRole('button', { name: 'Jump to error' }));

    rerender(<SidePanelTaskRun appTask={{ ...task, status: ETaskStatus.RUNNING }} />);
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
    expect(viewerProps().logTarget).toBeUndefined();
    expect(screen.getByRole('region', { name: 'Existing AWS log viewer' })).toHaveTextContent('CloudWatch logs');
    expect(mocks.get).toHaveBeenCalledOnce();
});

it.each([ETaskStatus.FAILED, ETaskStatus.FINISHED, ETaskStatus.RUNNING])(
    'lazily opens the shared Files/Logs tree at the bottom of an AWS task with status %s',
    async (status) => {
        renderRun({ ...task, status });
        const filesToggle = screen.getByRole('button', { name: /Files\s*\/\s*Logs/i });
        expect(filesToggle).toHaveAttribute('aria-expanded', 'false');
        expect(mocks.taskFiles).not.toHaveBeenCalled();
        expect(
            screen.getByText('Task history').compareDocumentPosition(filesToggle) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();

        fireEvent.click(filesToggle);
        expect(screen.getByRole('region', { name: 'Shared task file tree' })).toBeInTheDocument();
        expect(fileTreeProps()).toEqual(
            expect.objectContaining({ taskId: 'task', awsRunId: 'job', runInvalidated: false })
        );

        fireEvent.click(filesToggle);
        await waitFor(() => expect(screen.queryByRole('region', { name: 'Shared task file tree' })).toBeNull());
        if (status !== ETaskStatus.FAILED) expect(mocks.get).not.toHaveBeenCalled();
    }
);

it('shares a file-tree run conflict with the explanation and the existing AWS log viewer', async () => {
    const { client } = renderRun();
    fireEvent.click(await screen.findByRole('button', { name: 'Jump to error' }));
    fireEvent.click(screen.getByRole('button', { name: /Files\s*\/\s*Logs/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Simulate file run conflict' }));

    expect(await screen.findByText(/Previous failure details are hidden/)).toBeInTheDocument();
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(viewerProps().logTarget).toBeUndefined();
    expect(viewerProps().runInvalidated).toBe(true);
    expect(fileTreeProps().runInvalidated).toBe(true);
    await act(async () => {
        await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    });
    expect(mocks.get).toHaveBeenCalledOnce();
});

it('keeps the original files and logs branch for non-AWS tasks without requesting diagnostics', () => {
    renderRun({ _id: 'ssh-task', status: ETaskStatus.FAILED });
    expect(screen.getByText('Existing task files and logs')).toBeInTheDocument();
    expect(screen.getByText('Task configuration')).toBeInTheDocument();
    expect(screen.getByText('Task history')).toBeInTheDocument();
    expect(screen.queryByText('Effective AWS configuration')).toBeNull();
    expect(screen.queryByRole('region', { name: 'Existing AWS log viewer' })).toBeNull();
    expect(screen.queryByRole('button', { name: /Files\s*\/\s*Logs/i })).toBeNull();
    expect(mocks.get).not.toHaveBeenCalled();
    expect(mocks.awsViewer).not.toHaveBeenCalled();
    expect(mocks.taskFiles).not.toHaveBeenCalled();
});
