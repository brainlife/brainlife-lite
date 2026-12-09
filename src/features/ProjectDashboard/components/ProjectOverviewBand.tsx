import { useAuth } from '@/contexts/AuthContext';
import type { DashboardScope } from '@/features/Hub/hooks/useDashboardProjects';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import type { IProject } from '@/models/Project.model';
import { Stack } from '@mui/material';
import { useMemo } from 'react';
import ProcessingStatusLine from './ProcessingStatusLine';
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
    const { auth } = useAuth();
    const signedIn = !!auth?.payload?.sub;
    const scope = useMemo<DashboardScope>(() => ({ project }), [project]);

    return (
        <Stack spacing={1}>
            <ProjectStatTiles scope={scope} summary={summary} summaryLoading={summaryLoading} />
            {signedIn && <ProcessingStatusLine project={project} />}
        </Stack>
    );
}
