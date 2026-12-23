import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ReactNode } from 'react';
import { TaskFileRunProps } from '@/domains/taskFile/useTaskFileList';
import TaskFiles from './TaskFiles';
import { getDownloadURLForFile } from './TaskFile.helpers';

const mocks = vi.hoisted(() => ({ get: vi.fn(), plainGet: vi.fn(), enqueueSnackbar: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));
vi.mock('@/lib/plainHttp', () => ({ default: { get: mocks.plainGet } }));
vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar: mocks.enqueueSnackbar }),
    enqueueSnackbar: mocks.enqueueSnackbar,
}));
vi.mock('@monaco-editor/react', () => ({
    default: ({ value }: { value: string }) => <pre data-testid="text-editor">{value}</pre>,
}));
const file = (filename: string, directory = false) => ({ filename, directory, attrs: { size: 10, mtime: 1 } });
const page = (files: ReturnType<typeof file>[], nextToken?: string) => ({
    data: { files, nextToken, provenance: 'current', uploadStatus: 'complete' },
});
const preview = (path: string, text: string, overrides = {}) => ({
    data: { path, text, size: text.length, offset: 0, binary: false, truncated: false, ...overrides },
});
const clients: QueryClient[] = [];
function setup(props: TaskFileRunProps = { taskId: 'task', awsRunId: 'run' }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    clients.push(client);
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return { client, ...render(<TaskFiles token="test-jwt" {...props} />, { wrapper }) };
}
beforeEach(() => {
    vi.stubEnv('VITE_AMARETTI_API_URL', '/api/');
    mocks.get.mockReset();
    mocks.plainGet.mockReset();
    mocks.enqueueSnackbar.mockReset();
});
afterEach(() => {
    cleanup();
    clients.splice(0).forEach((client) => client.clear());
    vi.unstubAllEnvs();
});

it('opens nested AWS logs in place, paginates folders, and downloads only with the explicit control', async () => {
    const downloaded: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
        downloaded.push(this.href);
    });
    mocks.get.mockImplementation((url: string, options: { params: { p: string; nextToken?: string } }) => {
        if (url.includes('/s3download'))
            return Promise.resolve({ data: { url: 'https://example.invalid/recon-all.log' } });
        if (url.includes('/s3preview'))
            return Promise.resolve(preview(options.params.p, 'Reconstruction started\nSegmentation fault'));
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
        expect(await screen.findByTestId('text-editor')).toHaveTextContent('Segmentation fault');
        expect(downloaded).toEqual([]);
        expect(mocks.get.mock.calls.some(([url]) => /s3download/.test(url))).toBe(false);
        fireEvent.click(screen.getByRole('button', { name: 'Download recon-all.log' }));
        await waitFor(() => expect(downloaded).toEqual(['https://example.invalid/recon-all.log']));
        fireEvent.click(screen.getByRole('button', { name: 'Load more in output' }));
        expect(await screen.findByText('stats.log')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Load more files' }));
        expect(await screen.findByText('last.log')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'download' })).not.toBeInTheDocument();
        expect(mocks.get.mock.calls.every(([url]) => /s3ls|s3preview|s3download/.test(url))).toBe(true);
        expect(mocks.get.mock.calls.every(([, options]) => options.params.runId === 'run')).toBe(true);
        expect(mocks.get).toHaveBeenCalledWith(
            expect.stringContaining('/s3download'),
            expect.objectContaining({ params: { runId: 'run', p: 'output/scripts/recon-all.log' } })
        );
    } finally {
        click.mockRestore();
    }
});

it('shows a placeholder row while a folder loads', async () => {
    let resolveFolder: (value: ReturnType<typeof page>) => void = () => undefined;
    mocks.get.mockImplementation((_url: string, options: { params: { p: string } }) =>
        options.params.p === 'output'
            ? new Promise((resolve) => {
                  resolveFolder = resolve;
              })
            : Promise.resolve(page([file('output', true)]))
    );
    const { container } = setup();
    fireEvent.click(await screen.findByText('output'));
    await waitFor(() => expect(container.querySelectorAll('.MuiSkeleton-root')).toHaveLength(1));
    expect(screen.queryByText('stats.log')).not.toBeInTheDocument();
    await act(async () => resolveFolder(page([file('stats.log')])));
    expect(await screen.findByText('stats.log')).toBeInTheDocument();
    expect(container.querySelector('.MuiSkeleton-root')).toBeNull();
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
    ['current', 'failed', 'The task file upload did not finish.'],
    ['current', 'unknown', 'Task files are not available for this run yet.'],
    ['unavailable', 'unknown', 'Task files are not available for this run yet.'],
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

it('clears the tree when an explicit file download reports a changed run', async () => {
    mocks.get.mockImplementation((url: string) =>
        url.includes('/s3download')
            ? Promise.reject({ response: { status: 409, data: { message: 'Run changed' } } })
            : Promise.resolve(page([file('old.log')]))
    );
    const onRunInvalidated = vi.fn();
    setup({ taskId: 'task', awsRunId: 'run', onRunInvalidated });
    fireEvent.click(await screen.findByRole('button', { name: 'Download old.log' }));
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
    rerender(<TaskFiles token="test-jwt" taskId="task" awsRunId="new-run" />);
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
        fireEvent.click(await screen.findByRole('button', { name: 'Download old.log' }));
        await screen.findByText('Preparing download…');
        const signal = mocks.get.mock.calls.find(([url]) => url.includes('/s3download'))?.[1].signal as AbortSignal;
        rerender(<TaskFiles token="test-jwt" taskId="task" awsRunId="run" runInvalidated />);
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

it.each(['task.log', 'notes.txt', 'slurm.err', 'slurm.out'])(
    'previews %s without requesting a download',
    async (filename) => {
        mocks.get.mockImplementation((url: string) =>
            Promise.resolve(
                url.includes('/s3preview') ? preview(filename, 'Saved application output') : page([file(filename)])
            )
        );
        setup();
        fireEvent.click(await screen.findByText(filename));
        expect(await screen.findByTestId('text-editor')).toHaveTextContent('Saved application output');
        expect(screen.queryByRole('dialog')).toBeNull();
        expect(mocks.get).toHaveBeenCalledWith(
            expect.stringContaining('/s3preview'),
            expect.objectContaining({ params: { runId: 'run', p: filename, offset: 0 } })
        );
        expect(mocks.get.mock.calls.some(([url]) => url.includes('/s3download'))).toBe(false);
        expect(mocks.plainGet).not.toHaveBeenCalled();
    }
);

it('uses the existing expandable JSON tree and raw view inside the file row', async () => {
    const json = JSON.stringify({ processing: { parameters: { threads: 8 } }, completed: true });
    mocks.get.mockImplementation((url: string) =>
        Promise.resolve(url.includes('/s3preview') ? preview('config.json', json) : page([file('config.json')]))
    );
    setup();
    fireEvent.click(await screen.findByText('config.json'));
    const parameters = await screen.findByText('parameters:');
    const summary = parameters.closest('summary');
    expect(summary).not.toBeNull();
    expect(summary?.parentElement).not.toHaveAttribute('open');
    fireEvent.click(summary!);
    expect(summary?.parentElement).toHaveAttribute('open');
    expect(screen.getByText('threads:')).toBeVisible();
    expect(screen.getByText('8')).toBeVisible();
    const viewer = screen.getByRole('region', { name: 'File preview: config.json' });
    fireEvent.click(within(viewer).getByRole('button', { name: 'View raw' }));
    expect(screen.getByRole('button', { name: 'View tree' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Find')).toBeInTheDocument();
    expect(screen.getByText('"threads"')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(mocks.get.mock.calls.some(([url]) => url.includes('/s3download'))).toBe(false);
});

it('keeps only one inline preview open while preserving the expanded folder', async () => {
    mocks.get.mockImplementation((url: string, options: { params: { p: string } }) => {
        const path = options.params.p;
        if (url.includes('/s3preview')) return Promise.resolve(preview(path, `Content for ${path}`));
        return Promise.resolve(path ? page([file('nested.log')]) : page([file('output', true), file('notes.txt')]));
    });
    setup();
    fireEvent.click(await screen.findByText('output'));
    fireEvent.click(await screen.findByText('nested.log'));
    expect(await screen.findByTestId('text-editor')).toHaveTextContent('Content for output/nested.log');
    fireEvent.click(screen.getByText('notes.txt'));
    await waitFor(() => expect(screen.getByTestId('text-editor')).toHaveTextContent('Content for notes.txt'));
    expect(screen.getAllByTestId('text-editor')).toHaveLength(1);
    expect(screen.queryByText('Content for output/nested.log')).toBeNull();
    expect(screen.getByText('nested.log')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close preview' }));
    expect(screen.queryByTestId('text-editor')).toBeNull();
    expect(screen.getByText('nested.log')).toBeInTheDocument();
});

it('downloads another file without opening or changing the active preview', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    mocks.get.mockImplementation((url: string) => {
        if (url.includes('/s3download'))
            return Promise.resolve({ data: { url: 'https://example.invalid/output.log' } });
        if (url.includes('/s3preview')) return Promise.resolve(preview('notes.txt', 'Selected notes'));
        return Promise.resolve(page([file('notes.txt'), file('output.log')]));
    });
    try {
        setup();
        fireEvent.click(await screen.findByRole('button', { name: 'Download output.log' }));
        await waitFor(() => expect(click).toHaveBeenCalledOnce());
        expect(screen.queryByRole('region', { name: /File preview:/ })).toBeNull();
        expect(mocks.get.mock.calls.some(([url]) => url.includes('/s3preview'))).toBe(false);

        fireEvent.click(screen.getByText('notes.txt'));
        expect(await screen.findByTestId('text-editor')).toHaveTextContent('Selected notes');
        fireEvent.click(screen.getByRole('button', { name: 'Download output.log' }));
        await waitFor(() => expect(click).toHaveBeenCalledTimes(2));
        expect(screen.getByRole('region', { name: 'File preview: notes.txt' })).toBeInTheDocument();
        expect(screen.queryByRole('region', { name: 'File preview: output.log' })).toBeNull();
    } finally {
        click.mockRestore();
    }
});

it('shows a partial JSON excerpt as raw text even when that excerpt parses on its own', async () => {
    mocks.get.mockImplementation((url: string) =>
        Promise.resolve(
            url.includes('/s3preview')
                ? preview('large.json', '{"fragment":true}', { size: 500000, truncated: true, nextOffset: 65536 })
                : page([file('large.json')])
        )
    );
    setup();
    fireEvent.click(await screen.findByText('large.json'));
    expect(await screen.findByTestId('text-editor')).toHaveTextContent('{"fragment":true}');
    expect(screen.getByText(/Partial JSON is shown as text/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'View raw' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Next excerpt' })).toBeEnabled();
});

it('loads bounded log excerpts forward and backward without downloading the whole file', async () => {
    mocks.get.mockImplementation((url: string, options: { params: { offset?: number } }) => {
        if (!url.includes('/s3preview')) return Promise.resolve(page([file('long.log')]));
        const offset = options.params.offset ?? 0;
        return Promise.resolve(
            preview('long.log', offset === 0 ? 'First excerpt' : 'Second excerpt', {
                size: 200000,
                truncated: true,
                offset,
                nextOffset: offset === 0 ? 65536 : undefined,
            })
        );
    });
    setup();
    fireEvent.click(await screen.findByText('long.log'));
    expect(await screen.findByTestId('text-editor')).toHaveTextContent('First excerpt');
    fireEvent.click(screen.getByRole('button', { name: 'Next excerpt' }));
    await waitFor(() => expect(screen.getByTestId('text-editor')).toHaveTextContent('Second excerpt'));
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringContaining('/s3preview'),
        expect.objectContaining({ params: { runId: 'run', p: 'long.log', offset: 65536 } })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Previous excerpt' }));
    await waitFor(() => expect(screen.getByTestId('text-editor')).toHaveTextContent('First excerpt'));
    expect(mocks.get.mock.calls.some(([url]) => url.includes('/s3download'))).toBe(false);
});

it('offers download when a text-named file contains binary data', async () => {
    mocks.get.mockImplementation((url: string) =>
        Promise.resolve(
            url.includes('/s3preview') ? preview('binary.log', '', { binary: true }) : page([file('binary.log')])
        )
    );
    setup();
    fireEvent.click(await screen.findByText('binary.log'));
    expect(await screen.findByText(/cannot be displayed as text/i)).toBeInTheDocument();
    expect(screen.queryByTestId('text-editor')).toBeNull();
    expect(screen.getByRole('button', { name: 'Download binary.log' })).toBeInTheDocument();
    expect(mocks.get.mock.calls.some(([url]) => url.includes('/s3download'))).toBe(false);
});

it('offers an explicit download for unsupported file types without requesting a text preview', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    mocks.get.mockImplementation((url: string) =>
        Promise.resolve(
            url.includes('/s3download') ? { data: { url: 'https://example.invalid/T1.mgz' } } : page([file('T1.mgz')])
        )
    );
    try {
        setup();
        fireEvent.click(await screen.findByText('T1.mgz'));
        expect(await screen.findByRole('region', { name: 'File preview: T1.mgz' })).toHaveTextContent(
            /cannot be displayed as text/i
        );
        expect(click).not.toHaveBeenCalled();
        expect(mocks.get.mock.calls.some(([url]) => url.includes('/s3download'))).toBe(false);
        fireEvent.click(screen.getByRole('button', { name: 'Download T1.mgz' }));
        await waitFor(() => expect(click).toHaveBeenCalledOnce());
        expect(mocks.get.mock.calls.some(([url]) => url.includes('/s3preview'))).toBe(false);
        expect(screen.queryByTestId('text-editor')).toBeNull();
    } finally {
        click.mockRestore();
    }
});

it('hides every row and the selected preview when its content reports a changed run', async () => {
    mocks.get.mockImplementation((url: string) =>
        url.includes('/s3preview')
            ? Promise.reject({ response: { status: 409, data: { message: 'Run changed' } } })
            : Promise.resolve(page([file('old.log'), file('other.txt')]))
    );
    const onRunInvalidated = vi.fn();
    setup({ taskId: 'task', awsRunId: 'run', onRunInvalidated });
    fireEvent.click(await screen.findByText('old.log'));
    expect(
        await screen.findByText('These task files changed. Refresh the task to view its current run.')
    ).toBeInTheDocument();
    expect(screen.queryByText('old.log')).toBeNull();
    expect(screen.queryByText('other.txt')).toBeNull();
    expect(screen.queryByTestId('text-editor')).toBeNull();
    expect(onRunInvalidated).toHaveBeenCalled();
});

it('clears a pending preview after rerunning and discards the previous run’s response', async () => {
    let resolvePreview!: (value: ReturnType<typeof preview>) => void;
    mocks.get.mockImplementation((url: string, options: { params: { runId: string } }) => {
        if (url.includes('/s3preview')) return new Promise((resolve) => (resolvePreview = resolve));
        return Promise.resolve(page([file(options.params.runId === 'new-run' ? 'new.log' : 'old.log')]));
    });
    const { rerender } = setup();
    fireEvent.click(await screen.findByText('old.log'));
    await waitFor(() => expect(mocks.get.mock.calls.some(([url]) => url.includes('/s3preview'))).toBe(true));
    const signal: AbortSignal = mocks.get.mock.calls.find(([url]) => url.includes('/s3preview'))?.[1].signal;
    rerender(<TaskFiles token="test-jwt" taskId="task" awsRunId="new-run" />);
    expect(await screen.findByText('new.log')).toBeInTheDocument();
    expect(signal.aborted).toBe(true);
    await act(async () => resolvePreview(preview('old.log', 'Old run content')));
    expect(screen.queryByText('Old run content')).toBeNull();
    expect(screen.queryByTestId('text-editor')).toBeNull();
});

it('normalizes SSH JSON bytes into the same inline JSON viewer', async () => {
    const json = '{"resource":{"threads":16},"subject":"example"}';
    mocks.get.mockImplementation((url: string) =>
        Promise.resolve(
            url.includes('task/download/')
                ? { data: new TextEncoder().encode(json).buffer, headers: { 'content-type': 'application/json' } }
                : { data: { files: [file('config.json')] } }
        )
    );
    setup({ taskId: 'ssh' });
    fireEvent.click(await screen.findByText('config.json'));
    expect(await screen.findByText('threads:')).toBeInTheDocument();
    expect(screen.getByText('16')).toBeInTheDocument();
    expect(mocks.get).toHaveBeenCalledWith(
        expect.stringContaining('task/download/ssh/config.json'),
        expect.objectContaining({ responseType: 'arraybuffer', signal: expect.any(AbortSignal) })
    );
    expect(mocks.get.mock.calls.some(([url]) => /s3ls|s3preview|s3download/.test(url))).toBe(false);
});

it.each([{ code: 'TASK_FILE_CHANGED' }, { message: 'The file changed; refresh the task diagnostics' }])(
    'keeps the tree usable after a cloudwatch.log content conflict: %j',
    async (data) => {
        let rejected = false;
        mocks.get.mockImplementation((url: string, options: { params: { p: string } }) => {
            if (!url.includes('/s3preview')) return Promise.resolve(page([file('cloudwatch.log'), file('other.txt')]));
            if (options.params.p === 'cloudwatch.log' && !rejected) {
                rejected = true;
                return Promise.reject({ response: { status: 409, data } });
            }
            return Promise.resolve(preview(options.params.p, 'Verified log content'));
        });
        const onRunInvalidated = vi.fn();
        setup({ taskId: 'task', awsRunId: 'run', onRunInvalidated });
        fireEvent.click(await screen.findByText('cloudwatch.log'));
        fireEvent.click(await screen.findByRole('button', { name: 'Retry preview' }));
        expect(await screen.findByTestId('text-editor')).toHaveTextContent('Verified log content');
        expect(screen.getByText('other.txt')).toBeInTheDocument();
        fireEvent.click(screen.getByText('other.txt'));
        expect(await screen.findByRole('region', { name: 'File preview: other.txt' })).toBeInTheDocument();
        expect(onRunInvalidated).not.toHaveBeenCalled();
        expect(screen.queryByText(/newer run|Refresh the task to view its current run/)).toBeNull();
    }
);

it('keeps file download conflicts local and permits a new download attempt', async () => {
    let rejected = false;
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    mocks.get.mockImplementation((url: string) => {
        if (!url.includes('/s3download')) return Promise.resolve(page([file('cloudwatch.log'), file('other.txt')]));
        if (!rejected) {
            rejected = true;
            return Promise.reject({ response: { status: 409, data: { code: 'TASK_FILE_UNVERIFIED' } } });
        }
        return Promise.resolve({ data: { url: 'https://example.invalid/current.log' } });
    });
    try {
        const onRunInvalidated = vi.fn();
        setup({ taskId: 'task', awsRunId: 'run', onRunInvalidated });
        fireEvent.click(await screen.findByRole('button', { name: 'Download cloudwatch.log' }));
        expect(await screen.findByText(/This file cannot be verified/)).toBeInTheDocument();
        expect(screen.getByText('other.txt')).toBeInTheDocument();
        expect(click).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: 'Download cloudwatch.log' }));
        await waitFor(() => expect(click).toHaveBeenCalledOnce());
        expect(onRunInvalidated).not.toHaveBeenCalled();
    } finally {
        click.mockRestore();
    }
});

it('retries a manifest listing conflict without hiding the rest of the tree', async () => {
    let rejected = false;
    mocks.get.mockImplementation((_: string, options: { params: { p: string } }) => {
        if (!options.params.p) return Promise.resolve(page([file('output', true), file('other.txt')]));
        if (!rejected) {
            rejected = true;
            return Promise.reject({ response: { status: 409, data: { code: 'TASK_FILE_CHANGED' } } });
        }
        return Promise.resolve(page([file('nested.log')]));
    });
    const onRunInvalidated = vi.fn();
    setup({ taskId: 'task', awsRunId: 'run', onRunInvalidated });
    fireEvent.click(await screen.findByText('output'));
    expect(await screen.findByText(/The saved file changed and could not be verified/)).toBeInTheDocument();
    expect(screen.getByText('other.txt')).toBeInTheDocument();
    const folder = screen.getByText('output').closest('tr')!;
    fireEvent.click(within(folder).getByRole('button', { name: 'refresh' }));
    expect(await screen.findByText('nested.log')).toBeInTheDocument();
    expect(onRunInvalidated).not.toHaveBeenCalled();
});
