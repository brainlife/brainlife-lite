import DashboardCard from '@/features/Hub/components/Card';
import type { IDashboardSummary } from '@/hooks/dashboardQueries';
import PeopleIcon from '@mui/icons-material/People';
import { Alert, Box, Typography } from '@mui/material';
import { useMemo } from 'react';
import type { DashboardControls } from '../hooks/useDashboardControls';
import { useParticipantsCard } from '../hooks/useParticipantsCard';
import DashboardPlot from './DashboardPlot';
import { PANEL_HEIGHT, participantsPanelPlot } from './ParticipantsPlots';
import PhenotypeSection from './PhenotypeSection';

const SINGLE_PANEL_MAX = 640;

export default function CardParticipants({
    projectId,
    summary,
    controls,
    phenotypesAvailable,
}: {
    projectId: string;
    summary: IDashboardSummary;
    controls: DashboardControls;
    phenotypesAvailable: boolean;
}) {
    const panels = useParticipantsCard(summary.coverage.subjects, controls);
    const plots = useMemo(() => panels.map((p) => ({ column: p.column, ...participantsPanelPlot(p) })), [panels]);
    const hidden = panels.flatMap((p) => (p.missing > 0 ? [`${p.column}: ${p.missing}`] : []));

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
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                        gap: 1,
                        flex: '1 1 auto',
                        maxWidth: panels.length === 1 ? SINGLE_PANEL_MAX : undefined,
                    }}
                >
                    {plots.map((plot) => (
                        <Box key={plot.column} sx={{ display: 'flex', minWidth: 0 }}>
                            <DashboardPlot
                                data={plot.data}
                                layout={plot.layout}
                                height={PANEL_HEIGHT}
                                filename={`participants-${plot.column}`}
                            />
                        </Box>
                    ))}
                </Box>
            )}
            {hidden.length > 0 && (
                <Typography variant="caption" color="text.secondary">
                    Subjects without a value — {hidden.join(', ')}
                </Typography>
            )}
            {phenotypesAvailable && <PhenotypeSection projectId={projectId} controls={controls} />}
        </DashboardCard>
    );
}
