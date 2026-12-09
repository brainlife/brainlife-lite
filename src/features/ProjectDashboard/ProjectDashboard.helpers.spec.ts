import { describe, expect, it } from 'vitest';
import { MISSING_GROUP, OTHER_GROUP } from './ProjectDashboard.consts';
import {
    cohensD,
    outlierCounts,
    processingStatusText,
    spearman,
    applyFilters,
    sortCoverage,
    bands,
    bandsAlong,
    groupSubjects,
    pickSession,
    pickRuns,
    countMany,
    parseTagFilter,
    formatTagFilter,
    NO_TAG_FILTER,
    shouldSummarise,
    subjectKey,
    subjectSessionKey,
} from './ProjectDashboard.helpers';

describe('subjectKey', () => {
    it('strips the sub- prefix', () => {
        expect(subjectKey('sub-01')).toBe('01');
        expect(subjectKey('01')).toBe('01');
        expect(subjectKey(' SUB-A ')).toBe('A');
    });
});

describe('subjectSessionKey', () => {
    it('joins subject and session', () => {
        expect(subjectSessionKey('01', 'ses-1')).toBe('01|ses-1');
        expect(subjectSessionKey('01', null)).toBe('01|');
    });
});

describe('bands', () => {
    it('computes median and sample SD ignoring nulls', () => {
        const b = bands([1, 2, 3, 4, null]);
        const sd = Math.sqrt(5 / 3);
        expect(b.n).toBe(4);
        expect(b.median).toBe(2.5);
        expect(b.lo1).toBeCloseTo(2.5 - sd);
        expect(b.hi1).toBeCloseTo(2.5 + sd);
        expect(b.lo2).toBeCloseTo(2.5 - 2 * sd);
        expect(b.hi2).toBeCloseTo(2.5 + 2 * sd);
    });
    it('handles one value', () => {
        expect(bands([5])).toEqual({ median: 5, lo1: null, hi1: null, lo2: null, hi2: null, n: 1 });
    });
    it('handles no values', () => {
        expect(bands([null, null])).toEqual({ median: null, lo1: null, hi1: null, lo2: null, hi2: null, n: 0 });
    });
});

describe('bandsAlong', () => {
    it('computes bands per node across subjects', () => {
        const out = bandsAlong([
            [1, 10],
            [3, null],
        ]);
        expect(out).toHaveLength(2);
        expect(out[0].median).toBe(2);
        expect(out[1].n).toBe(1);
        expect(out[1].median).toBe(10);
    });
});

describe('shouldSummarise', () => {
    it('is true above 30', () => {
        expect(shouldSummarise(30)).toBe(false);
        expect(shouldSummarise(31)).toBe(true);
    });
});

describe('groupSubjects', () => {
    const subs = ['01', '02', '03'];
    it('returns one group without a column', () => {
        expect(groupSubjects(subs, null, 'sex')).toEqual({ kind: 'none', groups: [{ label: 'all', subjects: subs }] });
        expect(groupSubjects(subs, [], null).kind).toBe('none');
    });
    it('groups categorical values by size then label, missing last', () => {
        const rows = [
            { subject: 'sub-01', sex: 'F' },
            { subject: 'sub-02', sex: 'M' },
            { subject: 'sub-03', sex: 'n/a' },
            { subject: 'sub-04', sex: 'F' },
        ];
        const r = groupSubjects(['01', '02', '03', '04', '05'], rows, 'sex');
        expect(r.kind).toBe('categorical');
        expect(r.groups).toEqual([
            { label: 'F', subjects: ['01', '04'] },
            { label: 'M', subjects: ['02'] },
            { label: MISSING_GROUP, kind: 'missing', subjects: ['03', '05'] },
        ]);
    });
    it('uses participant_id when subject is absent', () => {
        const r = groupSubjects(['01'], [{ participant_id: 'sub-01', g: 'a' }], 'g');
        expect(r.groups).toEqual([{ label: 'a', subjects: ['01'] }]);
    });
    it('forces categorical grouping with the categorical option', () => {
        const rows = [
            { subject: 'sub-01', run: 1 },
            { subject: 'sub-02', run: 2 },
            { subject: 'sub-03', run: 1 },
        ];
        expect(groupSubjects(['01', '02', '03'], rows, 'run').kind).toBe('numeric');
        const r = groupSubjects(['01', '02', '03'], rows, 'run', { categorical: true });
        expect(r.kind).toBe('categorical');
        expect(r.groups).toEqual([
            { label: '1', subjects: ['01', '03'] },
            { label: '2', subjects: ['02'] },
        ]);
    });
    it('keeps every subject once when many share a label', () => {
        const rows = Array.from({ length: 50 }, (_, i) => ({ subject: `s${i}`, g: i % 2 ? 'a' : 'b' }));
        const r = groupSubjects(
            rows.map((x) => x.subject),
            rows,
            'g'
        );
        expect(r.groups.map((g) => g.subjects.length)).toEqual([25, 25]);
    });
    it('collapses to top 7 plus other above MAX_GROUPS', () => {
        const rows = Array.from({ length: 10 }, (_, i) => ({ subject: `s${i}`, g: `v${i}` }));
        const r = groupSubjects(
            rows.map((x) => x.subject),
            rows,
            'g'
        );
        expect(r.groups).toHaveLength(8);
        expect(r.groups[7].label).toBe(OTHER_GROUP);
        expect(r.groups[7].subjects).toHaveLength(3);
    });
    it('marks only synthetic groups by kind when real values are named other and missing', () => {
        const values = ['other', 'missing', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
        const rows = [...values, 'a', 'a', 'b', 'other', 'missing'].map((g, i) => ({ subject: `s${i}`, g }));
        const subjects = [...rows.map((x) => x.subject), 'none'];
        const r = groupSubjects(subjects, rows, 'g');
        expect(r.groups.filter((g) => g.kind === 'missing')).toEqual([
            { label: MISSING_GROUP, kind: 'missing', subjects: ['none'] },
        ]);
        expect(r.groups.filter((g) => g.kind === 'other')).toHaveLength(1);
        const real = r.groups.filter((g) => g.kind === undefined).map((g) => g.label);
        expect(real).toContain('other');
        expect(real).toContain('missing');
    });
    it('keeps exactly 8 distinct values', () => {
        const rows = Array.from({ length: 8 }, (_, i) => ({ subject: `s${i}`, g: `v${i}` }));
        const r = groupSubjects(
            rows.map((x) => x.subject),
            rows,
            'g'
        );
        expect(r.groups.map((g) => g.label)).not.toContain(OTHER_GROUP);
    });
    it('detects numeric columns and puts n/a in missing', () => {
        const rows = [
            { subject: '01', age: 20 },
            { subject: '02', age: '31.5' },
            { subject: '03', age: 'n/a' },
            { subject: '04', age: 44 },
            { subject: '05', age: 50 },
            { subject: '06', age: 61 },
        ];
        const r = groupSubjects(['01', '02', '03', '04', '05', '06', '07'], rows, 'age');
        expect(r.kind).toBe('numeric');
        expect(r.groups).toEqual([
            { label: 'all', subjects: ['01', '02', '04', '05', '06'] },
            { label: MISSING_GROUP, kind: 'missing', subjects: ['03', '07'] },
        ]);
        expect(r.numeric?.get('02')).toBe(31.5);
        expect(r.numeric?.has('03')).toBe(false);
    });
    it('treats a mostly non-numeric column as categorical', () => {
        const rows = [
            { subject: '01', x: 'a' },
            { subject: '02', x: 'b' },
            { subject: '03', x: 1 },
        ];
        expect(groupSubjects(['01', '02', '03'], rows, 'x').kind).toBe('categorical');
    });
});

describe('applyFilters', () => {
    const rows = [
        { subject: '01', age: 20, sex: 'F' },
        { subject: '02', age: 30, sex: 'M' },
        { subject: '03', age: 'n/a', sex: 'F' },
    ];
    const subs = ['01', '02', '03', '04'];
    it('compares numerically', () => {
        expect(applyFilters(subs, rows, [{ column: 'age', op: 'gt', value: 25 }])).toEqual(['02']);
        expect(applyFilters(subs, rows, [{ column: 'age', op: 'lte', value: '30' }])).toEqual(['01', '02']);
    });
    it('compares eq/ne as strings and drops missing', () => {
        expect(applyFilters(subs, rows, [{ column: 'sex', op: 'eq', value: 'F' }])).toEqual(['01', '03']);
        expect(applyFilters(subs, rows, [{ column: 'age', op: 'ne', value: 20 }])).toEqual(['02']);
    });
    it('notMissing keeps non-missing only and filters are ANDed', () => {
        expect(applyFilters(subs, rows, [{ column: 'age', op: 'notMissing' }])).toEqual(['01', '02']);
        expect(
            applyFilters(subs, rows, [
                { column: 'age', op: 'notMissing' },
                { column: 'sex', op: 'eq', value: 'M' },
            ])
        ).toEqual(['02']);
    });
    it('returns all with no filters or no participants', () => {
        expect(applyFilters(subs, rows, [])).toEqual(subs);
        expect(applyFilters(subs, null, [{ column: 'age', op: 'gt', value: 1 }])).toEqual(subs);
    });
});

describe('pickSession', () => {
    const rows = [
        { subject: '01', session: 'ses-2' },
        { subject: '01', session: 'ses-1' },
        { subject: '02', session: null },
        { subject: '02', session: 'ses-1' },
    ];
    it('first keeps the smallest session per subject, null first', () => {
        expect(pickSession(rows, 'first')).toEqual([
            { subject: '01', session: 'ses-1' },
            { subject: '02', session: null },
        ]);
    });
    it('all keeps everything', () => {
        expect(pickSession(rows, 'all')).toEqual(rows);
    });
    it('a label keeps that session', () => {
        expect(pickSession(rows, 'ses-2')).toEqual([{ subject: '01', session: 'ses-2' }]);
    });
});

describe('sortCoverage', () => {
    it('sorts rows and columns by available count, descending', () => {
        const sorted = sortCoverage({
            subjects: ['a', 'b', 'c'],
            datatype_ids: ['x', 'y'],
            cells: [
                [0, 1],
                [1, 1],
                [0, 2],
            ],
        });
        expect(sorted.subjects).toEqual(['b', 'a', 'c']);
        expect(sorted.datatype_ids).toEqual(['y', 'x']);
        expect(sorted.cells).toEqual([
            [1, 1],
            [1, 0],
            [2, 0],
        ]);
    });
});

describe('cohensD', () => {
    it('is the mean difference over the pooled SD, with a normal-approximation 95% CI', () => {
        const effect = cohensD([1, 2, 3, 4, 5], [3, 4, 5, 6, 7])!;
        expect(effect.value).toBeCloseTo(1.2649, 4);
        expect(effect.lo).toBeCloseTo(-0.093, 3);
        expect(effect.hi).toBeCloseTo(2.6228, 3);
        expect(cohensD([3, 4, 5, 6, 7], [1, 2, 3, 4, 5])!.value).toBeCloseTo(-1.2649, 4);
    });

    it('ignores missing values; null with fewer than 2 values or no spread', () => {
        expect(cohensD([1, null, 2, 3, 4, 5], [3, 4, 5, 6, 7, NaN])!.value).toBeCloseTo(1.2649, 4);
        expect(cohensD([1], [2, 3])).toBeNull();
        expect(cohensD([1, 1], [1, 1])).toBeNull();
    });
});

describe('spearman', () => {
    it('is 1 / -1 for monotone data and averages tied ranks', () => {
        expect(spearman([1, 2, 3, 4], [10, 20, 30, 1000])).toBeCloseTo(1, 10);
        expect(spearman([1, 2, 3, 4], [4, 3, 2, 1])).toBeCloseTo(-1, 10);
        expect(spearman([1, 2, 3, 4, 5], [5, 6, 7, 8, 7])).toBeCloseTo(0.8208, 4);
    });

    it('uses complete pairs only; null under 3 pairs or without spread', () => {
        expect(spearman([1, 2, null, 3], [1, 2, 9, 3])).toBeCloseTo(1, 10);
        expect(spearman([1, 2], [1, 2])).toBeNull();
        expect(spearman([1, 1, 1], [1, 2, 3])).toBeNull();
    });
});

describe('outlierCounts', () => {
    it('counts values more than 3 SD from the mean, per column', () => {
        const flat = Array.from({ length: 19 }, () => 0);
        expect(
            outlierCounts([
                [...flat, 10],
                [1, 2, 3, 4],
                [null, 5, 5, 5],
            ])
        ).toEqual([1, 0, 0]);
        expect(outlierCounts([[...flat, 10]], 5)).toEqual([0]);
    });
});

describe('pickRuns (user tags)', () => {
    const run = (subject: string, dataset_id: string, date: string, tags: string[], session: string | null = null) => ({
        subject,
        session,
        dataset_id,
        date,
        tags,
    });
    const rows = [
        run('s1', 'a', '2022-01-01', ['final']),
        run('s1', 'b', '2022-02-01', ['test']),
        run('s2', 'c', '2022-01-01', ['final', 'qc']),
        run('s2', 'd', '2022-03-01', ['final']),
        run('s3', 'e', '2022-01-01', []),
    ];
    const ids = (r: { rows: { dataset_id: string }[] }) => r.rows.map((x) => x.dataset_id);

    it('no filter: the newest run per subject-session, whatever its tags', () => {
        const r = pickRuns(rows, NO_TAG_FILTER);
        expect(ids(r)).toEqual(['b', 'd', 'e']);
        expect([...r.many].sort()).toEqual(['s1|', 's2|']);
    });

    it('required tags must all be there; excluded ones must not', () => {
        expect(ids(pickRuns(rows, { require: ['final'], exclude: [] }))).toEqual(['a', 'd']);
        expect(ids(pickRuns(rows, { require: ['final', 'qc'], exclude: [] }))).toEqual(['c']);
        expect(ids(pickRuns(rows, { require: [], exclude: ['test'] }))).toEqual(['a', 'd', 'e']);
        expect(pickRuns(rows, { require: ['final'], exclude: ['qc'] }).many.size).toBe(0);
    });

    it('files built before user tags (no tags or date) keep their rows', () => {
        const old = [
            { subject: 's1', session: null },
            { subject: 's2', session: 'x' },
        ];
        expect(pickRuns(old, NO_TAG_FILTER).rows).toEqual(old);
        expect(pickRuns(old, { require: ['final'], exclude: [] }).rows).toEqual([]);
    });

    it('countMany counts only the rows still shown', () => {
        const r = pickRuns(rows, NO_TAG_FILTER);
        expect(countMany(r.rows, r.many)).toBe(2);
        expect(
            countMany(
                r.rows.filter((x) => x.subject !== 's1'),
                r.many
            )
        ).toBe(1);
    });

    it('the URL form round-trips; "~" is an explicit empty selection', () => {
        expect(parseTagFilter(null)).toBeNull();
        expect(parseTagFilter('~')).toEqual(NO_TAG_FILTER);
        expect(parseTagFilter('final,-test')).toEqual({ require: ['final'], exclude: ['test'] });
        expect(formatTagFilter({ require: ['final'], exclude: ['test'] })).toBe('final,-test');
        expect(formatTagFilter(NO_TAG_FILTER)).toBe('~');
    });
});

describe('processingStatusText', () => {
    it('counts running, failed and needs-action items', () => {
        expect(processingStatusText({ running: 3, failed: 2, needsAction: 1 })).toBe(
            '3 running · 2 failed · 1 needs action'
        );
        expect(processingStatusText({ running: 0, failed: 0, needsAction: 0 })).toBe(
            '0 running · 0 failed · 0 need action'
        );
    });
});
