import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ETaskStatus, ITask } from '@models/Instance.model';
import { ITaskDiagnostics } from '@models/TaskDiagnostics.model';
import TaskDiagnostics from './TaskDiagnostics';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/axios.config', () => ({ default: { get: mocks.get } }));
const task: ITask = { _id: 'task', aws_job_id: 'job', status: ETaskStatus.FAILED };
const summary: ITaskDiagnostics = {
    runId: 'job',
    provenance: 'current',
    uploadStatus: 'complete',
    evidenceTruncated: true,
    summary: {
        kind: 'application-crash',
        title: 'Surface reconstruction crashed',
        detail: 'A segmentation fault was recorded. The underlying cause is unknown.',
        nextSteps: ['Inspect the detailed application log.'],
        evidence: [{ path: 'output/scripts/recon-all.log', text: '<script>evidence()</script>', offset: 120 }],
    },
};
const file = (filename: string, directory = false) => ({ filename, directory, attrs: { size: 200, mtime: 1 } });

function wrapper({ children }: { children: React.ReactNode }) {
    return (
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } })}>
            {children}
        </QueryClientProvider>
    );
}

beforeEach(() => {
    mocks.get.mockReset();
    mocks.get.mockImplementation(
        (url: string, options: { params: { p?: string; offset?: number; nextToken?: string } }) => {
            if (url.endsWith('/diagnostics')) return Promise.resolve({ data: summary });
            if (url.endsWith('/s3ls')) {
                return Promise.resolve({
                    data: {
                        files: options.params.p
                            ? [file('recon-all.log')]
                            : [file('output', true), file('cloudwatch.log')],
                        provenance: 'current',
                        uploadStatus: 'complete',
                    },
                });
            }
            if (url.endsWith('/s3preview')) {
                return Promise.resolve({
                    data: {
                        path: options.params.p,
                        text: 'starting\n<script>error()</script>\nSegmentation fault',
                        offset: options.params.offset ?? 100,
                        size: 200,
                        truncated: true,
                        binary: false,
                        nextOffset: options.params.offset === 0 ? 100 : undefined,
                    },
                });
            }
            return Promise.reject(new Error('Unexpected request'));
        }
    );
});
afterEach(cleanup);

it('shows the server explanation and evidence as text, and opens the referenced log', async () => {
    const { container } = render(<TaskDiagnostics task={task} />, { wrapper });
    expect(await screen.findByText('Surface reconstruction crashed')).toBeInTheDocument();
    expect(screen.getByText(/underlying cause is unknown/)).toBeInTheDocument();
    expect(screen.getByText('<script>evidence()</script>')).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Open output/scripts/recon-all.log' }));
    expect(await screen.findByRole('region', { name: 'Diagnostic file preview' })).toHaveTextContent(
        'Segmentation fault'
    );
    expect(container.querySelector('script')).toBeNull();
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringContaining('/s3preview'),
        expect.objectContaining({ params: { runId: 'job', p: 'output/scripts/recon-all.log', offset: 120 } })
    );
});

it('browses folders and keeps preview filtering limited to the loaded excerpt', async () => {
    render(<TaskDiagnostics task={task} />, { wrapper });
    fireEvent.click(await screen.findByRole('button', { name: 'output Folder' }));
    expect(await screen.findByText('recon-all.log')).toBeInTheDocument();
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringContaining('/s3ls'),
        expect.objectContaining({ params: { runId: 'job', p: 'output', nextToken: undefined } })
    );
    fireEvent.click(screen.getByText('recon-all.log'));
    const preview = await screen.findByRole('region', { name: 'Diagnostic file preview' });
    fireEvent.change(screen.getByLabelText('Filter loaded lines'), { target: { value: 'fault' } });
    expect(preview).toHaveTextContent('Segmentation fault');
    expect(preview).not.toHaveTextContent('starting');
    expect(screen.getByText(/does not search the entire file/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Beginning' }));
    expect(await screen.findByRole('button', { name: 'Next excerpt' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Task files' }));
    expect(screen.queryByRole('region', { name: 'Diagnostic file preview' })).toBeNull();
});

it('loads additional listing pages without losing the first page', async () => {
    mocks.get.mockImplementation((url: string, options: { params: { nextToken?: string } }) =>
        Promise.resolve({
            data: url.endsWith('/diagnostics')
                ? summary
                : {
                      files: [file(options.params.nextToken ? 'second.log' : 'first.log')],
                      nextToken: options.params.nextToken ? undefined : 'page-two',
                  },
        })
    );
    render(<TaskDiagnostics task={task} />, { wrapper });
    fireEvent.click(await screen.findByRole('button', { name: 'Load more files' }));
    expect(await screen.findByText('second.log')).toBeInTheDocument();
    expect(screen.getByText('first.log')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Load more files' })).toBeNull();
});

describe.each(['pending', 'partial', 'failed', 'unknown'] as const)('upload state %s', (uploadStatus) => {
    it('does not request potentially stale files or previews', async () => {
        mocks.get.mockResolvedValue({
            data: {
                ...summary,
                summary: null,
                uploadStatus,
                provenance: uploadStatus === 'unknown' ? 'legacy' : 'current',
            },
        });
        render(<TaskDiagnostics task={task} />, { wrapper });
        await waitFor(() => expect(screen.queryByText('Loading diagnostics…')).toBeNull());
        expect(mocks.get.mock.calls.every(([url]) => url.endsWith('/diagnostics'))).toBe(true);
        expect(screen.queryByText('Saved diagnostic files')).toBeNull();
    });
});

it('discards late responses and clears the selected file after switching runs', async () => {
    const { rerender } = render(<TaskDiagnostics task={task} />, { wrapper });
    await screen.findByText('cloudwatch.log');
    let resolvePreview: (value: unknown) => void = () => {};
    mocks.get.mockImplementation((url: string) => {
        if (url.endsWith('/s3preview')) return new Promise((resolve) => (resolvePreview = resolve));
        return new Promise(() => {});
    });
    fireEvent.click(screen.getByText('cloudwatch.log'));
    await screen.findByText('Loading file preview…');
    rerender(<TaskDiagnostics task={{ ...task, aws_job_id: 'new-job' }} />);
    resolvePreview({ data: { text: 'OLD RUN CONTENT', binary: false } });
    await waitFor(() => expect(screen.getByText('Run: new-job')).toBeInTheDocument());
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.queryByText(/OLD RUN CONTENT/)).toBeNull();
    expect(screen.queryByText('cloudwatch.log')).toBeNull();
});

it('offers download for binary files without presenting them as text', async () => {
    const implementation = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((url: string, options: unknown) =>
        url.endsWith('/s3preview')
            ? Promise.resolve({ data: { text: '', binary: true, size: 200, offset: 0, truncated: false } })
            : implementation?.(url, options)
    );
    render(<TaskDiagnostics task={task} />, { wrapper });
    fireEvent.click(await screen.findByText('cloudwatch.log'));
    expect(await screen.findByText(/cannot be previewed as text/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download file' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Filter loaded lines')).toBeNull();
});

it('keeps backend errors visible and allows refreshing diagnostics', async () => {
    mocks.get.mockRejectedValueOnce({ response: { status: 409, data: { message: 'The task has a newer run.' } } });
    render(<TaskDiagnostics task={task} />, { wrapper });
    expect(await screen.findByText(/The task has a newer run/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Refresh diagnostics' }));
    expect(await screen.findByText('Surface reconstruction crashed')).toBeInTheDocument();
});

it('makes no requests for non-Batch tasks', () => {
    render(<TaskDiagnostics task={{ _id: 'ssh-task' }} />, { wrapper });
    expect(mocks.get).not.toHaveBeenCalled();
});

it('hides cached diagnosis, files, and preview when a refresh detects a newer run', async () => {
    render(<TaskDiagnostics task={task} />, { wrapper });
    fireEvent.click(await screen.findByText('cloudwatch.log'));
    await screen.findByRole('region', { name: 'Diagnostic file preview' });
    mocks.get.mockRejectedValue({ response: { status: 409, data: { message: 'The task has a newer run.' } } });
    fireEvent.click(screen.getByRole('button', { name: 'Refresh diagnostics' }));
    expect(await screen.findByText(/Previous diagnostics are hidden/)).toBeInTheDocument();
    expect(screen.queryByText('Surface reconstruction crashed')).toBeNull();
    expect(screen.queryByText('Saved diagnostic files')).toBeNull();
    expect(screen.queryByRole('region', { name: 'Diagnostic file preview' })).toBeNull();
});

it('hides the old excerpt if refreshing its file fails', async () => {
    render(<TaskDiagnostics task={task} />, { wrapper });
    fireEvent.click(await screen.findByText('cloudwatch.log'));
    await screen.findByRole('region', { name: 'Diagnostic file preview' });
    const implementation = mocks.get.getMockImplementation();
    mocks.get.mockImplementation((url: string, options: unknown) =>
        url.endsWith('/s3preview')
            ? Promise.reject(new Error('File could not be verified'))
            : implementation?.(url, options)
    );
    fireEvent.click(screen.getByRole('button', { name: 'Refresh diagnostics' }));
    expect(await screen.findByText('File could not be verified')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Diagnostic file preview' })).toBeNull();
});

it('requests a fresh download for the selected file and run', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    try {
        render(<TaskDiagnostics task={task} />, { wrapper });
        fireEvent.click(await screen.findByText('cloudwatch.log'));
        await screen.findByRole('region', { name: 'Diagnostic file preview' });
        mocks.get.mockResolvedValueOnce({ data: { url: 'https://example.test/signed-file' } });
        fireEvent.click(screen.getByRole('button', { name: 'Download file' }));
        await waitFor(() => expect(click).toHaveBeenCalledOnce());
        expect(mocks.get).toHaveBeenCalledWith(
            expect.stringContaining('/s3download'),
            expect.objectContaining({ params: { runId: 'job', p: 'cloudwatch.log' } })
        );
    } finally {
        click.mockRestore();
    }
});
