import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Batch, engineApi } from '@/domains/validation/validationEngine';
import BenchmarkHistory from './BenchmarkHistory';

vi.mock('@/app/AuthContext', () => ({ useAuth: () => ({ auth: { payload: { sub: 1 } } }) }));
vi.mock('@mui/x-charts/LineChart', () => ({ LineChart: () => <div>Chart</div> }));
vi.mock('@/domains/validation/validationEngine', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/domains/validation/validationEngine')>()),
    engineApi: { history: vi.fn() },
}));

type HistoryPage = Awaited<ReturnType<typeof engineApi.history>>;
const history = vi.mocked(engineApi.history);
const scored = {
    id: 'a',
    team: 'A',
    status: 'complete',
    completedAt: '2026-01-01T00:00:00Z',
    summary: { raw: { dice: { mean: 0.5, std: 0, n: 1 } } },
} as unknown as Batch;
const page = (overrides: object = {}) =>
    ({
        rows: [scored],
        scope: { id: 's' },
        comparisonKey: 'k',
        asOf: 'now',
        hasMore: false,
        ...overrides,
    }) as unknown as HistoryPage;
const renderHistory = () =>
    render(
        <QueryClientProvider client={new QueryClient()}>
            <BenchmarkHistory comparisonKey="k" group="raw" metric="dice" search="" onOpen={() => undefined} />
        </QueryClientProvider>
    );
const stateTexts = [
    /^Comparable history is unavailable/,
    /^Loading comparable completed results/,
    /^No eligible historical scores/,
    /^Chart$/,
];
const shownStates = () => stateTexts.filter((text) => screen.queryByText(text));

beforeEach(() => vi.resetAllMocks());

describe('BenchmarkHistory states', () => {
    it('shows progress while the history loads', () => {
        history.mockReturnValue(new Promise(() => undefined));
        renderHistory();
        expect(shownStates()).toEqual([stateTexts[1]]);
        expect(screen.getByRole('progressbar')).toBeTruthy();
        expect(screen.queryByRole('button', { name: 'Continue loading history' })).toBeNull();
    });

    it('offers a retry after a failed request', async () => {
        history.mockRejectedValueOnce(new Error('Offline')).mockResolvedValue(page());
        renderHistory();
        await screen.findByText(stateTexts[0]);
        expect(shownStates()).toEqual([stateTexts[0]]);
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        await screen.findByText('Chart');
    });

    it('rejects a history from another benchmark', async () => {
        history.mockResolvedValue(page({ comparisonKey: 'other' }));
        renderHistory();
        await screen.findByText(stateTexts[0]);
        expect(shownStates()).toEqual([stateTexts[0]]);
    });

    it('pauses after 25 pages and continues on request', async () => {
        history.mockResolvedValue(page({ hasMore: true, nextCursor: 'next' }));
        renderHistory();
        const continueButton = await screen.findByRole('button', { name: 'Continue loading history' });
        expect(shownStates()).toEqual([stateTexts[1]]);
        await waitFor(() => expect(screen.queryByRole('progressbar')).toBeNull());
        expect(history).toHaveBeenCalledTimes(25);
        fireEvent.click(continueButton);
        await waitFor(() => expect(history).toHaveBeenCalledTimes(50));
    });

    it('says when a complete history has no scores', async () => {
        history.mockResolvedValue(page({ rows: [] }));
        renderHistory();
        await screen.findByText(stateTexts[2]);
        expect(shownStates()).toEqual([stateTexts[2]]);
    });

    it('charts a complete history', async () => {
        history.mockResolvedValue(page());
        renderHistory();
        await screen.findByText('Chart');
        expect(shownStates()).toEqual([stateTexts[3]]);
    });
});
