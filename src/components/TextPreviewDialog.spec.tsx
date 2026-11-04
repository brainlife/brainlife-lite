import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import TextPreviewDialog from './TextPreviewDialog';

vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));
vi.mock('@monaco-editor/react', () => ({ default: () => <div>Text editor</div> }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('uses the same expandable JSON and raw view inside a dataset viewer', async () => {
    const json = JSON.stringify({ voxel: { dice: 0.92 }, topology: { valid: true }, components: null });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        arrayBuffer: async () => new TextEncoder().encode(json).buffer,
    }));
    render(<TextPreviewDialog embedded open onClose={() => {}} fileName="metrics.json" sourceUrl="https://storage.example/metrics.json" />);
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
    render(<TextPreviewDialog embedded open onClose={() => {}} fileName="metrics.json" sourceUrl="https://storage.example/missing.json" />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load preview (404)');
});
