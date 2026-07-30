import { ProcessesTableLocalStorage } from '@/features/ProjectProcessingProcesses/hooks/useProcessesTableStateLocalStorage.utils';
import { useCallback, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    ProcessingScope,
    buildProcessesColumnFilters,
    hasProcessingScope,
    parseProcessingScope,
    toSearchParams,
} from './useProcessingScope.helpers';

function useProcessingScope() {
    const { projectId } = useParams<{ projectId: string }>();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const scope = useMemo(() => parseProcessingScope(searchParams), [searchParams]);
    const hasScope = hasProcessingScope(scope);

    const clearScope = useCallback(() => {
        const next = new URLSearchParams(searchParams);
        for (const key of ['subject', 'session', 'app', 'ruleId', 'status', 'resource'] as const) {
            next.delete(key);
        }
        setSearchParams(next, { replace: true });
        if (projectId) {
            ProcessesTableLocalStorage.updateColumnFilters(projectId, []);
        }
    }, [projectId, searchParams, setSearchParams]);

    const seedProcessesFilters = useCallback(
        (nextScope: ProcessingScope) => {
            if (!projectId) return;
            ProcessesTableLocalStorage.clear(projectId);
            const filters = buildProcessesColumnFilters(nextScope);
            if (filters.length > 0) {
                ProcessesTableLocalStorage.updateColumnFilters(projectId, filters);
            }
        },
        [projectId]
    );

    /**
     * Navigate to a Processing subpath with the given scope (replaces existing scope keys).
     * When going to processes, also seeds Processes table localStorage filters.
     */
    const navigateWithScope = useCallback(
        (
            subpath: 'summary' | 'pipeline' | 'processes',
            nextScope: ProcessingScope,
            extraParams?: Record<string, string>
        ) => {
            if (subpath === 'processes') {
                seedProcessesFilters(nextScope);
            }

            const params = toSearchParams(nextScope);
            if (extraParams) {
                for (const [key, value] of Object.entries(extraParams)) {
                    if (value) params.set(key, value);
                }
            }

            const search = params.toString();
            navigate({
                pathname: `/projects/${projectId}/processing/${subpath}`,
                search: search ? `?${search}` : '',
            });
        },
        [navigate, projectId, seedProcessesFilters]
    );

    return {
        scope,
        hasScope,
        clearScope,
        navigateWithScope,
        seedProcessesFilters,
        searchParams,
    };
}

export default useProcessingScope;
