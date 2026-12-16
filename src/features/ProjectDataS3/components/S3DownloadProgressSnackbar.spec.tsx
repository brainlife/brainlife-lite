import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import S3DownloadProgressSnackbar from './S3DownloadProgressSnackbar';

it('shows bytes received so far and an indeterminate bar while the total is unknown', () => {
    render(
        <S3DownloadProgressSnackbar open downloadProgress={{ type: 'multiple', progress: 2048 }} onClose={vi.fn()} />
    );
    expect(screen.getByText('2.05 kB received')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow');
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
});

it('shows progress against the total with the percentage', () => {
    render(
        <S3DownloadProgressSnackbar
            open
            downloadProgress={{ type: 'single', progress: 500, total: 1000, percentageComplete: 50 }}
            onClose={vi.fn()}
        />
    );
    expect(screen.getByText('500 B / 1 kB')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
});

it('renders nothing while closed', () => {
    render(<S3DownloadProgressSnackbar open={false} downloadProgress={undefined} onClose={vi.fn()} />);
    expect(screen.queryByText('Downloading')).not.toBeInTheDocument();
});

it('stays open when the page is clicked but closes on Escape', async () => {
    const onClose = vi.fn();
    render(<S3DownloadProgressSnackbar open downloadProgress={undefined} onClose={onClose} />);
    await new Promise((resolve) => setTimeout(resolve, 0));
    fireEvent.click(document.body);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
});
