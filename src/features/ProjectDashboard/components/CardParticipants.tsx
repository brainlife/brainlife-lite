import PageSection from '@/components/Layout/PageSection';
import { Alert, Box, Chip, MenuItem, Skeleton, Stack, TextField, Typography } from '@mui/material';
import { useParticipantsCard } from '../hooks/useParticipantsCard';
import PanelPlot from './PanelPlot';
import PhenotypeSection from './PhenotypeSection';

const PANEL_HEIGHT = 240;
const NO_GROUP = '';

export default function CardParticipants({ projectId }: { projectId: string }) {
    const card = useParticipantsCard(projectId);
    if (!card.canReadParticipants) return null;

    const hidden = card.panels.flatMap((panel) => (panel.missing > 0 ? [`${panel.column}: ${panel.missing}`] : []));
    const groupBySelect = card.groupByOptions.length > 0 && (
        <TextField
            select
            size="small"
            label="Group by"
            value={card.groupBy ?? NO_GROUP}
            onChange={(event) => card.setGroupBy(event.target.value || null)}
            SelectProps={{ displayEmpty: true }}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180, alignSelf: 'flex-start' }}
        >
            <MenuItem value={NO_GROUP}>None</MenuItem>
            {card.groupByOptions.map((column) => (
                <MenuItem key={column} value={column}>
                    {column}
                </MenuItem>
            ))}
        </TextField>
    );

    return (
        <Box component="section" aria-label="Participants">
            <PageSection
                title="Participants"
                description="Columns of participants.tsv. Groups above 30 subjects show the median ±1 SD and ±2 SD only."
            >
                <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                    {groupBySelect}
                    {card.isLoading ? (
                        <Skeleton variant="rounded" height={PANEL_HEIGHT} />
                    ) : card.isError ? (
                        <Alert severity="info">Could not load participants.tsv.</Alert>
                    ) : card.subjectCount === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                            This project has no participants.tsv yet.
                        </Typography>
                    ) : (
                        <>
                            {card.groups.length > 0 && (
                                <Stack
                                    direction="row"
                                    spacing={0.5}
                                    useFlexGap
                                    flexWrap="wrap"
                                    role="group"
                                    aria-label="Groups"
                                >
                                    {card.groups.map((group) => (
                                        <Chip
                                            key={group.label}
                                            size="small"
                                            label={`${group.label} (${group.subjects.length})`}
                                            sx={{ bgcolor: group.color, color: 'common.white' }}
                                        />
                                    ))}
                                </Stack>
                            )}
                            <Box
                                sx={{
                                    display: 'grid',
                                    gap: 1,
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                                }}
                            >
                                {card.panels.map((panel) => (
                                    <PanelPlot key={panel.column} panel={panel} height={PANEL_HEIGHT} />
                                ))}
                            </Box>
                            {hidden.length > 0 && (
                                <Typography variant="caption" color="text.secondary">
                                    Subjects without a value: {hidden.join(', ')}
                                </Typography>
                            )}
                        </>
                    )}
                    <PhenotypeSection
                        projectId={projectId}
                        canReadTables={card.canReadTables}
                        splitFor={card.splitFor}
                    />
                </Stack>
            </PageSection>
        </Box>
    );
}
