import { ColumnFiltersState, SortingState } from '@tanstack/react-table';

export const LOCAL_STORAGE_KEY_PREFIX_PROCESSES = 'project-processes-table-state-';

export interface ProcessesTableState {
    columnFilters: ColumnFiltersState;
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

        const parsedData = JSON.parse(storedData) as ProcessesTableState;

        // Validate the structure
        if (!parsedData.columnFilters || !parsedData.sorting) {
            return getDefaultTableState();
        }

        return parsedData;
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

/**
 * Updates only the column filters in localStorage
 */
const updateColumnFilters = (projectId: string, columnFilters: ColumnFiltersState): void => {
    updateLocalStorageData(projectId, { columnFilters });
};

/**
 * Updates only the sorting state in localStorage
 */
const updateSorting = (projectId: string, sorting: SortingState): void => {
    updateLocalStorageData(projectId, { sorting });
};

/**
 * Clears localStorage data for a specific project
 */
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

/**
 * Returns the default table state
 */
const getDefaultTableState = (): ProcessesTableState => {
    return {
        columnFilters: [],
        sorting: [],
    };
};

export const ProcessesTableLocalStorage = {
    getData: getLocalStorageData,
    update: updateLocalStorageData,
    updateColumnFilters,
    updateSorting,
    clear: clearLocalStorageData,
    getDefaultState: getDefaultTableState,
} as const;
