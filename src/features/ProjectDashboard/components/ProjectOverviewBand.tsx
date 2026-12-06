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

const wideAndNarrow = { xs: '1fr', md: 'minmax(0, 1.55fr) minmax(0, 1fr)' };

/**
 * The Hub's top section for one project: totals, runs per month beside what needs attention, the latest runs, then
 * data / compute / apps / resources. The Hub's cards, scoped to the project. Signed-out viewers see the totals only.
 */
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
            {signedIn && (
                <>
                    <Box sx={{ display: 'grid', gridTemplateColumns: wideAndNarrow, gap: 1 }}>
                        <CardRunsChart scope={scope} subtitle="This project" />
                        <CardAttention
                            scope={scope}
                            title="Needs attention"
                            emptyText="Nothing needs attention: no failed runs in this project in the last 7 days, no pending agreements, and the resources it uses are up."
                        />
                    </Box>
                    <CardLatestRuns
                        scope={scope}
                        subtitle="Runs that finished or failed most recently in this project"
                        emptyText="No runs in this project ended in the last 60 days."
                    />
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, minmax(0, 1fr))',
                                xl: 'repeat(4, minmax(0, 1fr))',
                            },
                            gap: 1,
                        }}
                    >
                        <CardDatatypes
                            scope={scope}
                            title="Data by datatype"
                            emptyText="No datasets in this project yet."
                        />
                        <CardCompute
                            scope={scope}
                            subtitle="Hours used by this project (all time) · trend = recent jobs"
                            emptyText="This project has not run anything yet."
                        />
                        <CardMyApps
                            scope={scope}
                            title="Apps used in this project"
                            subtitle="Runs per month (all users) · runs in this project · success rate"
                            emptyText="No apps have run in this project yet."
                        />
                        <CardMyResources
                            scope={scope}
                            title="Resources this project can use"
                            subtitle="Enabled for this project or used by it · jobs from all users"
                            emptyText="No resources are enabled for this project or used by it."
                        />
                    </Box>
                </>
            )}
        </Stack>
    );
}
