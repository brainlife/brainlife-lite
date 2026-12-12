import { publicationQueries } from '@/domains/publication/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import useDashboardProjects from '@/domains/project/useDashboardProjects';

/** The user's publications (authored, contributed or created), without removed ones. */
function useDashboardPublications(userId: string | undefined) {
    const { sub } = useDashboardProjects(userId);
    const { data, isLoading } = useQuery(publicationQueries.byUserId(sub));
    const publications = useMemo(() => (data?.pubs ?? []).filter((publication) => !publication.removed), [data]);
    return { publications, isLoading: !data, isReady: !isLoading };
}

export default useDashboardPublications;
