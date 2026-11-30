import { datatypeQueries } from '@/hooks/datatypeQueries';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { summarizeDatatypes } from '../Hub.helpers';
import useDashboardProjects from './useDashboardProjects';

/** Size per datatype across the user's projects, largest first, with the datatype names. */
function useDashboardDatatypes() {
    const { projects, isLoading: projectsLoading } = useDashboardProjects();
    const datatypes = useQuery(datatypeQueries.datatypeMap());
    const totals = useMemo(() => summarizeDatatypes(projects), [projects]);
    const nameOf = useCallback(
        (datatypeId: string) => datatypes.data?.get(datatypeId)?.datatype?.name ?? datatypeId,
        [datatypes.data]
    );
    return { totals, nameOf, isLoading: projectsLoading, isReady: !projectsLoading && !datatypes.isLoading };
}

export default useDashboardDatatypes;
