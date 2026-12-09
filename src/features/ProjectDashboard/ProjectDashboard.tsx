import { dashboardQueries, type IDashboardSummary } from '@/hooks/dashboardQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { Alert, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import CardConnectivity from './components/CardConnectivity';
import CardCoverage from './components/CardCoverage';
import CardParticipants from './components/CardParticipants';
import CardReports from './components/CardReports';
import CardRoiStats from './components/CardRoiStats';
import CardTractProfiles from './components/CardTractProfiles';
import DashboardControlBar from './components/DashboardControlBar';
import LazyMount from './components/LazyMount';
import ProjectOverviewBand from './components/ProjectOverviewBand';
import useDashboardControls, { type DashboardControls } from './hooks/useDashboardControls';
import useProjectTables from './hooks/useProjectTables';

interface CardSlot {
    id: string;
    show: (summary: IDashboardSummary, participantsAvailable: boolean) => boolean;
    render: (props: {
        projectId: string;
        summary: IDashboardSummary;
        controls: DashboardControls;
        phenotypesAvailable: boolean;
    }) => ReactNode;
}

const hasCombos = (card: keyof IDashboardSummary['combos']) => (s: IDashboardSummary) => !!s.combos[card]?.length;

export const cardSlots: CardSlot[] = [
    {
        id: 'participants',
        show: (_s, participantsAvailable) => participantsAvailable,
        render: (props) => <CardParticipants {...props} />,
    },
    {
        id: 'reports',
        show: hasCombos('reports'),
        render: ({ projectId, summary, controls }) => (
            <CardReports projectId={projectId} summary={summary} controls={controls} />
        ),
    },
    {
        id: 'coverage',
        show: (s) => s.datatypes.length > 0,
        render: ({ projectId, summary, controls }) => (
            <CardCoverage projectId={projectId} summary={summary} controls={controls} />
        ),
    },
    {
        id: 'tractmeasures',
        show: hasCombos('tractmeasures'),
        render: ({ projectId, summary, controls }) => (
            <CardTractProfiles projectId={projectId} summary={summary} controls={controls} />
        ),
    },
    {
        id: 'parcstats',
        show: hasCombos('parcstats'),
        render: ({ projectId, summary, controls }) => (
            <CardRoiStats projectId={projectId} summary={summary} controls={controls} />
        ),
    },
    {
        id: 'conmat',
        show: hasCombos('conmat'),
        render: ({ projectId, summary, controls }) => (
            <CardConnectivity projectId={projectId} summary={summary} controls={controls} />
        ),
    },
];

export default function ProjectDashboard({ projectId }: { projectId: string }) {
    const summaryQuery = useQuery(dashboardQueries.summary(projectId));
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const controls = useDashboardControls(projectId);
    const tables = useProjectTables(projectId, controls.participantsAvailable);
    const phenotypesAvailable = !!tables.data?.some((table) => table.kind === 'phenotype');
    const summary = summaryQuery.data ?? null;
    const shownSlots = summary ? cardSlots.filter((slot) => slot.show(summary, controls.participantsAvailable)) : [];

    return (
        <Stack spacing={1} sx={{ mb: 1 }}>
            {project && (
                <ProjectOverviewBand project={project} summary={summary} summaryLoading={summaryQuery.isPending} />
            )}
            {summaryQuery.isError && <Alert severity="info">Dashboard unavailable</Alert>}
            {summary && <DashboardControlBar controls={controls} />}
            {summary &&
                shownSlots.map((slot) => (
                    <LazyMount key={slot.id}>
                        {slot.render({ projectId, summary, controls, phenotypesAvailable })}
                    </LazyMount>
                ))}
        </Stack>
    );
}
