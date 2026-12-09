import type { IProjectTable, ITableRow } from '@/hooks/tableQueries';
import { describe, expect, it } from 'vitest';
import { groupSubjects } from '../ProjectDashboard.helpers';
import { derivePhenotypePanel, phenotypeColumns, phenotypeRowsBySubject } from './usePhenotypeCard';

const participants = ['01', '02', '03', '04'].map((subject, i) => ({ subject, group: i % 2 ? 'patient' : 'control' }));
const table: IProjectTable = {
    _id: 't',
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
const noSplit = {
    session: 'first',
    visibleSubjects: (all: string[]) => all,
    groupsFor: (subjects: string[]) => groupSubjects(subjects, participants, null),
};
const splitByGroup = {
    ...noSplit,
    groupsFor: (subjects: string[]) => groupSubjects(subjects, participants, 'group', { categorical: true }),
};

describe('phenotype card derivation', () => {
    it('offers the table columns without the subject id', () => {
        expect(phenotypeColumns(table, rows)).toEqual(['bdi_total', 'severity', 'visits']);
        expect(phenotypeColumns(undefined, rows)).toEqual(['bdi_total', 'severity', 'visits']);
    });

    it('keys rows by subject (without "sub-") and picks the first session', () => {
        const withSessions: ITableRow[] = [
            { subject_key: '01', session: '2', values: { x: 2 } },
            { subject_key: '01', session: '1', values: { x: 1 } },
        ];
        expect(phenotypeRowsBySubject(withSessions, 'first')).toEqual([{ subject: '01', x: 1 }]);
        expect(phenotypeRowsBySubject(withSessions, '2')).toEqual([{ subject: '01', x: 2 }]);
        const prefixed: ITableRow[] = [
            { subject_key: '01', session: 'ses-2', values: { x: 2 } },
            { subject_key: '01', session: 'ses-1', values: { x: 1 } },
        ];
        expect(phenotypeRowsBySubject(prefixed, '2')).toEqual([{ subject: '01', x: 2 }]);
        expect(phenotypeRowsBySubject(withSessions, 'ses-2')).toEqual([{ subject: '01', x: 2 }]);
        expect(phenotypeRowsBySubject(withSessions, '9')).toEqual([{ subject: '01', x: 1 }]);
        expect(phenotypeRowsBySubject(rows, 'first').map((row) => row.subject)).toEqual(['01', '02', '03', '04']);
    });

    it('numeric column, no split: one series of the values, missing counted', () => {
        const panel = derivePhenotypePanel(table, rows, 'bdi_total', noSplit);
        expect(panel.kind).toBe('numeric');
        expect(panel.series.map((s) => [s.label, s.values])).toEqual([['all', [10.5, 20.5, 30.5]]]);
        expect([panel.n, panel.missing]).toEqual([3, 1]);
    });

    it('numeric column split by group: one series per group, visible subjects only', () => {
        const panel = derivePhenotypePanel(table, rows, 'bdi_total', {
            ...splitByGroup,
            visibleSubjects: (all) => all.filter((s) => s !== '04'),
        });
        expect(panel.series.map((s) => [s.label, s.values])).toEqual([
            ['control', [10.5]],
            ['patient', [20.5]],
        ]);
    });

    it('Levels and few integers are categorical; counts per level for each split group', () => {
        const severity = derivePhenotypePanel(table, rows, 'severity', splitByGroup);
        expect(severity.kind).toBe('categorical');
        expect(severity.levels).toEqual(['Mild', 'Severe']);
        expect(severity.series.map((s) => [s.label, s.counts])).toEqual([
            ['control', [2, 0]],
            ['patient', [0, 1]],
        ]);
        expect([severity.n, severity.missing]).toEqual([3, 1]);
        const visits = derivePhenotypePanel(table, rows, 'visits', noSplit);
        expect(visits.kind).toBe('categorical');
        expect(visits.series[0].counts).toEqual([2, 2]);
    });

    it('orders categorical levels as the Levels metadata lists them', () => {
        const ordered = { ...table, columns: { severity: { Levels: { severe: 'Severe', mild: 'Mild' } } } };
        expect(derivePhenotypePanel(ordered, rows, 'severity', noSplit).levels).toEqual(['Severe', 'Mild']);
    });
});

describe('phenotype card with several sessions', () => {
    const twoSessions: ITableRow[] = ['01', '02', '03'].flatMap((subject) => [
        {
            subject_key: subject,
            session: '1',
            values: { bdi_total: subject === '03' ? 'n/a' : 10.5, severity: 'mild' },
        },
        {
            subject_key: subject,
            session: '2',
            values: { bdi_total: subject === '03' ? 'n/a' : 20.5, severity: 'mild' },
        },
    ]);

    it('Session "All" gives one row per subject', () => {
        expect(phenotypeRowsBySubject(twoSessions, 'all').map((row) => row.subject)).toEqual(['01', '02', '03']);
    });

    it('does not double the counts and counts subjects without a value once', () => {
        const numeric = derivePhenotypePanel(table, twoSessions, 'bdi_total', { ...noSplit, session: 'all' });
        expect(numeric.series.map((s) => s.values)).toEqual([[10.5, 10.5]]);
        expect([numeric.n, numeric.missing]).toEqual([2, 1]);
        const categorical = derivePhenotypePanel(table, twoSessions, 'severity', { ...noSplit, session: 'all' });
        expect(categorical.series.map((s) => s.counts)).toEqual([[3]]);
        expect([categorical.n, categorical.missing]).toEqual([3, 0]);
    });
});
