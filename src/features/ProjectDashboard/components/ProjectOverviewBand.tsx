import type { DashboardScope } from '@/features/Hub/hooks/useDashboardProjects';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import type { IProject } from '@/models/Project.model';
import { useMemo } from 'react';
import ProjectStatTiles from './ProjectStatTiles';

export default function ProjectOverviewBand({
    project,
    summary,
    summaryLoading,
}: {
    project: IProject;
    summary: IDashboardSummary | null;
    summaryLoading: boolean;
}) {
    const scope = useMemo<DashboardScope>(() => ({ project }), [project]);

    return <ProjectStatTiles scope={scope} summary={summary} summaryLoading={summaryLoading} />;
}
