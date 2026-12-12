import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { summarizeDatatypes } from '@/domains/datatype/Datatype.helpers';
import useDashboardProjects, { type DashboardScope } from '@/domains/project/useDashboardProjects';

/** Size per datatype across the user's projects (or the one scoped project), largest first, with the datatype names. */
function useDashboardDatatypes(userId: string | undefined, scope?: DashboardScope) {
    const { projects, isLoading: projectsLoading } = useDashboardProjects(userId, scope);
    const datatypes = useQuery(datatypeQueries.datatypeMap());
    const totals = useMemo(() => summarizeDatatypes(projects), [projects]);
    const nameOf = useCallback(
        (datatypeId: string) => datatypes.data?.get(datatypeId)?.datatype?.name ?? datatypeId,
        [datatypes.data]
    );
    return { totals, nameOf, isLoading: projectsLoading, isReady: !projectsLoading && !datatypes.isLoading };
}

export default useDashboardDatatypes;
