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
import useElementSize from './hooks/useElementSize';

/** Narrowest grid column: two fit side by side from a 1440px window with the side navigation open. */
const MIN_COLUMN = 480;
const GAP_PX = 12;

interface CardSlot {
    id: string;
    /**
     * CSS grid-column for a grid of `columns` columns, knowing which other slots are shown; default one column.
     * Rows are paired so no row is left half empty.
     */
    gridColumn?: (columns: number, shown: Set<string>) => string;
    /** Whether the summary has data for this card. */
    show: (summary: IDashboardSummary, participantsAvailable: boolean) => boolean;
    /** Card element, undefined until the card's component exists (B5-B8 add theirs here). */
    render?: (props: { projectId: string; summary: IDashboardSummary; controls: DashboardControls }) => ReactNode;
}

const hasCombos = (card: keyof IDashboardSummary['combos']) => (s: IDashboardSummary) => !!s.combos[card]?.length;
const FULL_ROW = '1 / -1';
const fullRow = () => FULL_ROW;

/**
 * Grid order: the project-wide cards first (participants, phenotypes, reports, coverage), then one card per
 * derivative (tract profiles, ROI stats, connectivity).
 */
// eslint-disable-next-line react-refresh/only-export-components -- slot list is extended by the card tasks
export const cardSlots: CardSlot[] = [
    {
        id: 'participants',
        gridColumn: fullRow,
        show: (_s, participantsAvailable) => participantsAvailable,
        render: ({ summary, controls }) => <CardParticipants summary={summary} controls={controls} />,
    },
    // the Phenotypes card goes here (later task)
    { id: 'reports', gridColumn: fullRow, show: hasCombos('reports'), render: (props) => <CardReports {...props} /> },
    {
        id: 'coverage',
        gridColumn: fullRow,
        show: (s) => s.datatypes.length > 0,
        render: ({ projectId, summary }) => <CardCoverage projectId={projectId} summary={summary} />,
    },
    {
        id: 'tractmeasures',
        // two columns beside ROI stats on a wide grid, else its own row
        gridColumn: (columns, shown) => (columns >= 3 && shown.has('parcstats') ? 'span 2' : FULL_ROW),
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
        // beside ROI stats on a two-column grid; its own row (matrix and node strength side by side) otherwise
        gridColumn: (columns, shown) => (columns === 2 && shown.has('parcstats') ? 'auto' : FULL_ROW),
        show: hasCombos('conmat'),
        render: (props) => <CardConnectivity {...props} />,
    },
];

export default function ProjectDashboard({ projectId }: { projectId: string }) {
    const summaryQuery = useQuery(dashboardQueries.summary(projectId));
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const controls = useDashboardControls(projectId);
    const summary = summaryQuery.data ?? null;
    const [gridRef, { width: gridWidth }] = useElementSize<HTMLDivElement>();
    const columns = Math.max(1, Math.floor((gridWidth + GAP_PX) / (MIN_COLUMN + GAP_PX)));
    const shownSlots = summary
        ? cardSlots.filter((slot) => slot.render && slot.show(summary, controls.participantsAvailable))
        : [];
    const shownIds = new Set(shownSlots.map((slot) => slot.id));

    if (summaryQuery.isError) return <Alert severity="info">Dashboard unavailable</Alert>;
    if (summaryQuery.isPending) return null;

    return (
        <Stack spacing={1} sx={{ mb: 1 }}>
            {summary && <DashboardControlBar controls={controls} />}
            <DashboardStatTiles summary={summary} subjects={project?.stats?.datasets?.subject_count} />
            {summary && (
                <Box
                    ref={gridRef}
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${MIN_COLUMN}px), 1fr))`,
                        gridAutoFlow: 'row dense',
                        gap: `${GAP_PX}px`,
                    }}
                >
                    {shownSlots.map((slot) => (
                        <LazyMount
                            key={slot.id}
                            sx={{ gridColumn: columns < 2 ? FULL_ROW : slot.gridColumn?.(columns, shownIds) ?? 'auto' }}
                        >
                            {slot.render?.({ projectId, summary, controls })}
                        </LazyMount>
                    ))}
                </Box>
            )}
        </Stack>
    );
}
