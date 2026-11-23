import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { enqueueSnackbar } from 'notistack';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import DownloadDatasetsModal from './DownloadDatasetsModal';
import useDownloadToken from './useDownloadToken';

vi.mock('./useDownloadToken');
vi.mock('notistack', () => ({ enqueueSnackbar: vi.fn(), useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));

const assign = vi.fn();
beforeEach(() => {
    vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://brainlife.io/api/warehouse/');
    vi.stubGlobal('location', { ...window.location, assign });
    vi.mocked(useDownloadToken).mockReturnValue({ token: 'tok', isError: false });
});
afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
});

it('offers the download button, CLI line and curl command for one dataset', () => {
    render(<DownloadDatasetsModal datasetIds={['abc']} onClose={vi.fn()} />);
    expect(screen.getByText('bl data download --id abc')).toBeInTheDocument();
    expect(
        screen.getByText(/-X POST "https:\/\/brainlife.io\/api\/warehouse\/dataset\/downscript"/)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Download' }));
    expect(assign).toHaveBeenCalledWith('https://brainlife.io/api/warehouse/dataset/download/abc?at=tok');
});

it('shows only the curl command and the token warning for several datasets', () => {
    render(<DownloadDatasetsModal datasetIds={['a', 'b']} onClose={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Download' })).not.toBeInTheDocument();
    expect(screen.queryByText(/bl data download/)).not.toBeInTheDocument();
    expect(screen.getByText(/"limit":2/)).toBeInTheDocument();
    expect(screen.getByText(/temporary token/)).toBeInTheDocument();
});

it('keeps the download and copy controls off until the token arrives', () => {
    vi.mocked(useDownloadToken).mockReturnValue({ token: undefined, isError: false });
    render(<DownloadDatasetsModal datasetIds={['abc']} onClose={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Download' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Copy curl command' })).toBeDisabled();
});

it('shows an error snackbar and closes when the token request fails', () => {
    vi.mocked(useDownloadToken).mockReturnValue({ token: undefined, isError: true });
    const onClose = vi.fn();
    render(<DownloadDatasetsModal datasetIds={['abc']} onClose={onClose} />);
    expect(enqueueSnackbar).toHaveBeenCalledWith(expect.any(String), { variant: 'error' });
    expect(onClose).toHaveBeenCalled();
});
