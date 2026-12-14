import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axiosInstance from '@/app/axios.config';
import type { IProjectTable, ITableRow } from '@/domains/table/tableQueries';
import { GROUP_COLORS } from '../components/ProjectDashboard.consts';
import { type ColoredGroup, groupSubjects, splitLike } from '../components/ProjectDashboard.helpers';
import {
    derivePhenotypePanel,
    phenotypeColumns,
    phenotypeRowsBySubject,
    phenotypeSessions,
    usePhenotypeCard,
} from './usePhenotypeCard';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn() } }));
const mockGet = vi.mocked(axiosInstance.get);

const participants = ['01', '02', '03', '04'].map((id, i) => ({
    participant_id: `sub-${id}`,
    group: i % 2 ? 'patient' : 'control',
}));
const participantGroups = groupSubjects(['01', '02', '03', '04'], participants, 'group');
const noSplit = (subjects: string[]): ColoredGroup[] => [{ label: 'all', color: GROUP_COLORS[0], subjects }];
const splitByGroup = (subjects: string[]) => splitLike(subjects, participantGroups);

const table: IProjectTable = {
    _id: 't1',
    name: 'phenotype/bdi',
    kind: 'phenotype',
    column_order: ['participant_id', 'bdi_total', 'severity', 'visits'],
    columns: { severity: { Levels: { mild: 'Mild', severe: 'Severe' } } },
};
const rows: ITableRow[] = [
    { subject_key: '01', values: { participant_id: 'sub-01', bdi_total: 10.5, severity: 'mild', visits: 1 } },
    { subject_key: 'sub-02', values: { participant_id: 'sub-02', bdi_total: 20.5, severity: 'severe', visits: 2 } },
    { subject_key: '03', values: { participant_id: 'sub-03', bdi_total: 'n/a', severity: 'mild', visits: 1 } },
    { subject_key: '04', values: { participant_id: 'sub-04', bdi_total: 30.5, severity: null, visits: 2 } },
];

describe('phenotype derivation', () => {
    it('offers the table columns without the subject and session ids', () => {
        expect(phenotypeColumns(table, rows)).toEqual(['bdi_total', 'severity', 'visits']);
        expect(phenotypeColumns(undefined, [{ values: { participant_id: 'sub-01', session_id: '1', x: 1 } }])).toEqual([
            'x',
        ]);
    });

    it('lists the sessions without "ses-", in natural order', () => {
        const withSessions: ITableRow[] = [
            { subject_key: '01', session: 'ses-10', values: {} },
            { subject_key: '01', session: 'ses-2', values: {} },
            { subject_key: '02', session: null, values: {} },
        ];
        expect(phenotypeSessions(withSessions)).toEqual(['2', '10']);
        expect(phenotypeSessions(rows)).toEqual([]);
    });

    it('keys rows by subject (without "sub-") and picks the first or the chosen session', () => {
        const withSessions: ITableRow[] = [
            { subject_key: '01', session: 'ses-2', values: { x: 2 } },
            { subject_key: '01', session: 'ses-1', values: { x: 1 } },
            { subject_key: null, values: { x: 9 } },
        ];
        expect(phenotypeRowsBySubject(withSessions, 'first')).toEqual([{ participant_id: '01', x: 1 }]);
        expect(phenotypeRowsBySubject(withSessions, '2')).toEqual([{ participant_id: '01', x: 2 }]);
        expect(phenotypeRowsBySubject(rows, 'first').map((row) => row.participant_id)).toEqual([
            '01',
            '02',
            '03',
            '04',
        ]);
    });

    it('numeric column without a group-by: one series, missing counted', () => {
        const panel = derivePhenotypePanel(table, rows, 'bdi_total', 'first', noSplit);
        expect(panel).toMatchObject({ kind: 'numeric', grouped: false, n: 3, missing: 1 });
        expect(panel.kind === 'numeric' && panel.series[0].values).toEqual([10.5, 20.5, 30.5]);
    });

    it('numeric column grouped like the participants', () => {
        const panel = derivePhenotypePanel(table, rows, 'bdi_total', 'first', splitByGroup);
        expect(panel.kind === 'numeric' && panel.series.map((s) => [s.label, s.values])).toEqual([
            ['control', [10.5]],
            ['patient', [20.5, 30.5]],
        ]);
    });

    it('Levels and a few integers are categorical; counts per level and group in Levels order', () => {
        const severity = derivePhenotypePanel(table, rows, 'severity', 'first', splitByGroup);
        expect(severity).toMatchObject({ kind: 'categorical', levels: ['Mild', 'Severe'], n: 3, missing: 1 });
        expect(severity.kind === 'categorical' && severity.series.map((s) => [s.label, s.counts])).toEqual([
            ['control', [2, 0]],
            ['patient', [0, 1]],
        ]);
        expect(derivePhenotypePanel(table, rows, 'visits', 'first', noSplit).kind).toBe('categorical');
    });

    it('counts each subject once when the table has several sessions', () => {
        const twoSessions: ITableRow[] = ['01', '02'].flatMap((subject) => [
            { subject_key: subject, session: '1', values: { bdi_total: 10.5 } },
            { subject_key: subject, session: '2', values: { bdi_total: 20.5 } },
        ]);
        const panel = derivePhenotypePanel(table, twoSessions, 'bdi_total', 'first', noSplit);
        expect(panel.kind === 'numeric' && panel.series[0].values).toEqual([10.5, 10.5]);
    });
});

function wrapper() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
}

describe('usePhenotypeCard', () => {
    const sessionRows: ITableRow[] = [
        { subject_key: '01', session: 'ses-1', values: { moca: 25 } },
        { subject_key: '01', session: 'ses-2', values: { moca: 27 } },
    ];
    afterEach(() => vi.unstubAllEnvs());
    beforeEach(() => {
        vi.stubEnv('VITE_WAREHOUSE_API_URL', 'https://wh.test/');
        mockGet.mockReset();
        mockGet.mockImplementation(async (url: string) => {
            if (url.endsWith('/table/p'))
                return {
                    data: [
                        { _id: 'participants', name: 'participants', kind: 'participants' },
                        table,
                        { ...table, _id: 't2', name: 'phenotype/moca', column_order: ['moca'] },
                    ],
                };
            if (url.endsWith('/table/p/t2'))
                return { data: { table: { ...table, _id: 't2', column_order: ['moca'] }, rows: sessionRows } };
            return { data: { table, rows } };
        });
    });

    it('requests nothing when the user may not read tables', () => {
        const { result } = renderHook(() => usePhenotypeCard('p', false, noSplit), { wrapper: wrapper() });
        expect(result.current.tables).toEqual([]);
        expect(mockGet).not.toHaveBeenCalled();
    });

    it('offers the phenotype tables only and plots the first column of the first table', async () => {
        const { result } = renderHook(() => usePhenotypeCard('p', true, noSplit), { wrapper: wrapper() });
        await waitFor(() => expect(result.current.panel).not.toBeNull());
        expect(String(mockGet.mock.calls[0][0])).toBe('https://wh.test/table/p');
        expect(mockGet.mock.calls[1][1]).toMatchObject({ params: { limit: 10000 } });
        expect(result.current.tables.map((t) => t.name)).toEqual(['phenotype/bdi', 'phenotype/moca']);
        expect(result.current.column).toBe('bdi_total');
        expect(result.current.sessions).toEqual([]);
        act(() => result.current.setColumn('severity'));
        expect(result.current.panel?.kind).toBe('categorical');
    });

    it('offers the sessions of a table that has them and plots the chosen one', async () => {
        const { result } = renderHook(() => usePhenotypeCard('p', true, noSplit), { wrapper: wrapper() });
        await waitFor(() => expect(result.current.tables).toHaveLength(2));
        act(() => result.current.setTableId('t2'));
        await waitFor(() => expect(result.current.sessions).toEqual(['1', '2']));
        expect(result.current.session).toBe('first');
        expect(result.current.panel?.kind === 'numeric' && result.current.panel.series[0].values).toEqual([25]);
        act(() => result.current.setSession('2'));
        expect(result.current.panel?.kind === 'numeric' && result.current.panel.series[0].values).toEqual([27]);
    });
});
