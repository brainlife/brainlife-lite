import { appQueries } from '@/domains/app/appQueries';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { userQueries } from '@/domains/user/userQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { attentionItems } from '../Hub.helpers';
import useDashboardProjects, { type DashboardScope } from '@/domains/project/useDashboardProjects';
import useDashboardRuns from '@/domains/task/useDashboardRuns';

/**
 * What needs the user's attention (failed runs this week, data agreements to accept, resources that are down), across
 * their projects or in the one scoped project.
 */
function useDashboardAttention(userId: string | undefined, scope?: DashboardScope) {
    const { sub, memberProjects, projects, isLoading: projectsLoading } = useDashboardProjects(userId, scope);
    const runs = useDashboardRuns('recent', userId, scope);
    const user = useQuery(userQueries.detail(sub));
    const resources = useQuery(resourceQueries.list());
    const services = useMemo(() => [...new Set(runs.failures.map((failure) => failure.service))], [runs.failures]);
    // disabled (and never loading) when there are no failures to name
    const apps = useQuery(appQueries.byGithubServices.services(services));

    const projectScoped = !!scope;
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
                projectScoped,
            }),
        [projects, memberProjects, runs.failures, apps.data, user.data, resources.data, projectScoped]
    );

    return {
        items,
        isLoading: projectsLoading || runs.isLoading,
        isReady: !projectsLoading && runs.isReady && !user.isLoading && !resources.isLoading && !apps.isLoading,
    };
}

export default useDashboardAttention;
