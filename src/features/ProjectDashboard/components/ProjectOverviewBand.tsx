import { useAuth } from '@/contexts/AuthContext';
import CardAttention from '@/features/Hub/components/CardAttention';
import CardCompute from '@/features/Hub/components/CardCompute';
import CardDatatypes from '@/features/Hub/components/CardDatatypes';
import CardLatestRuns from '@/features/Hub/components/CardLatestRuns';
import CardMyApps from '@/features/Hub/components/CardMyApps';
import CardMyResources from '@/features/Hub/components/CardMyResources';
import CardRunsChart from '@/features/Hub/components/CardRunsChart';
import type { DashboardScope } from '@/features/Hub/hooks/useDashboardProjects';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import type { IProject } from '@/models/Project.model';
import { Box, Stack } from '@mui/material';
import { useMemo } from 'react';
import ProjectStatTiles from './ProjectStatTiles';
import { canSeeProjectRuns } from './ProjectStatTiles.helpers';

const wideAndNarrow = { xs: '1fr', md: 'minmax(0, 1.55fr) minmax(0, 1fr)' };
const halves = { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' };
const thirds = { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' };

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
    // the cards below are built from this project's runs, which amaretti returns only to its admins and members
    const runsVisible = canSeeProjectRuns(project, auth?.payload?.sub?.toString());
    const scope = useMemo<DashboardScope>(() => ({ project }), [project]);

    return (
        <Stack spacing={1}>
            <ProjectStatTiles
                scope={scope}
                summary={summary}
                summaryLoading={summaryLoading}
                summaryUnavailable={summaryUnavailable}
                runsVisible={runsVisible}
            />
            {runsVisible && (
                <>
                    <Box sx={{ display: 'grid', gridTemplateColumns: wideAndNarrow, gap: 1 }}>
                        <CardRunsChart scope={scope} subtitle="This project" />
                        <CardAttention
                            scope={scope}
                            title="Needs attention"
                            emptyText="Nothing needs attention: no failed runs in this project in the last 7 days, no pending agreements, and the resources it uses are up."
                        />
                    </Box>
                    <Box sx={{ display: 'grid', gridTemplateColumns: halves, gap: 1 }}>
                        <CardLatestRuns
                            scope={scope}
                            subtitle="Runs that finished or failed most recently in this project"
                            emptyText="No runs in this project ended in the last 60 days."
                        />
                        <CardMyApps
                            scope={scope}
                            title="Apps used in this project"
                            subtitle="Runs per month in this project · runs · success rate (last 12 months)"
                            emptyText="No apps have run in this project yet."
                        />
                    </Box>
                    <Box sx={{ display: 'grid', gridTemplateColumns: thirds, gap: 1 }}>
                        <CardDatatypes
                            scope={scope}
                            title="Data by datatype"
                            emptyText="No datasets in this project yet."
                        />
                        <CardCompute
                            scope={scope}
                            subtitle="Hours used by this project (all time) · trend = its runs per week"
                            emptyText="This project has not run anything yet."
                        />
                        <CardMyResources
                            scope={scope}
                            title="Resources this project can use"
                            subtitle="Enabled for this project or used by it · this project's jobs · trend = its runs per week"
                            emptyText="No resources are enabled for this project or used by it."
                        />
                    </Box>
                </>
            )}
        </Stack>
    );
}
