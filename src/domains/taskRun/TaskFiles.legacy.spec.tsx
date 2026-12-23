import { ReactNode } from 'react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import TaskFiles from './TaskFiles';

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

const file = (filename: string, directory = false) => ({ filename, directory, attrs: { size: 20 } });
const page = (files: ReturnType<typeof file>[], nextToken?: string) => ({
    data: { files, nextToken, provenance: 'legacy', uploadStatus: 'unknown' },
});
const preview = (path: string, text: string) => ({
    data: {
        path,
        text,
        size: text.length,
        offset: 0,
        binary: false,
        truncated: false,
        runId: 'old-run',
        provenance: 'legacy',
        uploadStatus: 'unknown',
    },
});
const clients: QueryClient[] = [];
function setup(onRunInvalidated = vi.fn()) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
    clients.push(client);
    const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return {
        onRunInvalidated,
        ...render(
            <TaskFiles token="test-jwt" taskId="old-task" awsRunId="old-run" onRunInvalidated={onRunInvalidated} />,
            { wrapper }
        ),
    };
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

it.each([
    ['config.json', '{"threads":8}'],
    ['cloudwatch.log', 'A previous run recorded: Segmentation fault'],
])('previews and downloads legacy %s while retaining the selected run ID', async (filename, content) => {
    const downloaded: string[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
        downloaded.push(this.href);
    });
    mocks.get.mockImplementation((url: string) => {
        if (url.endsWith('/s3download'))
            return Promise.resolve({ data: { url: `https://example.invalid/${filename}` } });
        if (url.endsWith('/s3preview')) return Promise.resolve(preview(filename, content));
        return Promise.resolve(page([file(filename)]));
    });
    try {
        const { onRunInvalidated } = setup();
        fireEvent.click(await screen.findByText(filename));
        expect(screen.getByText('Saved task files may include files from earlier runs.')).toBeInTheDocument();
        if (filename.endsWith('.json')) {
            expect(await screen.findByText('threads:')).toBeVisible();
            expect(screen.getByText('8')).toBeVisible();
            const viewer = screen.getByRole('region', { name: `File preview: ${filename}` });
            fireEvent.click(within(viewer).getByRole('button', { name: 'View raw' }));
            expect(screen.getByText('"threads"')).toBeInTheDocument();
        } else {
            expect(await screen.findByTestId('text-editor')).toHaveTextContent(content);
        }
        expect(downloaded).toEqual([]);
        expect(mocks.get.mock.calls.some(([url]) => url.endsWith('/s3download'))).toBe(false);
        fireEvent.click(screen.getByRole('button', { name: `Download ${filename}` }));
        await waitFor(() => expect(downloaded).toEqual([`https://example.invalid/${filename}`]));
        expect(mocks.get.mock.calls.every(([, options]) => options.params.runId === 'old-run')).toBe(true);
        expect(mocks.get).toHaveBeenCalledWith(
            '/api/task/old-task/s3preview',
            expect.objectContaining({ params: { runId: 'old-run', p: filename, offset: 0 } })
        );
        expect(mocks.get).toHaveBeenCalledWith(
            '/api/task/old-task/s3download',
            expect.objectContaining({ params: { runId: 'old-run', p: filename } })
        );
        expect(mocks.get.mock.calls.every(([url]) => /s3ls|s3preview|s3download/.test(url))).toBe(true);
        expect(screen.queryByRole('alert')).toBeNull();
        expect(screen.queryByRole('button', { name: 'Jump to error' })).toBeNull();
        expect(onRunInvalidated).not.toHaveBeenCalled();
        expect(mocks.plainGet).not.toHaveBeenCalled();
    } finally {
        click.mockRestore();
    }
});

it('browses and paginates nested legacy folders and opens their saved log files', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    mocks.get.mockImplementation((url: string, options: { params: { p: string; nextToken?: string } }) => {
        const { p, nextToken } = options.params;
        if (url.endsWith('/s3download'))
            return Promise.resolve({ data: { url: 'https://example.invalid/recon-all.log' } });
        if (url.endsWith('/s3preview')) return Promise.resolve(preview(p, 'Saved reconstruction output'));
        if (p === 'output/scripts') return Promise.resolve(page([file('recon-all.log')]));
        if (p === 'output')
            return Promise.resolve(
                nextToken ? page([file('stats.log')]) : page([file('scripts', true)], 'nested-next')
            );
        return Promise.resolve(nextToken ? page([file('last.log')]) : page([file('output', true)], 'root-next'));
    });
    try {
        setup();
        fireEvent.click(await screen.findByText('output'));
        fireEvent.click(await screen.findByText('scripts'));
        fireEvent.click(await screen.findByText('recon-all.log'));
        expect(await screen.findByTestId('text-editor')).toHaveTextContent('Saved reconstruction output');
        fireEvent.click(screen.getByRole('button', { name: 'Download recon-all.log' }));
        await waitFor(() => expect(click).toHaveBeenCalledOnce());
        fireEvent.click(screen.getByRole('button', { name: 'Load more in output' }));
        expect(await screen.findByText('stats.log')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Load more files' }));
        expect(await screen.findByText('last.log')).toBeInTheDocument();
        expect(mocks.get.mock.calls.every(([, options]) => options.params.runId === 'old-run')).toBe(true);
        expect(mocks.get).toHaveBeenCalledWith(
            '/api/task/old-task/s3ls',
            expect.objectContaining({ params: { runId: 'old-run', p: 'output', nextToken: 'nested-next' } })
        );
        expect(mocks.get).toHaveBeenCalledWith(
            '/api/task/old-task/s3ls',
            expect.objectContaining({ params: { runId: 'old-run', p: '', nextToken: 'root-next' } })
        );
        for (const operation of ['s3preview', 's3download']) {
            expect(mocks.get).toHaveBeenCalledWith(
                `/api/task/old-task/${operation}`,
                expect.objectContaining({ params: expect.objectContaining({ p: 'output/scripts/recon-all.log' }) })
            );
        }
    } finally {
        click.mockRestore();
    }
});

it('shows an empty legacy prefix without a failure warning', async () => {
    mocks.get.mockResolvedValue(page([]));
    setup();
    expect(await screen.findByText('No files')).toBeInTheDocument();
    expect(screen.getByText('Saved task files may include files from earlier runs.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByText(/cannot be verified/)).toBeNull();
});

it.each(['complete', 'pending', 'partial', 'failed'])(
    'does not treat legacy provenance as permission to browse upload status %s',
    async (uploadStatus) => {
        mocks.get.mockResolvedValue({ data: { ...page([file('unverified.log')]).data, uploadStatus } });
        setup();
        await waitFor(() => expect(screen.getByRole('button', { name: 'refresh' })).toBeInTheDocument());
        expect(screen.queryByText('unverified.log')).toBeNull();
        expect(screen.queryByText('No files')).toBeNull();
        expect(screen.queryByText('Saved task files may include files from earlier runs.')).toBeNull();
    }
);

it('hides mixed legacy and current pages, then refreshes without invalidating the task run', async () => {
    const currentPage = { data: { files: [file('current.log')], provenance: 'current', uploadStatus: 'complete' } };
    mocks.get.mockResolvedValueOnce(page([file('old.log')], 'next')).mockResolvedValue(currentPage);
    const { onRunInvalidated } = setup();
    await screen.findByText('old.log');
    fireEvent.click(screen.getByRole('button', { name: 'Load more files' }));
    expect(
        await screen.findByText('The saved file list changed while loading. Refresh to load it again.')
    ).toBeInTheDocument();
    expect(screen.queryByText('old.log')).toBeNull();
    expect(screen.queryByText('current.log')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('current.log')).toBeInTheDocument();
    expect(screen.queryByText('old.log')).toBeNull();
    expect(onRunInvalidated).not.toHaveBeenCalled();
});

it('still invalidates a legacy file list when the selected task run actually changes', async () => {
    mocks.get.mockImplementation((url: string) =>
        url.endsWith('/s3preview')
            ? Promise.reject({ response: { status: 409, data: { code: 'TASK_RUN_CHANGED' } } })
            : Promise.resolve(page([file('cloudwatch.log')]))
    );
    const { onRunInvalidated } = setup();
    fireEvent.click(await screen.findByText('cloudwatch.log'));
    expect(
        await screen.findByText('These task files changed. Refresh the task to view its current run.')
    ).toBeInTheDocument();
    expect(screen.queryByText('cloudwatch.log')).toBeNull();
    expect(onRunInvalidated).toHaveBeenCalledOnce();
});
