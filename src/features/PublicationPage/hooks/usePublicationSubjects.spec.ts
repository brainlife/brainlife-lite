import { fetchDatasetCohortsByIds, fetchDatasetMetadataByIds } from '@/domains/dataset/datasetMetadata';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { S3Level } from '@/domains/publication/publicationStorage.helpers';
import { usePublicationSubjects } from './usePublicationSubjects';

vi.mock('@/domains/dataset/datasetMetadata', () => ({
    fetchDatasetMetadataByIds: vi.fn(),
    fetchDatasetCohortsByIds: vi.fn(),
}));

const datasetOne = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const datasetTwo = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const folder = (key: string) => ({ name: key, key, isFile: false, isFolder: true });
const file = (key: string) => ({ name: key.split('/').pop() as string, key, isFile: true, isFolder: false, size: 1 });
const rootEntries = [{ name: 'project', key: 'project/', isFolder: true }];

const levels: Record<string, S3Level> = {
    'project/': { folders: [folder(`project/${datasetOne}/`), folder(`project/${datasetTwo}/`)], files: [] },
    [`project/${datasetOne}/`]: {
        folders: [folder(`project/${datasetOne}/sub/`)],
        files: [file(`project/${datasetOne}/z.nii`)],
    },
    [`project/${datasetOne}/sub/`]: { folders: [], files: [file(`project/${datasetOne}/sub/a.nii`)] },
    [`project/${datasetTwo}/`]: { folders: [], files: [file(`project/${datasetTwo}/b.nii`)] },
};
const loadLevel = vi.fn(async (prefix: string) => levels[prefix]);

const baseOptions = {
    paths: ['project/'],
    rootEntries,
    loadLevel,
    isEnabled: true,
    cohortRestrict: false,
    allowedCohorts: [] as string[],
};

describe('usePublicationSubjects', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(fetchDatasetMetadataByIds).mockResolvedValue({
            [datasetOne]: { subject: '02', datatype: 'neuro/anat/t1w', cohort: 'hcp' },
            [datasetTwo]: { subject: '01', datatype: 'neuro/dwi' },
        } as never);
        vi.mocked(fetchDatasetCohortsByIds).mockResolvedValue({ [datasetTwo]: 'PING' });
    });

    it('does nothing while disabled', () => {
        const { result } = renderHook(() => usePublicationSubjects({ ...baseOptions, isEnabled: false }));
        expect(loadLevel).not.toHaveBeenCalled();
        expect(result.current.datasetsBySubject).toEqual([]);
        expect(result.current.loadingSubjects).toBe(false);
    });

    it('finds dataset folders, groups them by subject in numeric order and reads cohorts', async () => {
        const { result } = renderHook(() => usePublicationSubjects(baseOptions));
        await waitFor(() => expect(result.current.datasetsBySubject).toHaveLength(2));
        expect(result.current.datasetsBySubject.map(([subject]) => subject)).toEqual(['01', '02']);
        expect(result.current.cohortMap).toEqual({ [datasetOne]: 'HCP', [datasetTwo]: 'PING' });
        expect(result.current.availableCohorts).toEqual(['HCP', 'PING']);
        expect([...result.current.activeCohorts]).toEqual(['HCP', 'PING']);
        expect(result.current.loadingSubjects).toBe(false);
    });

    it('limits cohorts to the allowed ones and hides datasets without a cohort when restricted', async () => {
        const options = { ...baseOptions, cohortRestrict: true, allowedCohorts: ['ping'] };
        const { result } = renderHook(() => usePublicationSubjects(options));
        await waitFor(() => expect(result.current.availableCohorts).toEqual(['PING']));
        expect(result.current.datasetsBySubject.map(([subject]) => subject)).toEqual(['01']);
    });

    it('toggles a cohort off and on again and collapses open subjects', async () => {
        const { result } = renderHook(() => usePublicationSubjects(baseOptions));
        await waitFor(() => expect(result.current.availableCohorts).toHaveLength(2));
        act(() => result.current.handleSubjectToggle('02', result.current.datasetsBySubject[1][1]));
        await waitFor(() => expect(result.current.subjectFiles['02']).toBeDefined());
        act(() => result.current.handleCohortToggle('PING'));
        expect([...result.current.activeCohorts]).toEqual(['HCP']);
        expect(result.current.datasetsBySubject.map(([subject]) => subject)).toEqual(['02']);
        expect(result.current.expandedSubjects).toEqual({});
        expect(result.current.subjectFiles).toEqual({});
        act(() => result.current.handleCohortToggle('PING'));
        expect([...result.current.activeCohorts]).toEqual(['HCP', 'PING']);
    });

    it('loads a subject file list once, with datatypes, sorted by datatype then name', async () => {
        const { result } = renderHook(() => usePublicationSubjects(baseOptions));
        await waitFor(() => expect(result.current.datasetsBySubject).toHaveLength(2));
        const datasets = result.current.datasetsBySubject[1][1];
        act(() => result.current.handleSubjectToggle('02', datasets));
        expect(result.current.expandedSubjects['02']).toBe(true);
        await waitFor(() => expect(result.current.subjectFiles['02']).toBeDefined());
        expect(result.current.subjectFiles['02'].map((entry) => entry.name)).toEqual(['a.nii', 'z.nii']);
        expect(result.current.subjectFiles['02'][0]).toMatchObject({
            datasetId: datasetOne,
            datatype: 'neuro/anat/t1w',
        });
        const calls = loadLevel.mock.calls.length;
        act(() => result.current.handleSubjectToggle('02', datasets));
        expect(result.current.expandedSubjects['02']).toBe(false);
        act(() => result.current.handleSubjectToggle('02', datasets));
        expect(loadLevel.mock.calls.length).toBe(calls);
        expect(result.current.loadingSubjectFiles['02']).toBe(false);
    });

    it('shows the subject error when a subject file list fails', async () => {
        const { result } = renderHook(() => usePublicationSubjects(baseOptions));
        await waitFor(() => expect(result.current.datasetsBySubject).toHaveLength(2));
        loadLevel.mockRejectedValueOnce(new Error('listing failed'));
        act(() => result.current.handleSubjectToggle('01', result.current.datasetsBySubject[0][1]));
        await waitFor(() => expect(result.current.subjectError).toBe('listing failed'));
    });

    it('keeps the discovered datasets and reports the error when metadata fails', async () => {
        vi.mocked(fetchDatasetMetadataByIds).mockRejectedValue(new Error('no metadata'));
        const { result } = renderHook(() => usePublicationSubjects(baseOptions));
        await waitFor(() => expect(result.current.subjectError).toBe('no metadata'));
        expect(result.current.datasetsBySubject.map(([subject]) => subject)).toEqual(['(unknown)']);
        expect(result.current.datasetsBySubject[0][1]).toHaveLength(2);
    });

    it('clears expanded subjects and files when the paths change', async () => {
        const { result, rerender } = renderHook((props) => usePublicationSubjects(props), {
            initialProps: baseOptions,
        });
        await waitFor(() => expect(result.current.datasetsBySubject).toHaveLength(2));
        act(() => result.current.handleSubjectToggle('01', result.current.datasetsBySubject[0][1]));
        await waitFor(() => expect(result.current.subjectFiles['01']).toBeDefined());
        rerender({ ...baseOptions, paths: ['project/', 'x/'] });
        expect(result.current.expandedSubjects).toEqual({});
        expect(result.current.subjectFiles).toEqual({});
    });

    it('goes back to every cohort when the cohort rules change', async () => {
        const { result, rerender } = renderHook((props) => usePublicationSubjects(props), {
            initialProps: baseOptions,
        });
        await waitFor(() => expect(result.current.availableCohorts).toHaveLength(2));
        act(() => result.current.handleCohortToggle('PING'));
        rerender({ ...baseOptions, cohortRestrict: true, allowedCohorts: ['hcp', 'ping'] });
        expect([...result.current.activeCohorts]).toEqual(['HCP', 'PING']);
    });

    it('puts a re-enabled cohort back in its sorted place', async () => {
        const { result } = renderHook(() => usePublicationSubjects(baseOptions));
        await waitFor(() => expect(result.current.availableCohorts).toHaveLength(2));
        act(() => result.current.handleCohortToggle('HCP'));
        act(() => result.current.handleCohortToggle('HCP'));
        expect([...result.current.activeCohorts]).toEqual(['HCP', 'PING']);
    });

    it('spells the cohorts from the cohort endpoint the standard way', async () => {
        vi.mocked(fetchDatasetCohortsByIds).mockResolvedValue({ [datasetTwo]: 'ping' });
        const { result } = renderHook(() => usePublicationSubjects(baseOptions));
        await waitFor(() => expect(result.current.cohortMap[datasetTwo]).toBe('PING'));
    });

    it('sorts subject names by number', async () => {
        vi.mocked(fetchDatasetMetadataByIds).mockResolvedValue({
            [datasetOne]: { subject: '10' },
            [datasetTwo]: { subject: '2' },
        } as never);
        const { result } = renderHook(() => usePublicationSubjects(baseOptions));
        await waitFor(() => expect(result.current.datasetsBySubject).toHaveLength(2));
        expect(result.current.datasetsBySubject.map(([subject]) => subject)).toEqual(['2', '10']);
    });

    it('hides datasets with no cohort when the cohorts are restricted', async () => {
        vi.mocked(fetchDatasetMetadataByIds).mockResolvedValue({
            [datasetOne]: { subject: '02' },
            [datasetTwo]: { subject: '01' },
        } as never);
        const options = { ...baseOptions, cohortRestrict: true, allowedCohorts: ['PING'] };
        const { result } = renderHook(() => usePublicationSubjects(options));
        await waitFor(() => expect(result.current.availableCohorts).toEqual(['PING']));
        expect(result.current.datasetsBySubject.map(([subject]) => subject)).toEqual(['01']);
    });

    it('lists a subject file with no datatype after the ones that have one', async () => {
        vi.mocked(fetchDatasetMetadataByIds).mockResolvedValue({
            [datasetOne]: { subject: '01', datatype: 'neuro/anat/t1w' },
            [datasetTwo]: { subject: '01' },
        } as never);
        const { result } = renderHook(() => usePublicationSubjects(baseOptions));
        await waitFor(() => expect(result.current.datasetsBySubject).toHaveLength(1));
        act(() => result.current.handleSubjectToggle('01', result.current.datasetsBySubject[0][1]));
        await waitFor(() => expect(result.current.subjectFiles['01']).toBeDefined());
        expect(result.current.subjectFiles['01'].map((entry) => entry.name)).toEqual(['a.nii', 'z.nii', 'b.nii']);
    });

    describe('finding dataset folders', () => {
        it('stops at a dataset folder instead of listing inside it', async () => {
            const { result } = renderHook(() => usePublicationSubjects(baseOptions));
            await waitFor(() => expect(result.current.datasetsBySubject).toHaveLength(2));
            expect(loadLevel.mock.calls).toEqual([['project/']]);
        });

        it('does not walk a root entry that is a file', async () => {
            const fileRoot = [{ name: datasetOne, key: `project/${datasetOne}`, isFolder: false }];
            const { result } = renderHook(() => usePublicationSubjects({ ...baseOptions, rootEntries: fileRoot }));
            await waitFor(() => expect(result.current.loadingSubjects).toBe(false));
            await waitFor(() => expect(fetchDatasetMetadataByIds).not.toHaveBeenCalled());
            expect(result.current.datasetsBySubject).toEqual([]);
        });

        it('looks three folders down and no further', async () => {
            const nested: Record<string, S3Level> = {
                'project/': { folders: [folder('project/a/')], files: [] },
                'project/a/': { folders: [folder('project/a/b/')], files: [] },
                'project/a/b/': {
                    folders: [folder(`project/a/b/${datasetOne}/`), folder('project/a/b/c/')],
                    files: [],
                },
                'project/a/b/c/': { folders: [folder(`project/a/b/c/${datasetTwo}/`)], files: [] },
            };
            const nestedLoadLevel = vi.fn(async (prefix: string) => nested[prefix]);
            const { result } = renderHook(() => usePublicationSubjects({ ...baseOptions, loadLevel: nestedLoadLevel }));
            await waitFor(() => expect(result.current.datasetsBySubject).toHaveLength(1));
            expect(result.current.datasetsBySubject[0][1].map((dataset) => dataset.datasetId)).toEqual([datasetOne]);
            expect(nestedLoadLevel.mock.calls.map(([prefix]) => prefix)).toEqual([
                'project/',
                'project/a/',
                'project/a/b/',
            ]);
        });

        it('keeps the datasets found so far when a later folder fails to list', async () => {
            const partial: Record<string, S3Level> = {
                'project/': { folders: [folder(`project/${datasetOne}/`), folder('project/x/')], files: [] },
            };
            const partialLoadLevel = vi.fn(async (prefix: string) => {
                if (!partial[prefix]) throw new Error('listing failed');
                return partial[prefix];
            });
            const { result } = renderHook(() =>
                usePublicationSubjects({ ...baseOptions, loadLevel: partialLoadLevel })
            );
            await waitFor(() => expect(result.current.subjectError).toBe('listing failed'));
            expect(result.current.datasetsBySubject.flatMap(([, datasets]) => datasets)).toHaveLength(1);
        });
    });
});
