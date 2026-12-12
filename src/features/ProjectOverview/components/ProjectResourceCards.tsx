import { useAuth } from '@/app/AuthContext';
import CardCompute from '@/features/Hub/components/CardCompute';
import CardDatatypes from '@/features/Hub/components/CardDatatypes';
import CardMyApps from '@/features/Hub/components/CardMyApps';
import type { DashboardScope } from '@/features/Hub/hooks/useDashboardProjects';
import type { IProject } from '@/domains/project/Project.model';
import { Box, Stack } from '@mui/material';
import { useMemo } from 'react';
import { canSeeProjectRuns } from './ProjectStatTiles.helpers';

export default function ProjectResourceCards({ project }: { project: IProject }) {
    const { auth } = useAuth();
    const scope = useMemo<DashboardScope>(() => ({ project }), [project]);
    const userId = auth?.payload?.sub?.toString();

    // these cards are built from this project's runs, which amaretti returns only to its admins and members
    if (!canSeeProjectRuns(project, userId)) return null;

    return (
        <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' } }}>
            <CardDatatypes
                userId={userId}
                scope={scope}
                title="Data by datatype"
                emptyText="No datasets in this project yet."
                fillHeight
            />
            <Stack spacing={1}>
                <CardMyApps
                    userId={userId}
                    scope={scope}
                    title="Apps used in this project"
                    subtitle="Runs per month in this project · runs · success rate (last 12 months)"
                    emptyText="No apps have run in this project yet."
                />
                <CardCompute
                    userId={userId}
                    scope={scope}
                    subtitle="Hours used by this project (all time) · trend = its runs per week"
                    emptyText="This project has not run anything yet."
                />
            </Stack>
        </Box>
    );
}
