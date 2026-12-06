import { dashboardQueries, type IDashboardSummary } from '@/hooks/dashboardQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { Alert, Stack } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import CardConnectivity from './components/CardConnectivity';
import CardCoverage from './components/CardCoverage';
import CardParticipants from './components/CardParticipants';
import CardPhenotypes from './components/CardPhenotypes';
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
    /** Whether the summary (or the participant / phenotype tables the viewer can read) has data for this card. */
    show: (summary: IDashboardSummary, participantsAvailable: boolean, phenotypesAvailable: boolean) => boolean;
    /** Card element, undefined until the card's component exists (B5-B8 add theirs here). */
    render?: (props: { projectId: string; summary: IDashboardSummary; controls: DashboardControls }) => ReactNode;
}

const hasCombos = (card: keyof IDashboardSummary['combos']) => (s: IDashboardSummary) => !!s.combos[card]?.length;

/**
 * Card order: the project-wide cards first (participants, phenotypes, reports, coverage), then one card per
 * derivative (tract profiles, ROI stats, connectivity). Every card has its own full-width row; the datatype cards
 * put their controls in a column beside the plots (DashboardCardBody).
 */
// eslint-disable-next-line react-refresh/only-export-components -- slot list is extended by the card tasks
export const cardSlots: CardSlot[] = [
    {
        id: 'participants',
        show: (_s, participantsAvailable) => participantsAvailable,
        render: ({ summary, controls }) => <CardParticipants summary={summary} controls={controls} />,
    },
    {
        id: 'phenotypes',
        show: (_s, participantsAvailable, phenotypesAvailable) => participantsAvailable && phenotypesAvailable,
        render: ({ projectId, controls }) => <CardPhenotypes projectId={projectId} controls={controls} />,
    },
    { id: 'reports', show: hasCombos('reports'), render: (props) => <CardReports {...props} /> },
    {
        id: 'coverage',
        show: (s) => s.datatypes.length > 0,
        render: ({ projectId, summary }) => <CardCoverage projectId={projectId} summary={summary} />,
    },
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
    {
        id: 'conmat',
        show: hasCombos('conmat'),
        render: (props) => <CardConnectivity {...props} />,
    },
];

export default function ProjectDashboard({ projectId }: { projectId: string }) {
    const summaryQuery = useQuery(dashboardQueries.summary(projectId));
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const controls = useDashboardControls(projectId);
    const tables = useProjectTables(projectId, controls.participantsAvailable);
    const phenotypesAvailable = !!tables.data?.some((table) => table.kind === 'phenotype');
    const summary = summaryQuery.data ?? null;
    const shownSlots = summary
        ? cardSlots.filter(
              (slot) => slot.render && slot.show(summary, controls.participantsAvailable, phenotypesAvailable)
          )
        : [];

    return (
        <Stack spacing={1} sx={{ mb: 1 }}>
            {project && (
                <ProjectOverviewBand project={project} summary={summary} summaryLoading={summaryQuery.isPending} />
            )}
            {summaryQuery.isError && <Alert severity="info">Dashboard unavailable</Alert>}
            {summary && <DashboardControlBar controls={controls} />}
            {summary &&
                shownSlots.map((slot) => (
                    <LazyMount key={slot.id}>{slot.render?.({ projectId, summary, controls })}</LazyMount>
                ))}
        </Stack>
    );
}
