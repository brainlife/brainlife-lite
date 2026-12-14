import { useAuth } from '@/app/AuthContext';
import type { DashboardScope } from '@/features/Hub/hooks/useDashboardProjects';
import type { IDashboardSummary } from '@/domains/dashboard/dashboardQueries';
import type { IProject } from '@/domains/project/Project.model';
import { useMemo } from 'react';
import ProjectStatTiles from './ProjectStatTiles';
import { canSeeProjectRuns } from './ProjectStatTiles.helpers';

export default function ProjectOverviewBand({
    project,
    summary,
    summaryLoading,
    summaryUnavailable,
}: {
    project: IProject;
    summary: IDashboardSummary | null;
    summaryLoading: boolean;
    summaryUnavailable: boolean;
}) {
    const { auth } = useAuth();
    // the run tiles are built from this project's runs, which amaretti returns only to its admins and members
    const userId = auth?.payload?.sub?.toString();
    const runsVisible = canSeeProjectRuns(project, userId);
    const scope = useMemo<DashboardScope>(() => ({ project }), [project]);

    return (
        <ProjectStatTiles
            userId={userId}
            scope={scope}
            summary={summary}
            summaryLoading={summaryLoading}
            summaryUnavailable={summaryUnavailable}
            runsVisible={runsVisible}
        />
    );
}
