import { dashboardQueries, type IDashboardSummary } from '@/hooks/dashboardQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { Alert, Box, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import CardConnectivity from './components/CardConnectivity';
import CardCoverage from './components/CardCoverage';
import CardParticipants from './components/CardParticipants';
import CardReports from './components/CardReports';
import CardRoiStats from './components/CardRoiStats';
import CardTractProfiles from './components/CardTractProfiles';
import DashboardControlBar from './components/DashboardControlBar';
import DashboardStatTiles from './components/DashboardStatTiles';
import LazyMount from './components/LazyMount';
import useDashboardControls, { type DashboardControls } from './hooks/useDashboardControls';

interface CardSlot {
    id: string;
    /** Whether the summary has data for this card. */
    show: (summary: IDashboardSummary, participantsAvailable: boolean) => boolean;
    /** Card element, undefined until the card's component exists (B5-B8 add theirs here). */
    render?: (props: { projectId: string; summary: IDashboardSummary; controls: DashboardControls }) => ReactNode;
}

const hasCombos = (card: keyof IDashboardSummary['combos']) => (s: IDashboardSummary) => !!s.combos[card]?.length;

/** Grid order: tract profiles, ROI stats, connectivity, participants, reports, coverage. */
// eslint-disable-next-line react-refresh/only-export-components -- slot list is extended by the card tasks
export const cardSlots: CardSlot[] = [
    {
        id: 'tractmeasures',
        show: hasCombos('tractmeasures'),
        render: (props) => <CardTractProfiles {...props} />,
    },
    {
        id: 'parcstats',
        show: hasCombos('parcstats'),
        render: (props) => <CardRoiStats {...props} />,
    },
    { id: 'conmat', show: hasCombos('conmat'), render: (props) => <CardConnectivity {...props} /> },
    {
        id: 'participants',
        show: (_s, participantsAvailable) => participantsAvailable,
        render: ({ summary, controls }) => <CardParticipants summary={summary} controls={controls} />,
    },
    { id: 'reports', show: hasCombos('reports'), render: (props) => <CardReports {...props} /> },
    {
        id: 'coverage',
        show: (s) => s.datatypes.length > 0,
        render: ({ projectId, summary }) => <CardCoverage projectId={projectId} summary={summary} />,
    },
];

export default function ProjectDashboard({ projectId }: { projectId: string }) {
    const summaryQuery = useQuery(dashboardQueries.summary(projectId));
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const controls = useDashboardControls(projectId);
    const summary = summaryQuery.data ?? null;

    if (summaryQuery.isError) return <Alert severity="info">Dashboard unavailable</Alert>;
    if (summaryQuery.isPending) return null;

    return (
        <Stack spacing={1} sx={{ mb: 2 }}>
            {summary && <DashboardControlBar controls={controls} />}
            <DashboardStatTiles summary={summary} subjects={project?.stats?.datasets?.subject_count} />
            {summary && (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
                        gap: 1,
                    }}
                >
                    {cardSlots
                        .filter((slot) => slot.render && slot.show(summary, controls.participantsAvailable))
                        .map((slot) => (
                            <LazyMount key={slot.id}>{slot.render?.({ projectId, summary, controls })}</LazyMount>
                        ))}
                </Box>
            )}
        </Stack>
    );
}
