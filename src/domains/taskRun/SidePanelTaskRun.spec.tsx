import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@mui/material';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ETaskStatus } from '@/domains/task/Task.model';
import { ITask } from '@/domains/instance/Instance.model';
import { ITaskDiagnosticEvidence, ITaskDiagnostics } from '@/domains/taskDiagnostic/TaskDiagnostics.model';
import { taskDiagnosticQueries } from '@/domains/taskDiagnostic/taskDiagnosticQueries';
import Theme from '@/app/theme';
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

const mocks = vi.hoisted(() => ({ get: vi.fn(), awsViewer: vi.fn(), taskFiles: vi.fn(), realTaskStatus: false }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('./DisplayService', () => ({ default: () => null }));
vi.mock('@/domains/taskRun/TaskStatus', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@/domains/taskRun/TaskStatus')>();
    return {
        ...actual,
        default: (props: { task: ITask }) => (mocks.realTaskStatus ? <actual.default {...props} /> : null),
    };
});
vi.mock('./SidePanelTaskRunConfigs', () => ({ default: () => <div>Task configuration</div> }));
vi.mock('./SidePanelTaskRunHistory', () => ({ default: () => <div>Task history</div> }));
vi.mock('./SidePanelTaskEffectiveConfig', () => ({ default: () => <div>Effective AWS configuration</div> }));
vi.mock('./SidePanelTaskRunLogs', () => ({ default: () => <div>Existing task files and logs</div> }));
vi.mock('./TaskFiles', () => ({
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
vi.mock('./AwsBatchTask', () => ({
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

const task: ITask = {
    _id: 'task',
    aws_job_id: 'job',
    resource_id: '507f1f77bcf86cd799439011',
    status: ETaskStatus.FAILED,
};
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

function renderRun(appTask = task, withTheme = false) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    clients.push(client);
    return {
        client,
        ...render(<SidePanelTaskRun token="test-jwt" appTask={appTask} />, {
            wrapper: ({ children }) => (
                <QueryClientProvider client={client}>
                    {withTheme ? (
                        <ThemeProvider theme={Theme} defaultMode="light">
                            {children}
                        </ThemeProvider>
                    ) : (
                        children
                    )}
                </QueryClientProvider>
            ),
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
    mocks.realTaskStatus = false;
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

    expect(await screen.findByText(/Task details changed/)).toBeInTheDocument();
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

    rerender(<SidePanelTaskRun token="test-jwt" appTask={{ ...task, aws_job_id: 'new-job' }} />);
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

    rerender(<SidePanelTaskRun token="test-jwt" appTask={{ ...task, status: ETaskStatus.RUNNING }} />);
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

    expect(await screen.findByText(/Task details changed/)).toBeInTheDocument();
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

it.each([
    {
        statusMessage: 'Dependency removed.',
        explanation: 'An input task was removed.',
        recovery: 'Recreate the missing input task, then rerun this task.',
        resourceId: undefined,
    },
    {
        statusMessage: 'Dependency failed.',
        explanation: 'An input task failed.',
        recovery: 'Rerun or replace the failed input task before retrying this task.',
        resourceId: task.resource_id,
    },
])(
    'explains $statusMessage once in the existing themed task status',
    ({ statusMessage, explanation, recovery, resourceId }) => {
        mocks.realTaskStatus = true;
        renderRun({ ...task, resource_id: resourceId, status_msg: statusMessage }, true);

        const status = screen.getByRole('alert');
        expect(status).toHaveTextContent(explanation);
        expect(status).toHaveTextContent(recovery);
        expect(screen.getAllByRole('alert')).toHaveLength(1);
        expect(screen.getByRole('button', { name: 'Rerun task' })).toBeInTheDocument();
        expect(screen.getByText('Task configuration')).toBeInTheDocument();
        expect(screen.getByText('Effective AWS configuration')).toBeInTheDocument();
        expect(screen.getByText('Task history')).toBeInTheDocument();
        expect(screen.queryByRole('region', { name: 'Existing AWS log viewer' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();

        fireEvent.click(screen.getByRole('button', { name: /Files\s*\/\s*Logs/i }));
        expect(
            screen.getByText(/Files and logs are unavailable because this run was blocked by an input task/)
        ).toBeInTheDocument();
        expect(screen.getAllByRole('alert')).toHaveLength(1);
        expect(screen.queryByText(/explanation unavailable|CastError|ObjectId/)).toBeNull();
        expect(mocks.get).not.toHaveBeenCalled();
        expect(mocks.awsViewer).not.toHaveBeenCalled();
        expect(mocks.taskFiles).not.toHaveBeenCalled();
    }
);

it.each([undefined, '', 'undefined', 'invalid-resource'])(
    'avoids AWS requests for resource %s despite a retained job ID',
    (resourceId) => {
        renderRun({ ...task, resource_id: resourceId });
        expect(screen.queryByRole('region', { name: 'Existing AWS log viewer' })).toBeNull();
        expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: /Files\s*\/\s*Logs/i }));
        expect(
            screen.getByText(/Files and logs are unavailable because this task has no assigned compute resource/)
        ).toBeInTheDocument();
        expect(mocks.get).not.toHaveBeenCalled();
        expect(mocks.awsViewer).not.toHaveBeenCalled();
        expect(mocks.taskFiles).not.toHaveBeenCalled();
    }
);

it('keeps a dependency-blocked non-AWS task out of the remote files and logs viewer', () => {
    mocks.realTaskStatus = true;
    renderRun({ _id: 'ssh-task', status: ETaskStatus.FAILED, status_msg: 'Dependency removed.' }, true);
    expect(screen.getByRole('alert')).toHaveTextContent('An input task was removed.');
    expect(screen.queryByText('Existing task files and logs')).toBeNull();
    expect(screen.queryByRole('button', { name: /Files\s*\/\s*Logs/i })).toBeNull();
    expect(mocks.get).not.toHaveBeenCalled();
    expect(mocks.awsViewer).not.toHaveBeenCalled();
    expect(mocks.taskFiles).not.toHaveBeenCalled();
});

it('drops previous error navigation when the resource assignment is cleared and restored', async () => {
    const { rerender, client } = renderRun();
    fireEvent.click(await screen.findByRole('button', { name: 'Jump to error' }));
    fireEvent.click(screen.getByRole('button', { name: /Files\s*\/\s*Logs/i }));
    expect(viewerProps().logTarget).toEqual(evidence);

    rerender(<SidePanelTaskRun token="test-jwt" appTask={{ ...task, resource_id: undefined }} />);
    expect(screen.queryByRole('region', { name: 'Existing AWS log viewer' })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Shared task file tree' })).toBeNull();
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    await act(async () => {
        await client.invalidateQueries({ queryKey: taskDiagnosticQueries.run('task', 'job') });
    });
    expect(mocks.get).toHaveBeenCalledOnce();

    rerender(<SidePanelTaskRun token="test-jwt" appTask={task} />);
    expect(await screen.findByRole('button', { name: 'Jump to error' })).toBeInTheDocument();
    expect(viewerProps().logTarget).toBeUndefined();
    expect(viewerProps().runInvalidated).toBe(false);
    expect(screen.getByRole('button', { name: /Files\s*\/\s*Logs/i })).toHaveAttribute('aria-expanded', 'false');
});
