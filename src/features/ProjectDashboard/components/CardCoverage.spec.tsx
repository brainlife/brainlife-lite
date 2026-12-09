import { act, render, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import CardCoverage from './CardCoverage';
import type { DashboardControls } from '../hooks/useDashboardControls';

type BarTrace = { name: string; y: string[]; x: number[] };
type PlotProps = { data: BarTrace[]; onClick?: (e: unknown) => void };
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

const allVisible = { visibleSubjects: (subjects: string[]) => subjects } as DashboardControls;

describe('CardCoverage', () => {
    it('counts only the subjects the subject filter keeps', async () => {
        plots.length = 0;
        const onlySecondSubject = { visibleSubjects: () => ['02'] } as unknown as DashboardControls;
        render(
            <MemoryRouter>
                <CardCoverage projectId="p" summary={summary} controls={onlySecondSubject} />
            </MemoryRouter>
        );
        await waitFor(() => expect(plots.length).toBeGreaterThan(0));
        const [available, notArchived] = plots[0].data;
        const count = (trace: BarTrace, id: string) => trace.x[trace.y.indexOf(id)];
        expect(count(available, 'dt1')).toBe(1);
        expect(count(available, 'dt2')).toBe(0);
        expect(count(notArchived, 'dt2')).toBe(1);
    });

    it('stacks available and not-archived subjects per datatype and navigates on click', async () => {
        plots.length = 0;
        const { getByTestId } = render(
            <MemoryRouter initialEntries={['/projects/p']}>
                <Routes>
                    <Route
                        path="/projects/p"
                        element={<CardCoverage projectId="p" summary={summary} controls={allVisible} />}
                    />
                    <Route path="*" element={<Where />} />
                </Routes>
            </MemoryRouter>
        );
        await waitFor(() => expect(plots.length).toBeGreaterThan(0));
        const [available, notArchived] = plots[0].data;
        expect([available.name, notArchived.name]).toEqual(['Available', 'Exists, not archived']);
        const total = (id: string) => available.x[available.y.indexOf(id)] + notArchived.x[notArchived.y.indexOf(id)];
        expect(total('dt1')).toBe(1);
        expect(total('dt2')).toBe(2);
        act(() => plots[0].onClick?.({ points: [{ y: 'dt2' }] }));
        expect(getByTestId('where').textContent).toBe('/projects/p/data?datatable_datatype=dt2');
    });
});
