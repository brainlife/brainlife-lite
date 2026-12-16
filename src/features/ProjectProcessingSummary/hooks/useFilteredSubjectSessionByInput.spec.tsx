import { IDatasetWithDatatypeAndUIs } from '@/domains/dataset/datasetQueries';
import { act, renderHook } from '@testing-library/react';
import { useFilteredSubjectSessionByInput } from './useFilteredSubjectSessionByInput';

const queryState = vi.hoisted(() => ({
    current: { data: undefined as unknown, isLoading: false, isError: false },
    lastOptions: undefined as { enabled?: boolean } | undefined,
}));

vi.mock('@tanstack/react-query', () => ({
    useQuery: (options: { enabled?: boolean }) => {
        queryState.lastOptions = options;
        return queryState.current;
    },
}));

vi.mock('@/domains/dataset/datasetQueries', () => ({
    datasetQueries: { project: { id: () => ({ queryKey: ['datasets'] }) } },
}));

const dataset = (id: string, subject: string) =>
    ({
        _id: id,
        datatype: { _id: 'dt' },
        datatype_tags: [],
        tags: [],
        meta: { subject },
    }) as unknown as IDatasetWithDatatypeAndUIs;

const baseProps = {
    projectId: 'p1',
    input: { datatypeId: 'dt', datatypeTags: [] as string[] },
    datatypeTagFilters: [] as string[],
    tagFilters: [] as string[],
    globalSubjectFilter: undefined,
    globalSessionFilter: undefined,
    inputSubject: undefined,
    inputSession: undefined,
};

describe('useFilteredSubjectSessionByInput', () => {
    beforeEach(() => {
        queryState.current = { data: undefined, isLoading: false, isError: false };
    });

    it('builds cases from fetched project datasets and only fetches without a datasets prop', () => {
        queryState.current = { data: { datasets: [dataset('1', 'sub1')] }, isLoading: false, isError: false };
        const { result } = renderHook(() => useFilteredSubjectSessionByInput(baseProps));
        expect(result.current.subjectSessionCases.map((entry) => entry.subjectSession)).toEqual(['sub1']);
        expect(queryState.lastOptions?.enabled).toBe(true);
    });

    it('uses the datasets prop, disables the fetch and ignores loading and error state', () => {
        queryState.current = { data: undefined, isLoading: true, isError: true };
        const { result } = renderHook(() =>
            useFilteredSubjectSessionByInput({ ...baseProps, datasets: [dataset('2', 'sub2')] })
        );
        expect(result.current.isLoading).toBe(false);
        expect(result.current.isError).toBe(false);
        expect(result.current.subjectSessionCases.map((entry) => entry.subjectSession)).toEqual(['sub2']);
        expect(queryState.lastOptions?.enabled).toBe(false);
    });

    it('reports loading and error state from the query when fetching', () => {
        queryState.current = { data: undefined, isLoading: true, isError: true };
        const { result } = renderHook(() => useFilteredSubjectSessionByInput(baseProps));
        expect(result.current.isLoading).toBe(true);
        expect(result.current.isError).toBe(true);
        expect(result.current.subjectSessionCases).toEqual([]);
    });

    it('does not fetch without a project id', () => {
        renderHook(() => useFilteredSubjectSessionByInput({ ...baseProps, projectId: '' }));
        expect(queryState.lastOptions?.enabled).toBe(false);
    });

    it('applies the status filter', () => {
        queryState.current = { data: { datasets: [dataset('1', 'sub1')] }, isLoading: false, isError: false };
        const { result } = renderHook(() =>
            useFilteredSubjectSessionByInput({ ...baseProps, statusFilter: 'ambiguous' })
        );
        expect(result.current.subjectSessionCases).toEqual([]);
    });

    it('opens the dataset modal only for the selected dataset and closes it', () => {
        const { result } = renderHook(() => useFilteredSubjectSessionByInput(baseProps));
        expect(result.current.isDatasetModalOpen('d1')).toBe(false);
        act(() => result.current.handleDatasetEditOpen('d1'));
        expect(result.current.isDatasetModalOpen('d1')).toBe(true);
        expect(result.current.isDatasetModalOpen('d2')).toBe(false);
        act(() => result.current.handleDatasetModalClose());
        expect(result.current.isDatasetModalOpen('d1')).toBe(false);
    });
});
