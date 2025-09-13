import { ColumnFiltersState, SortingState } from '@tanstack/react-table';

export const LOCAL_STORAGE_KEY_PREFIX_PROCESSES = 'project-processes-table-state-';

export interface ProcessesTableState {
    columnFilters: ColumnFiltersState;
    sorting: SortingState;
}

export const getLocalStorageData = (projectId: string): ProcessesTableState => {
    const defaultState: ProcessesTableState = {
        columnFilters: [],
        sorting: [],
    };

    if (!projectId) return defaultState;

    try {
        const localStorageState = localStorage.getItem(`${LOCAL_STORAGE_KEY_PREFIX_PROCESSES}${projectId}`);
        if (!localStorageState) return defaultState;
        
        const state = JSON.parse(localStorageState);
        if (!state.columnFilters || !state.sorting) return defaultState;
        
        return state;
    } catch (error) {
        console.warn('Failed to parse processes table state from localStorage:', error);
        return defaultState;
    }
};

export const updateLocalStorageData = (projectId: string, state: Partial<ProcessesTableState>): void => {
    if (!projectId) return;

    try {
        const currentState = getLocalStorageData(projectId);
        const updatedState = { ...currentState, ...state };
        localStorage.setItem(`${LOCAL_STORAGE_KEY_PREFIX_PROCESSES}${projectId}`, JSON.stringify(updatedState));
    } catch (error) {
        console.error('Failed to update processes table state in localStorage:', error);
    }
};
