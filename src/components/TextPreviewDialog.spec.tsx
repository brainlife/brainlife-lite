import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import TextPreviewDialog from './TextPreviewDialog';

vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('@monaco-editor/react', () => ({
    default: ({ value, language, options }: { value: string; language: string; options: { lineNumbers: string } }) => (
        <pre aria-label="Text editor" data-language={language} data-line-numbers={options.lineNumbers}>
            {value}
        </pre>
    ),
}));
afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
});

it('uses the same expandable JSON and raw view inside a dataset viewer', async () => {
    const json = JSON.stringify({ voxel: { dice: 0.92 }, topology: { valid: true }, components: null });
    vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
            ok: true,
            headers: new Headers({ 'content-type': 'application/json' }),
            arrayBuffer: async () => new TextEncoder().encode(json).buffer,
        })
    );
    render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="metrics.json"
            sourceUrl="https://storage.example/metrics.json"
        />
    );
    expect(await screen.findByText('dice:')).toBeInTheDocument();
    expect(screen.getByText('0.92')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Close preview' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'View raw' }));
    expect(screen.getByRole('button', { name: 'View tree' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Find')).toBeInTheDocument();
});

it('shows file download failures in the embedded preview', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }));
    render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="metrics.json"
            sourceUrl="https://storage.example/missing.json"
        />
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load preview (404)');
});

it('renders supplied JSON with the same tree and raw controls without fetching the source URL', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="config.json"
            sourceUrl="https://storage.example/unused.json"
            preview={{ content: '{"inputs":{"scan":"t1.nii.gz"}}', contentType: 'application/json' }}
        />
    );
    expect(await screen.findByText('scan:')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'View raw' }));
    expect(screen.getByRole('button', { name: 'View tree' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Find')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
});

it('renders supplied log text with Find, Copy, and an explicit download action', async () => {
    const fetch = vi.fn();
    const copy = vi.fn().mockResolvedValue(undefined);
    const onDownload = vi.fn();
    vi.stubGlobal('fetch', fetch);
    vi.stubGlobal('navigator', { clipboard: { writeText: copy } });
    const content = 'worker started\nworker stopped';
    render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="worker.log"
            sourceUrl={null}
            preview={{ content }}
            onDownload={onDownload}
            lineNumbers="off"
        />
    );
    const editor = await screen.findByLabelText('Text editor');
    expect(editor.textContent).toBe(content);
    expect(editor).toHaveAttribute('data-line-numbers', 'off');
    fireEvent.change(screen.getByPlaceholderText('Find'), { target: { value: 'worker' } });
    expect(screen.getByText('1/2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await waitFor(() => expect(copy).toHaveBeenCalledWith(content));
    expect(onDownload).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Download' }));
    expect(onDownload).toHaveBeenCalledOnce();
    expect(fetch).not.toHaveBeenCalled();
});

it('updates supplied content and clears it on close without fetching', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const { rerender } = render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="first.txt"
            sourceUrl={null}
            preview={{ content: 'first file' }}
        />
    );
    expect((await screen.findByLabelText('Text editor')).textContent).toBe('first file');
    rerender(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="second.txt"
            sourceUrl={null}
            preview={{ content: 'second file' }}
        />
    );
    expect(screen.getByLabelText('Text editor').textContent).toBe('second file');
    expect(screen.getByLabelText('Text editor')).toHaveAttribute('data-line-numbers', 'on');
    rerender(
        <TextPreviewDialog
            embedded
            open={false}
            onClose={() => {}}
            fileName="second.txt"
            sourceUrl={null}
            preview={{ content: 'second file' }}
        />
    );
    expect(screen.queryByText('first file')).toBeNull();
    expect(screen.queryByText('second file')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
});

it('does not reinterpret or reformat a bounded JSON excerpt', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const excerpt = '{"partial":true}';
    render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="large.json"
            sourceUrl={null}
            preview={{ content: excerpt, contentType: 'application/json' }}
            allowJsonFormatting={false}
        />
    );
    expect((await screen.findByLabelText('Text editor')).textContent).toBe(excerpt);
    expect(screen.queryByRole('button', { name: 'View raw' })).toBeNull();
    expect(screen.queryByText('partial:')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
});

it('renders an empty supplied file without attempting a URL request', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="empty.txt"
            sourceUrl="https://unused.example"
            preview={{ content: '' }}
        />
    );
    expect((await screen.findByLabelText('Text editor')).textContent).toBe('');
    expect(screen.getByRole('button', { name: 'Copy' })).toBeDisabled();
    expect(fetch).not.toHaveBeenCalled();
});

it('ignores an old URL response after switching to supplied content', async () => {
    let finishFetch: (response: unknown) => void = () => {};
    const fetch = vi.fn(
        () =>
            new Promise((resolve) => {
                finishFetch = resolve;
            })
    );
    vi.stubGlobal('fetch', fetch);
    const { rerender } = render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="old.txt"
            sourceUrl="https://storage.example/old.txt"
        />
    );
    expect(fetch).toHaveBeenCalledOnce();
    rerender(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="new.txt"
            sourceUrl={null}
            preview={{ content: 'current run' }}
        />
    );
    await act(async () =>
        finishFetch({
            ok: true,
            headers: new Headers({ 'content-type': 'text/plain' }),
            arrayBuffer: async () => new TextEncoder().encode('old run').buffer,
        })
    );
    expect(screen.getByLabelText('Text editor').textContent).toBe('current run');
    expect(screen.queryByText('old run')).toBeNull();
    expect(fetch).toHaveBeenCalledOnce();
});

it('keeps HTML-looking strings inert in supplied JSON tree and raw views', async () => {
    vi.stubGlobal('fetch', vi.fn());
    const unsafe = '<img src=x onerror=alert(1)><script>run()</script>';
    const { container } = render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="unsafe.json"
            sourceUrl={null}
            preview={{ content: JSON.stringify({ message: unsafe }) }}
        />
    );
    expect(await screen.findByText('"' + unsafe + '"')).toBeInTheDocument();
    expect(container.querySelector('img, script')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'View raw' }));
    expect(container.querySelector('pre')?.textContent).toContain(unsafe);
    expect(container.querySelector('img, script')).toBeNull();
});

it('preserves Markdown rendering and its source toggle for supplied text', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    render(
        <TextPreviewDialog
            embedded
            open
            onClose={() => {}}
            fileName="README.md"
            sourceUrl={null}
            preview={{ content: '# Run notes\nInspect the outputs.' }}
        />
    );
    expect(await screen.findByRole('heading', { name: 'Run notes' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'View source' }));
    expect(screen.getByRole('button', { name: 'View rendered' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Find')).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
});
