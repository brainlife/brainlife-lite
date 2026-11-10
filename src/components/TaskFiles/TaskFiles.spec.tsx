import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ReactNode } from 'react';
import { TaskFileRunProps } from '@/hooks/useTaskFileList';
import TaskFiles from './TaskFiles';
import { getDownloadURLForFile } from './TaskFile.helpers';

const mocks = vi.hoisted(() => ({ get: vi.fn(), enqueueSnackbar: vi.fn() }));
vi.mock('@/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ auth: { jwt: 'test-jwt' } }) }));
vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar: mocks.enqueueSnackbar }),
    enqueueSnackbar: mocks.enqueueSnackbar,
}));
const file = (filename: string, directory = false) => ({ filename, directory, attrs: { size: 10, mtime: 1 } });
const page = (files: ReturnType<typeof file>[], nextToken?: string) => ({
    data: { files, nextToken, provenance: 'current', uploadStatus: 'complete' },
});
function setup(props: TaskFileRunProps = { taskId: 'task', awsRunId: 'run' }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return { client, ...render(<TaskFiles {...props} />, { wrapper }) };
}
beforeEach(() => {
    mocks.get.mockReset();
    mocks.enqueueSnackbar.mockReset();
});
afterEach(cleanup);

it('uses the existing expandable tree for AWS nested files, paginates every folder, and downloads clicked files', async () => {
    const downloaded: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
        downloaded.push(this.href);
    });
    mocks.get.mockImplementation((url: string, options: { params: { p: string; nextToken?: string } }) => {
        if (url.includes('/s3download'))
            return Promise.resolve({ data: { url: 'https://example.invalid/recon-all.log' } });
        const { p, nextToken } = options.params;
        if (p === 'output/scripts') return Promise.resolve(page([file('recon-all.log')]));
        if (p === 'output')
            return Promise.resolve(
                nextToken ? page([file('stats.log')]) : page([file('scripts', true)], 'folder-next')
            );
        return Promise.resolve(
            nextToken ? page([file('last.log')]) : page([file('output', true), file('root.log')], 'root-next')
        );
    });
    try {
        setup();
        fireEvent.click(await screen.findByText('output'));
        fireEvent.click(await screen.findByText('scripts'));
        fireEvent.click(await screen.findByText('recon-all.log'));
        await waitFor(() => expect(downloaded).toEqual(['https://example.invalid/recon-all.log']));
        fireEvent.click(screen.getByRole('button', { name: 'Load more in output' }));
        expect(await screen.findByText('stats.log')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Load more files' }));
        expect(await screen.findByText('last.log')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'download' })).not.toBeInTheDocument();
        expect(mocks.get.mock.calls.every(([url]) => /s3ls|s3download/.test(url))).toBe(true);
        expect(mocks.get.mock.calls.every(([, options]) => options.params.runId === 'run')).toBe(true);
        expect(mocks.get).toHaveBeenCalledWith(
            expect.stringContaining('/s3download'),
            expect.objectContaining({ params: { runId: 'run', p: 'output/scripts/recon-all.log' } })
        );
    } finally {
        click.mockRestore();
    }
});

it('preserves the SSH file tree and legacy download URL', async () => {
    mocks.get.mockResolvedValue({ data: { files: [file('slurm.err'), file('output', true)] } });
    setup({ taskId: 'ssh' });
    expect(await screen.findByText('slurm.err')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'download' })).toHaveLength(2);
    expect(mocks.get.mock.calls[0][0]).toContain('task/ls/ssh?p=');
    expect(mocks.get.mock.calls.some(([url]) => /s3ls|s3download/.test(url))).toBe(false);
    expect(getDownloadURLForFile('ssh', 'output/log.txt', 'test-jwt')).toContain(
        'task/download/ssh/output/log.txt/?at=test-jwt'
    );
});

it.each([
    ['current', 'pending', 'Task files are still being uploaded.'],
    ['current', 'partial', 'The task file upload did not finish.'],
    ['legacy', 'unknown', 'Files for this older run cannot be verified.'],
])(
    'explains unavailable AWS files for %s/%s without showing unverified rows',
    async (provenance, uploadStatus, message) => {
        mocks.get.mockResolvedValue({ data: { files: [file('unverified.log')], provenance, uploadStatus } });
        setup();
        expect(await screen.findByText(new RegExp(message.replace(/\./g, '\\.')))).toBeInTheDocument();
        expect(screen.queryByText('unverified.log')).not.toBeInTheDocument();
        expect(screen.queryByText('No files')).not.toBeInTheDocument();
    }
);

it('clears the whole tree when a nested listing reports a changed run', async () => {
    mocks.get.mockImplementation((_: string, options: { params: { p: string } }) =>
        options.params.p
            ? Promise.reject({ response: { status: 409, data: { message: 'Run changed' } } })
            : Promise.resolve(page([file('output', true), file('old.log')]))
    );
    const onRunInvalidated = vi.fn();
    setup({ taskId: 'task', awsRunId: 'run', onRunInvalidated });
    fireEvent.click(await screen.findByText('output'));
    expect(
        await screen.findByText('These task files changed. Refresh the task to view its current run.')
    ).toBeInTheDocument();
    expect(screen.queryByText('old.log')).not.toBeInTheDocument();
    expect(onRunInvalidated).toHaveBeenCalled();
});

it('clears the tree when a clicked file download reports a changed run', async () => {
    mocks.get.mockImplementation((url: string) =>
        url.includes('/s3download')
            ? Promise.reject({ response: { status: 409, data: { message: 'Run changed' } } })
            : Promise.resolve(page([file('old.log')]))
    );
    const onRunInvalidated = vi.fn();
    setup({ taskId: 'task', awsRunId: 'run', onRunInvalidated });
    fireEvent.click(await screen.findByText('old.log'));
    expect(
        await screen.findByText('These task files changed. Refresh the task to view its current run.')
    ).toBeInTheDocument();
    expect(onRunInvalidated).toHaveBeenCalled();
    expect(screen.queryByText('old.log')).not.toBeInTheDocument();
});

it('hides cached rows when refresh fails and permits retry', async () => {
    mocks.get
        .mockResolvedValueOnce(page([file('old.log')]))
        .mockRejectedValueOnce(new Error('Network unavailable'))
        .mockResolvedValue(page([file('new.log')]));
    setup();
    await screen.findByText('old.log');
    fireEvent.click(screen.getByRole('button', { name: 'refresh' }));
    expect(await screen.findByText('Network unavailable')).toBeInTheDocument();
    expect(screen.queryByText('old.log')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('new.log')).toBeInTheDocument();
});

it('aborts collapsed folders and does not show their late results in another run', async () => {
    let resolveFolder!: (value: ReturnType<typeof page>) => void;
    mocks.get.mockImplementation((_: string, options: { params: { p: string; runId: string } }) => {
        if (options.params.runId === 'new-run') return Promise.resolve(page([file('new.log')]));
        return options.params.p
            ? new Promise((resolve) => {
                  resolveFolder = resolve;
              })
            : Promise.resolve(page([file('output', true)]));
    });
    const { rerender } = setup();
    fireEvent.click(await screen.findByText('output'));
    await waitFor(() => expect(mocks.get).toHaveBeenCalledTimes(2));
    const signal = mocks.get.mock.calls[1][1].signal as AbortSignal;
    fireEvent.click(screen.getByText('output'));
    await waitFor(() => expect(signal.aborted).toBe(true));
    rerender(<TaskFiles taskId="task" awsRunId="new-run" />);
    expect(await screen.findByText('new.log')).toBeInTheDocument();
    await act(async () => resolveFolder(page([file('old-nested.log')])));
    expect(screen.queryByText('old-nested.log')).not.toBeInTheDocument();
});

it('cancels a pending signed download when the tree is invalidated', async () => {
    let resolveDownload!: (value: { data: { url: string } }) => void;
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    mocks.get.mockImplementation((url: string) =>
        url.includes('/s3download')
            ? new Promise((resolve) => {
                  resolveDownload = resolve;
              })
            : Promise.resolve(page([file('old.log')]))
    );
    try {
        const { rerender } = setup();
        fireEvent.click(await screen.findByText('old.log'));
        await screen.findByText('Preparing download…');
        const signal = mocks.get.mock.calls.find(([url]) => url.includes('/s3download'))?.[1].signal as AbortSignal;
        rerender(<TaskFiles taskId="task" awsRunId="run" runInvalidated />);
        expect(screen.queryByText('old.log')).not.toBeInTheDocument();
        await waitFor(() => expect(signal.aborted).toBe(true));
        await act(async () => resolveDownload({ data: { url: 'https://example.invalid/old.log' } }));
        expect(click).not.toHaveBeenCalled();
    } finally {
        click.mockRestore();
    }
});

it('hides earlier pages if later pagination can no longer verify the uploaded files', async () => {
    mocks.get.mockResolvedValueOnce(page([file('old.log')], 'next')).mockResolvedValue({
        data: { files: [], provenance: 'current', uploadStatus: 'pending' },
    });
    setup();
    await screen.findByText('old.log');
    fireEvent.click(screen.getByRole('button', { name: 'Load more files' }));
    expect(await screen.findByText('Task files are still being uploaded. Refresh to check again.')).toBeInTheDocument();
    expect(screen.queryByText('old.log')).not.toBeInTheDocument();
});
