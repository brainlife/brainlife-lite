import { appQueries } from '@/domains/app/appQueries';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { describeLatestRuns } from '@/domains/task/TaskRuns.helpers';
import useDashboardProjects, { type DashboardScope } from '@/domains/project/useDashboardProjects';
import useDashboardRuns from './useDashboardRuns';

/**
 * The runs that most recently finished or failed across the user's projects (or in the scoped project), with app,
 * project and resource names.
 */
function useDashboardLatestRuns(userId: string | undefined, scope?: DashboardScope) {
    const { projects, isLoading: projectsLoading } = useDashboardProjects(userId, scope);
    const runs = useDashboardRuns('recent', userId, scope);
    const resources = useQuery(resourceQueries.list());
    const services = useMemo(() => [...new Set(runs.latest.map((run) => run.service))], [runs.latest]);
    // disabled (and never loading) when no runs ended
    const apps = useQuery(appQueries.byGithubServices.services(services));
    const latest = useMemo(
        () => describeLatestRuns(runs.latest, projects, apps.data ?? [], resources.data?.resources ?? []),
        [runs.latest, projects, apps.data, resources.data]
    );
    return {
        latest,
        isLoading: runs.isLoading,
        isReady: !projectsLoading && runs.isReady && !resources.isLoading && !apps.isLoading,
    };
}

export default useDashboardLatestRuns;
