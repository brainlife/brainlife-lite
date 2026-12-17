import { IDatasetWithDatatypeAndUIs } from '@/domains/dataset/datasetQueries';
import { describe, expect, it, vi } from 'vitest';
import {
    getSubjectSessionInclusionStatus,
    getSubjectSessionInputStatus,
    selectSubjectSessionCases,
    stringMatchesRegex,
    SubjectSessionCase,
} from './FilteredSubjectSessionByInputDisplayTable.helpers';

const makeDataset = (
    id: string,
    subject: string | undefined,
    session: string | undefined,
    datatype: string,
    datatypeTags: string[] = [],
    tags: string[] = []
) =>
    ({
        _id: id,
        datatype: { _id: datatype },
        datatype_tags: datatypeTags,
        tags,
        meta: { subject, session },
    }) as unknown as IDatasetWithDatatypeAndUIs;

const input = { datatypeId: 'dt-t1', datatypeTags: [] as string[] };

const run = (
    datasets: IDatasetWithDatatypeAndUIs[],
    overrides: Partial<{
        globalSubject: string;
        globalSession: string;
        inputSubject: string;
        inputSession: string;
        datatypeTagFilters: string[];
        tagFilters: string[];
    }> = {}
) =>
    getSubjectSessionInclusionStatus(
        input,
        datasets,
        overrides.globalSubject,
        overrides.globalSession,
        overrides.inputSubject,
        overrides.inputSession,
        overrides.datatypeTagFilters ?? [],
        overrides.tagFilters ?? []
    );

describe('stringMatchesRegex', () => {
    it('tests the string against the regex', () => {
        expect(stringMatchesRegex('sub-01', '^sub-0')).toBe(true);
        expect(stringMatchesRegex('sub-01', '^x')).toBe(false);
    });

    it('matches everything for an empty or missing regex', () => {
        expect(stringMatchesRegex('abc', undefined)).toBe(true);
        expect(stringMatchesRegex(undefined, '')).toBe(true);
    });

    it('treats a missing string as empty', () => {
        expect(stringMatchesRegex(undefined, 'a')).toBe(false);
    });
});

describe('getSubjectSessionInputStatus', () => {
    it.each([
        [0, 'resolved'],
        [1, 'resolved'],
        [2, 'ambiguous'],
        [5, 'ambiguous'],
    ])('maps %i included to %s', (count, status) => {
        expect(getSubjectSessionInputStatus(count)).toBe(status);
    });
});

describe('selectSubjectSessionCases', () => {
    const cases: SubjectSessionCase[] = [
        { subjectSession: 'a', candidates: { numIncluded: 2, subjectSessionCount: [] } },
        { subjectSession: 'b', candidates: { numIncluded: 1, subjectSessionCount: [] } },
    ];

    it('returns the cases unchanged without options', () => {
        expect(selectSubjectSessionCases(cases)).toBe(cases);
    });

    it('restricts to given ids in order, adding empty cases for unknown ids', () => {
        const result = selectSubjectSessionCases(cases, { subjectSessionIds: ['b', 'zzz'] });
        expect(result.map((entry) => entry.subjectSession)).toEqual(['b', 'zzz']);
        expect(result[0]).toBe(cases[1]);
        expect(result[1].candidates).toEqual({ numIncluded: 0, subjectSessionCount: [] });
    });

    it('filters by status', () => {
        expect(selectSubjectSessionCases(cases, { statusFilter: 'ambiguous' }).map((c) => c.subjectSession)).toEqual([
            'a',
        ]);
        expect(selectSubjectSessionCases(cases, { statusFilter: 'resolved' }).map((c) => c.subjectSession)).toEqual([
            'b',
        ]);
    });

    it('applies ids before the status filter', () => {
        const result = selectSubjectSessionCases(cases, { subjectSessionIds: ['a', 'zzz'], statusFilter: 'resolved' });
        expect(result.map((entry) => entry.subjectSession)).toEqual(['zzz']);
    });
});

describe('getSubjectSessionInclusionStatus', () => {
    it('groups compatible datasets by subject/session and counts them', () => {
        const result = run([
            makeDataset('1', 'sub1', 'ses1', 'dt-t1'),
            makeDataset('2', 'sub1', 'ses1', 'dt-t1'),
            makeDataset('3', 'sub2', undefined, 'dt-t1'),
        ]);
        expect(result.map((entry) => [entry.subjectSession, entry.candidates.numIncluded])).toEqual([
            ['sub1/ses1', 2],
            ['sub2', 1],
        ]);
        expect(result[0].candidates.subjectSessionCount.map((entry) => entry.dataset._id)).toEqual(['1', '2']);
    });

    it('skips datasets with no subject and no session', () => {
        expect(run([makeDataset('1', undefined, undefined, 'dt-t1')])).toEqual([]);
    });

    it('formats a session-only dataset', () => {
        expect(run([makeDataset('1', undefined, 'ses1', 'dt-t1')])[0].subjectSession).toBe('/ses1');
    });

    it('lists incompatible datatypes as empty groups, without overwriting existing groups', () => {
        const result = run([
            makeDataset('1', 'sub1', undefined, 'dt-other'),
            makeDataset('2', 'sub2', undefined, 'dt-t1'),
            makeDataset('3', 'sub2', undefined, 'dt-other'),
        ]);
        expect(result).toHaveLength(2);
        expect(result[0].candidates).toEqual({ numIncluded: 0, subjectSessionCount: [] });
        expect(result[1].candidates.numIncluded).toBe(1);
        expect(result[1].candidates.subjectSessionCount).toHaveLength(1);
    });

    it('applies global and input subject/session filters', () => {
        const datasets = [makeDataset('1', 'sub1', 'ses1', 'dt-t1'), makeDataset('2', 'sub2', 'ses2', 'dt-t1')];
        expect(run(datasets, { globalSubject: 'sub2' }).map((e) => e.subjectSession)).toEqual(['sub2/ses2']);
        expect(run(datasets, { globalSession: 'ses1' }).map((e) => e.subjectSession)).toEqual(['sub1/ses1']);
        expect(run(datasets, { inputSubject: 'sub1' }).map((e) => e.subjectSession)).toEqual(['sub1/ses1']);
        expect(run(datasets, { inputSession: 'ses2' }).map((e) => e.subjectSession)).toEqual(['sub2/ses2']);
    });

    it('marks datasets as not included when datatype tag filters do not match', () => {
        const result = run(
            [makeDataset('1', 'sub1', undefined, 'dt-t1', ['acpc']), makeDataset('2', 'sub1', undefined, 'dt-t1', [])],
            { datatypeTagFilters: ['acpc'] }
        );
        expect(result[0].candidates.numIncluded).toBe(1);
        expect(result[0].candidates.subjectSessionCount.map((entry) => entry.included)).toEqual([true, false]);
    });

    it('marks datasets as not included when tag filters do not match', () => {
        const result = run(
            [
                makeDataset('1', 'sub1', undefined, 'dt-t1', [], ['keep']),
                makeDataset('2', 'sub1', undefined, 'dt-t1', [], ['other']),
            ],
            { tagFilters: ['keep'] }
        );
        expect(result[0].candidates.subjectSessionCount.map((entry) => entry.included)).toEqual([true, false]);
        expect(result[0].candidates.numIncluded).toBe(1);
    });

    it('records an excluded first dataset with a zero count, then counts later included ones', () => {
        const excludedOnly = run([makeDataset('1', 'sub1', undefined, 'dt-t1', [])], { datatypeTagFilters: ['acpc'] });
        expect(excludedOnly[0].candidates.numIncluded).toBe(0);
        expect(excludedOnly[0].candidates.subjectSessionCount.map((entry) => entry.included)).toEqual([false]);

        const result = run(
            [makeDataset('1', 'sub1', undefined, 'dt-t1', []), makeDataset('2', 'sub1', undefined, 'dt-t1', ['acpc'])],
            { datatypeTagFilters: ['acpc'] }
        );
        expect(result[0].candidates.numIncluded).toBe(1);
        expect(result[0].candidates.subjectSessionCount.map((entry) => entry.included)).toEqual([false, true]);
    });

    it('keeps a dataset excluded when the datatype tag filter fails even if the tag filters match', () => {
        const result = run([makeDataset('1', 'sub1', undefined, 'dt-t1', [], ['keep'])], {
            datatypeTagFilters: ['acpc'],
            tagFilters: ['keep'],
        });
        expect(result[0].candidates.numIncluded).toBe(0);
        expect(result[0].candidates.subjectSessionCount[0].included).toBe(false);
    });

    it('returns an empty list when datasets are missing', () => {
        expect(run(undefined as unknown as IDatasetWithDatatypeAndUIs[])).toEqual([]);
    });

    it('logs and returns an empty list when a filter regex is invalid', () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        expect(run([makeDataset('1', 'sub1', undefined, 'dt-t1')], { globalSubject: '(' })).toEqual([]);
        expect(consoleError).toHaveBeenCalledOnce();
        consoleError.mockRestore();
    });
});
