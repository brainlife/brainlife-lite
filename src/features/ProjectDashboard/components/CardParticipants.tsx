import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import PeopleIcon from '@mui/icons-material/People';
import { Alert, Typography } from '@mui/material';
import { useMemo } from 'react';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { useParticipantsCard } from '../hooks/useParticipantsCard';
import DashboardPlot from './DashboardPlot';
import { participantsHeight, participantsPlot } from './ParticipantsPlots';

export default function CardParticipants({
    summary,
    controls,
}: {
    summary: IDashboardSummary;
    controls: DashboardControls;
}) {
    const panels = useParticipantsCard(summary.coverage.subjects, controls);
    const plot = useMemo(() => participantsPlot(panels), [panels]);
    const hidden = panels.flatMap((p) => (p.kind === 'numeric' && p.missing > 0 ? [`${p.column}: ${p.missing}`] : []));

    return (
        <DashboardCard title="Participants" titleIcon={<PeopleIcon fontSize="inherit" />}>
            <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
                {controls.splitColumn
                    ? `Distribution of ${controls.splitColumn}, coloured by group.`
                    : 'Distribution of the first columns of the participants table. Pick a split column to colour by group.'}
            </Typography>
            {panels.length === 0 ? (
                <Alert severity="info">No participant columns to plot.</Alert>
            ) : (
                <DashboardPlot
                    data={plot.data}
                    layout={plot.layout}
                    height={participantsHeight(panels.length)}
                    filename="participants"
                />
            )}
            {hidden.length > 0 && (
                <Typography variant="caption" color="text.secondary">
                    Subjects without a numeric value — {hidden.join(', ')}
                </Typography>
            )}
        </DashboardCard>
    );
}
