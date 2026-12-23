import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Batch } from '@/domains/validation/validationEngine';
import ConsistencyExplorer from './ConsistencyExplorer';

type ScatterProps = {
    series: { id: string; data: { id: string }[]; valueFormatter: (value: { id: string } | null) => string }[];
    onItemClick: (event: unknown, item: { seriesId: string; dataIndex: number }) => void;
};
vi.mock('@mui/x-charts/ScatterChart', () => ({
    ScatterChart: ({ series, onItemClick }: ScatterProps) => (
        <div>
            Scatter
            {series.map(({ id, data, valueFormatter }) => (
                <button key={id} onClick={() => onItemClick(null, { seriesId: id, dataIndex: 0 })}>
                    {`${id}: ${valueFormatter(data[0])}`}
                </button>
            ))}
        </div>
    ),
}));
vi.mock('@/ui/ScoreHistogram', () => ({
    default: ({ onMarkerClick }: { onMarkerClick: (id: string) => void }) => (
        <button onClick={() => onMarkerClick('0')}>Histogram</button>
    ),
}));

const team = (index: number, std: number | null = 0.1) =>
    ({
        id: String(index),
        team: `Team ${index}`,
        summary: { raw: { dice: { mean: 0.5, std, n: 3 } } },
    }) as unknown as Batch;
const teams = (count: number, std?: number | null) => Array.from({ length: count }, (_, index) => team(index, std));
const onSelect = vi.fn();
const onOpen = vi.fn();
const renderExplorer = (props: Partial<Parameters<typeof ConsistencyExplorer>[0]>) =>
    render(
        <ConsistencyExplorer
            rows={[]}
            group="raw"
            metric="dice"
            selectedIds={[]}
            onSelect={onSelect}
            onOpen={onOpen}
            loading={false}
            unavailable={false}
            {...props}
        />
    );
const shownStates = (container: HTMLElement) =>
    [
        container.querySelector('.MuiSkeleton-root') && 'loading',
        screen.queryByText('Results are unavailable.') && 'unavailable',
        screen.queryByText(/^Consistency needs an average/) && 'empty',
        screen.queryByText('Histogram') && 'histogram',
        screen.queryByText('Scatter') && 'scatter',
    ].filter(Boolean);

describe('ConsistencyExplorer chart area', () => {
    it.each([
        ['loading', { loading: true, unavailable: true, rows: teams(2) }],
        ['unavailable', { unavailable: true, rows: teams(2) }],
        ['empty', { rows: teams(2, null) }],
        ['scatter', { rows: teams(2) }],
    ])('shows only the %s state', (state, props) => {
        const { container } = renderExplorer(props);
        expect(shownStates(container)).toEqual([state]);
    });

    it('shows the field distribution for teams without variation data and opens a marked team', () => {
        const rows = teams(20, null);
        const { container } = renderExplorer({ rows });
        expect(shownStates(container)).toEqual(['empty']);
        fireEvent.click(screen.getByRole('button', { name: 'Field distribution' }));
        expect(shownStates(container)).toEqual(['histogram']);
        fireEvent.click(screen.getByText('Histogram'));
        expect(onOpen).toHaveBeenCalledWith(rows[0]);
    });

    it('describes and selects teams from the field and pinned series', () => {
        const rows = teams(2);
        renderExplorer({ rows, selectedIds: ['1'] });
        fireEvent.click(screen.getByRole('button', { name: 'field: Team 0: mean 0.5000, SD 0.1000, n=3' }));
        expect(onSelect).toHaveBeenLastCalledWith(rows[0]);
        fireEvent.click(screen.getByRole('button', { name: '1: Team 1: mean 0.5000, SD 0.1000, n=3' }));
        expect(onSelect).toHaveBeenLastCalledWith(rows[1]);
    });

    it('leaves out the field series when every team is pinned', () => {
        renderExplorer({ rows: teams(1), selectedIds: ['0'] });
        expect(screen.queryByRole('button', { name: /^field/ })).toBeNull();
    });
});
