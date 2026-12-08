import { act, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import CardCoverage from './CardCoverage';

type Trace = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- the test reads Plotly trace fields that differ per chart type
type PlotProps = { data: Trace[]; onClick?: (e: unknown) => void };
const plots: PlotProps[] = [];
vi.mock('@/components/PlotlyChart', () => ({
    default: (props: PlotProps) => {
        plots.push(props);
        return null;
    },
}));

const summary = {
    datatypes: [
        { datatype_id: 'dt1', name: 'tracts', card: null, subjects: 1 },
        { datatype_id: 'dt2', name: 'conmat', card: null, subjects: 2 },
    ],
    coverage: {
        subjects: ['01', '02'],
        datatype_ids: ['dt1', 'dt2'],
        cells: [
            [0, 1],
            [1, 2],
        ],
    },
} as unknown as IDashboardSummary;

function Where() {
    const l = useLocation();
    return <div data-testid="where">{l.pathname + l.search}</div>;
}

describe('CardCoverage', () => {
    it('builds a three-state heatmap with 2-D hover data and navigates on click', async () => {
        plots.length = 0;
        const { getByTestId } = render(
            <MemoryRouter initialEntries={['/projects/p']}>
                <Routes>
                    <Route path="/projects/p" element={<CardCoverage projectId="p" summary={summary} />} />
                    <Route path="*" element={<Where />} />
                </Routes>
            </MemoryRouter>
        );
        // the chart is lazy-loaded
        await waitFor(() => expect(plots.length).toBeGreaterThan(0));
        const heat = plots[0].data[0];
        expect(heat.zmin).toBe(0);
        expect(heat.zmax).toBe(2);
        expect(heat.colorscale.map((s: [number, string]) => s[0])).toEqual([0, 1 / 3, 1 / 3, 2 / 3, 2 / 3, 1]);
        expect(heat.customdata).toHaveLength(heat.z.length);
        expect(heat.customdata[0]).toHaveLength(heat.z[0].length);
        expect(heat.customdata.flat()).toContain('conmat: exists, not archived');
        act(() => plots[0].onClick?.({ points: [{ x: 'dt2' }] }));
        expect(getByTestId('where').textContent).toBe('/projects/p/data?datatable_datatype=dt2');
    });
});
