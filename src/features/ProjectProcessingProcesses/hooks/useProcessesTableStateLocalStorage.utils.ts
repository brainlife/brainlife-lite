import { ProcessesTableFiltersState } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { SortingState } from '@tanstack/react-table';

export const LOCAL_STORAGE_KEY_PREFIX_PROCESSES = 'project-processes-table-state-';

export interface ProcessesTableState {
    filters: ProcessesTableFiltersState;
    sorting: SortingState;
}

/**
 * Generates a localStorage key for a specific project
 */
const getLocalStorageKey = (projectId: string): string => {
    return `${LOCAL_STORAGE_KEY_PREFIX_PROCESSES}${projectId}`;
};

/**
 * Retrieves table state from localStorage for a specific project
 * Returns default state if no data exists or if parsing fails
 */
const getLocalStorageData = (projectId: string): ProcessesTableState => {
    if (!projectId) {
        return getDefaultTableState();
    }

    try {
        const key = getLocalStorageKey(projectId);
        const storedData = localStorage.getItem(key);

        if (!storedData) {
            return getDefaultTableState();
        }

        const parsedData = JSON.parse(storedData) as Partial<ProcessesTableState> & {
            columnFilters?: unknown;
        };

        // Migrate / tolerate older shape that used tanstack columnFilters
        if (!parsedData.sorting) {
            return getDefaultTableState();
        }

        return {
            sorting: parsedData.sorting.length > 0 ? parsedData.sorting : getDefaultTableState().sorting,
            filters: parsedData.filters ?? {},
        };
    } catch (error) {
        console.warn('Failed to parse localStorage data for processes table:', error);
        return getDefaultTableState();
    }
};

/**
 * Updates localStorage with new table state for a specific project
 */
const updateLocalStorageData = (projectId: string, state: Partial<ProcessesTableState>): void => {
    if (!projectId) {
        console.warn('Cannot update localStorage without projectId');
        return;
    }

    try {
        const key = getLocalStorageKey(projectId);
        const currentState = getLocalStorageData(projectId);
        const newState = { ...currentState, ...state };

        localStorage.setItem(key, JSON.stringify(newState));
    } catch (error) {
        console.error('Failed to update localStorage for processes table:', error);
    }
};

const updateFilters = (projectId: string, filters: ProcessesTableFiltersState): void => {
    updateLocalStorageData(projectId, { filters });
};

const updateSorting = (projectId: string, sorting: SortingState): void => {
    updateLocalStorageData(projectId, { sorting });
};

const clearLocalStorageData = (projectId: string): void => {
    if (!projectId) {
        console.warn('Cannot clear localStorage without projectId');
        return;
    }

    try {
        const key = getLocalStorageKey(projectId);
        localStorage.removeItem(key);
    } catch (error) {
        console.error('Failed to clear localStorage for processes table:', error);
    }
};

const getDefaultTableState = (): ProcessesTableState => {
    return {
        filters: {},
        sorting: [{ id: 'Last Updated', desc: true }],
    };
};

export const ProcessesTableLocalStorage = {
    getData: getLocalStorageData,
    update: updateLocalStorageData,
    updateFilters,
    updateSorting,
    clear: clearLocalStorageData,
    getDefaultState: getDefaultTableState,
} as const;
