import { appQueries } from '@/hooks/appQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { userQueries } from '@/hooks/userQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { attentionItems } from '../Hub.helpers';
import useDashboardProjects from './useDashboardProjects';
import useDashboardRuns from './useDashboardRuns';

/** What needs the user's attention: failed runs this week, data agreements to accept, resources that are down. */
function useDashboardAttention() {
    const { sub, buckets, projects, isLoading: projectsLoading } = useDashboardProjects();
    const runs = useDashboardRuns('recent');
    const user = useQuery(userQueries.detail(sub));
    const resources = useQuery(resourceQueries.list());
    const services = useMemo(() => [...new Set(runs.failures.map((failure) => failure.service))], [runs.failures]);
    // disabled (and never loading) when there are no failures to name
    const apps = useQuery(appQueries.byGithubServices.services(services));

    const items = useMemo(
        () =>
            attentionItems({
                projects,
                memberProjects: [...(buckets?.memberOf ?? []), ...(buckets?.guestOf ?? [])],
                failures: runs.failures,
                apps: apps.data ?? [],
                userAgreements: user.data?.profile?.private?.agreements ?? {},
                resources: resources.data?.resources ?? [],
                now: new Date(),
            }),
        [projects, buckets, runs.failures, apps.data, user.data, resources.data]
    );

    return {
        items,
        isLoading: projectsLoading || runs.isLoading,
        isReady: !projectsLoading && runs.isReady && !user.isLoading && !resources.isLoading && !apps.isLoading,
    };
}

export default useDashboardAttention;
