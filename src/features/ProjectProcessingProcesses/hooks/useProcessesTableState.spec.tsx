import { renderHook } from '@testing-library/react';
import type { SortingState } from '@tanstack/react-table';
import { describe, expect, it, vi } from 'vitest';
import { ProcessesTableLocalStorage } from './useProcessesTableStateLocalStorage.utils';
import useProcessesTableState from './useProcessesTableState';

vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => ({ data: undefined, isLoading: false, isPlaceholderData: false }),
}));

const savedSorting: Record<string, SortingState> = {
    'project-a': [{ id: 'Status', desc: false }],
    'project-b': [{ id: 'Start Date', desc: true }],
};

vi.spyOn(ProcessesTableLocalStorage, 'getData').mockImplementation((projectId: string) => ({
    ...ProcessesTableLocalStorage.getDefaultState(),
    sorting: savedSorting[projectId],
}));

describe('useProcessesTableState sorting', () => {
    it('uses the saved sorting of the project from the first render', () => {
        const sortingByRender: SortingState[] = [];
        renderHook(() => {
            const state = useProcessesTableState('project-a', 1, {});
            sortingByRender.push(state.table.getState().sorting);
            return state;
        });

        expect(sortingByRender[0]).toEqual(savedSorting['project-a']);
    });

    it('loads the saved sorting of the new project when the project changes', () => {
        const { result, rerender } = renderHook(({ projectId }) => useProcessesTableState(projectId, 1, {}), {
            initialProps: { projectId: 'project-a' },
        });
        expect(result.current.table.getState().sorting).toEqual(savedSorting['project-a']);

        rerender({ projectId: 'project-b' });

        expect(result.current.table.getState().sorting).toEqual(savedSorting['project-b']);
    });
});
