import { ThemeProvider } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import ResourceQueueMetrics from './ResourceQueueMetrics';

const mocks = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/app/axios.config', () => ({ default: { get: mocks.get } }));

function renderMetrics() {
    return render(
        <QueryClientProvider client={new QueryClient()}>
            <ThemeProvider theme={theme}>
                <ResourceQueueMetrics resourceId="r1" />
            </ThemeProvider>
        </QueryClientProvider>
    );
}

function axiosErrorWith(status: number, message?: string) {
    const error = new AxiosError('Request failed');
    error.response = { status, data: message ? { message } : {} } as never;
    return error;
}

describe('ResourceQueueMetrics', () => {
    beforeEach(() => {
        mocks.get.mockReset();
    });

    it('shows active, 24h totals, success rate and the queue breakdown', async () => {
        mocks.get.mockResolvedValue({
            data: {
                queue: 'brainlife-queue',
                region: 'us-east-2',
                counts: {
                    SUBMITTED: 1,
                    PENDING: 0,
                    RUNNABLE: 3,
                    STARTING: 0,
                    RUNNING: 2,
                    SUCCEEDED_24H: 9,
                    FAILED_24H: 1,
                },
                validation: {
                    queue: 'brainlife-validation',
                    counts: { SUBMITTED: 0, PENDING: 0, RUNNABLE: 0, STARTING: 0, RUNNING: 1 },
                },
            },
        });
        renderMetrics();

        expect(await screen.findByText('Active')).toBeInTheDocument();
        expect(mocks.get.mock.calls[0][0]).toMatch(/resource\/r1\/batch\/metrics$/);
        expect(screen.getByText('6')).toBeInTheDocument();
        expect(screen.getByText('9')).toBeInTheDocument();
        expect(screen.getByText('90.0%')).toBeInTheDocument();
        expect(screen.getByRole('progressbar', { name: 'Runnable jobs in brainlife-queue' })).toHaveAttribute(
            'aria-valuenow',
            '100'
        );
        expect(screen.getByText('brainlife-validation')).toBeInTheDocument();
        expect(screen.getByText(/Region: us-east-2/)).toBeInTheDocument();
    });

    it('keeps the 24h totals when AWS cannot be read live', async () => {
        mocks.get.mockResolvedValue({
            data: {
                queue: 'q',
                region: 'us-east-1',
                live_error: 'AccessDenied',
                counts: { RUNNING: null, SUCCEEDED_24H: 4, FAILED_24H: 0 },
            },
        });
        renderMetrics();

        expect(await screen.findByText('Unavailable')).toBeInTheDocument();
        expect(screen.getByText(/Live queue metrics are unavailable/)).toBeInTheDocument();
        expect(screen.getByText('4')).toBeInTheDocument();
        expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });

    it('shows the API message when the metrics fail to load', async () => {
        mocks.get.mockRejectedValue(axiosErrorWith(400, 'Not an AWS Batch resource'));
        renderMetrics();

        expect(await screen.findByText('Not an AWS Batch resource')).toBeInTheDocument();
    });

    it('hides the section from a user the API does not let see the metrics', async () => {
        mocks.get.mockRejectedValue(axiosErrorWith(403, 'Forbidden'));
        const { container } = renderMetrics();

        await vi.waitFor(() => expect(mocks.get).toHaveBeenCalled());
        await vi.waitFor(() => expect(container).toBeEmptyDOMElement());
    });
});
