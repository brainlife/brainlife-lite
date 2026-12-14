import { describe, expect, it } from 'vitest';
import type { IParticipantRow } from '@/domains/project/useGetParticipantsByProjectId';
import { GROUP_COLORS, MISSING_COLOR } from './ProjectDashboard.consts';
import {
    bands,
    derivePanel,
    groupSubjects,
    isCategoricalColumn,
    pickSession,
    rowSubjects,
    splitLike,
    subjectKey,
} from './ProjectDashboard.helpers';

const rows: IParticipantRow[] = [
    { participant_id: 'sub-01', group: 'patient', age: 30, score: 1 },
    { participant_id: 'sub-02', group: 'control', age: 40, score: 2 },
    { participant_id: 'sub-03', group: 'patient', age: 'n/a', score: 1 },
    { subject: '04', group: 'n/a', age: 50, score: 2 },
];
const all = [{ label: 'all', color: GROUP_COLORS[0], subjects: ['01', '02', '03', '04'] }];

describe('subjectKey and rowSubjects', () => {
    it('drops "sub-" and reads participant_id or the older subject field', () => {
        expect(subjectKey(' sub-01 ')).toBe('01');
        expect(subjectKey('SUB-a')).toBe('a');
        expect(rowSubjects(rows)).toEqual(['01', '02', '03', '04']);
    });
});

describe('bands', () => {
    it('is the median with ±1 and ±2 sample SD', () => {
        expect(bands([3, 1, 2])).toEqual({ median: 2, lo1: 1, hi1: 3, lo2: 0, hi2: 4 });
    });
    it('has no SD for fewer than two values', () => {
        expect(bands([])).toEqual({ median: null, lo1: null, hi1: null, lo2: null, hi2: null });
        expect(bands([5]).median).toBe(5);
        expect(bands([5]).lo1).toBeNull();
    });
});

describe('isCategoricalColumn', () => {
    it('follows Levels, mostly-text values and a few distinct integers', () => {
        expect(isCategoricalColumn(rows, 'age', true)).toBe(true);
        expect(isCategoricalColumn(rows, 'group', false)).toBe(true);
        expect(isCategoricalColumn(rows, 'score', false)).toBe(true);
        expect(isCategoricalColumn(rows, 'age', false)).toBe(false);
    });
    it('treats many distinct integers or decimals as numeric', () => {
        const ages = Array.from({ length: 20 }, (_, i) => ({ participant_id: `sub-${i}`, age: 20 + i }));
        expect(isCategoricalColumn(ages, 'age', false)).toBe(false);
        expect(isCategoricalColumn([{ x: 1.5 }, { x: 2.5 }], 'x', false)).toBe(false);
    });
});

describe('groupSubjects', () => {
    it('orders groups by size, colours them, and puts subjects without a value in a grey missing group', () => {
        expect(groupSubjects(['01', '02', '03', '04'], rows, 'group')).toEqual([
            { label: 'patient', color: GROUP_COLORS[0], subjects: ['01', '03'] },
            { label: 'control', color: GROUP_COLORS[1], subjects: ['02'] },
            { label: 'missing', color: MISSING_COLOR, subjects: ['04'] },
        ]);
    });
    it('merges groups past the eighth into "other"', () => {
        const many = Array.from({ length: 10 }, (_, i) => ({ participant_id: `sub-${i}`, site: `s${i}` }));
        const groups = groupSubjects(rowSubjects(many), many, 'site');
        expect(groups).toHaveLength(8);
        expect(groups[7]).toMatchObject({ label: 'other', subjects: ['7', '8', '9'] });
    });
});

describe('splitLike', () => {
    it('keeps each group and its colour for another set of subjects; unknown subjects are missing', () => {
        const groups = groupSubjects(['01', '02', '03'], rows, 'group');
        expect(splitLike(['sub-02', '03', '99'], groups)).toEqual([
            { label: 'patient', color: GROUP_COLORS[0], subjects: ['03'] },
            { label: 'control', color: GROUP_COLORS[1], subjects: ['sub-02'] },
            { label: 'missing', color: MISSING_COLOR, subjects: ['99'] },
        ]);
    });
});

describe('pickSession', () => {
    const sessionRows = [
        { subject: '01', session: '10' },
        { subject: '01', session: '2' },
        { subject: '02', session: null },
    ];
    it('keeps each subject first session (natural order), or only the chosen one', () => {
        expect(pickSession(sessionRows, 'first')).toEqual([sessionRows[1], sessionRows[2]]);
        expect(pickSession(sessionRows, '10')).toEqual([sessionRows[0]]);
    });
});

describe('derivePanel', () => {
    it('numeric, ungrouped: one series of the values with the missing counted', () => {
        const panel = derivePanel(['01', '02', '03', '04'], rows, 'age', { categorical: false }, all);
        expect(panel).toMatchObject({ kind: 'numeric', grouped: false, n: 3, missing: 1 });
        expect(panel.kind === 'numeric' && panel.series[0].values).toEqual([30, 40, 50]);
    });

    it('numeric, grouped: one series per group with bands, points while the group is small', () => {
        const groups = groupSubjects(['01', '02', '03', '04'], rows, 'group');
        const panel = derivePanel(['01', '02', '03', '04'], rows, 'age', { categorical: false }, groups);
        if (panel.kind !== 'numeric') throw new Error('expected numeric');
        expect(panel.grouped).toBe(true);
        expect(panel.series.map((s) => [s.label, s.values, s.showPoints])).toEqual([
            ['patient', [30], true],
            ['control', [40], true],
            ['missing', [50], true],
        ]);
        expect(panel.series[0].bands.median).toBe(30);
    });

    it('stops drawing points above 30 subjects in a group', () => {
        const big = Array.from({ length: 31 }, (_, i) => ({ participant_id: `sub-${i}`, age: i }));
        const subjects = rowSubjects(big);
        const panel = derivePanel(subjects, big, 'age', { categorical: false }, [
            { label: 'g', color: 'red', subjects },
        ]);
        expect(panel.kind === 'numeric' && panel.series[0].showPoints).toBe(false);
    });

    it('categorical: counts per level and group', () => {
        const groups = groupSubjects(['01', '02', '03', '04'], rows, 'group');
        const panel = derivePanel(['01', '02', '03', '04'], rows, 'score', { categorical: true }, groups);
        expect(panel).toMatchObject({ kind: 'categorical', grouped: true, levels: ['1', '2'], n: 4, missing: 0 });
        if (panel.kind !== 'categorical') throw new Error('expected categorical');
        expect(panel.series.map((s) => [s.label, s.counts])).toEqual([
            ['patient', [2, 0]],
            ['control', [0, 1]],
            ['missing', [0, 1]],
        ]);
    });

    it('categorical: levels follow the Levels order and names, missing values counted', () => {
        const levelNames = { patient: 'Patient', control: 'Control' };
        const panel = derivePanel(['01', '02', '03', '04'], rows, 'group', { categorical: true, levelNames }, all);
        expect(panel).toMatchObject({ grouped: false, levels: ['Patient', 'Control'], n: 3, missing: 1 });
        expect(panel.kind === 'categorical' && panel.series[0].counts).toEqual([2, 1]);
    });

    it('categorical: levels past the eighth are counted as "other"', () => {
        const many = Array.from({ length: 10 }, (_, i) => ({ participant_id: `sub-${i}`, site: `s${i}` }));
        const subjects = rowSubjects(many);
        const panel = derivePanel(subjects, many, 'site', { categorical: true }, [
            { label: 'all', color: 'red', subjects },
        ]);
        if (panel.kind !== 'categorical') throw new Error('expected categorical');
        expect(panel.levels).toHaveLength(8);
        expect(panel.levels[7]).toBe('other');
        expect(panel.series[0].counts[7]).toBe(3);
    });
});
