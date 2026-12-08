import { appQueries } from '@/hooks/appQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { userQueries } from '@/hooks/userQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { attentionItems } from '../Hub.helpers';
import useDashboardProjects, { type DashboardScope } from './useDashboardProjects';
import useDashboardRuns from './useDashboardRuns';

/**
 * What needs the user's attention: failed runs this week, data agreements to accept, resources that are down.
 * With a `scope`, only what concerns that project.
 */
function useDashboardAttention(scope?: DashboardScope) {
    const { sub, memberProjects, projects, isLoading: projectsLoading } = useDashboardProjects(scope);
    const runs = useDashboardRuns('recent', scope);
    const user = useQuery(userQueries.detail(sub));
    const resources = useQuery(resourceQueries.list());
    const services = useMemo(() => [...new Set(runs.failures.map((failure) => failure.service))], [runs.failures]);
    // disabled (and never loading) when there are no failures to name
    const apps = useQuery(appQueries.byGithubServices.services(services));

    const items = useMemo(
        () =>
            attentionItems({
                projects,
                memberProjects,
                failures: runs.failures,
                apps: apps.data ?? [],
                userAgreements: user.data?.profile?.private?.agreements ?? {},
                resources: resources.data?.resources ?? [],
                now: new Date(),
                projectScoped: !!scope,
            }),
        [projects, memberProjects, runs.failures, apps.data, user.data, resources.data, scope]
    );

    return {
        items,
        isLoading: projectsLoading || runs.isLoading,
        isReady: !projectsLoading && runs.isReady && !user.isLoading && !resources.isLoading && !apps.isLoading,
    };
}

export default useDashboardAttention;
