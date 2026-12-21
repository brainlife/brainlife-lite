import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import CardRunsChart from './CardRunsChart';

const useDashboardRuns = vi.hoisted(() => vi.fn());
vi.mock('./useDashboardRuns', () => ({ default: useDashboardRuns }));
vi.mock('@mui/x-charts/BarChart', () => ({ BarChart: () => <div>bar chart</div> }));

const errorText = 'Could not load runs. Please try again later.';

it.each([
    ['nothing while loading, even after an error', { isLoading: true, isError: true }, []],
    ['the error', { isLoading: false, isError: true }, [errorText]],
    ['the chart', { isLoading: false, isError: false }, ['bar chart']],
])('shows %s', (_, state, shown) => {
    useDashboardRuns.mockReturnValue({ months: [], isCapped: false, ...state });
    render(<CardRunsChart userId="viewer" />);
    expect([errorText, 'bar chart'].filter((text) => screen.queryByText(text))).toEqual(shown);
});
