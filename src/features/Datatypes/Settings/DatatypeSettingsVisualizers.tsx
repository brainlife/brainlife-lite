import jsonViewerLogo from '@/assets/json-viewer.svg';
import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { DatatypeEditApi } from '@/features/Datatypes/Settings/useDatatypeEdit';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { JSON_VIEWER_UI } from '@/domains/datatype/jsonViewer';
import { Alert, Box, Checkbox, CircularProgress, FormControlLabel, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Eye } from 'lucide-react';

function DatatypeSettingsVisualizers({ editForm }: { editForm: DatatypeEditApi }) {
    const { draft, setVisualizerSelected } = editForm;
    const { data: visualizers, isLoading, isError } = useQuery(datatypeQueries.visualizers());
    const selected = new Set(draft.uis);

    return (
        <EditFormSection
            title="Visualizers"
            description="Select the visualizers registered on brainlife that can open datasets of this datatype."
            showDivider={false}
        >
            <PageSection>
                {isLoading && <CircularProgress size={24} />}
                {isError && <Alert severity="error">Visualizers could not be loaded.</Alert>}
                {!isLoading && !isError && (visualizers?.length ?? 0) === 0 && (
                    <Typography variant="body2" color="text.secondary">
                        No visualizers are registered.
                    </Typography>
                )}
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                        gap: 1,
                    }}
                >
                    {(visualizers ?? []).map((visualizer) => (
                        <FormControlLabel
                            key={visualizer._id}
                            sx={{ alignItems: 'flex-start', mx: 0 }}
                            control={
                                <Checkbox
                                    checked={selected.has(visualizer._id)}
                                    onChange={(event) => setVisualizerSelected(visualizer._id, event.target.checked)}
                                />
                            }
                            label={
                                <Stack direction="row" spacing={1} sx={{ pt: 1, alignItems: 'flex-start' }}>
                                    {visualizer.avatar || visualizer.ui === JSON_VIEWER_UI ? (
                                        <Box
                                            component="img"
                                            alt=""
                                            src={visualizer.avatar || jsonViewerLogo}
                                            sx={{ width: 60, flexShrink: 0, borderRadius: 0.5, objectFit: 'contain' }}
                                        />
                                    ) : (
                                        <Box
                                            sx={[
                                                {
                                                    width: 60,
                                                    height: 60,
                                                    flexShrink: 0,
                                                    borderRadius: 0.5,
                                                    bgcolor: 'secondary.light',
                                                    color: 'primary.main',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                },
                                                (theme) =>
                                                    theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                                            ]}
                                        >
                                            <Eye size={28} strokeWidth={1.75} />
                                        </Box>
                                    )}
                                    <Box>
                                        <Typography variant="body2">{visualizer.name || visualizer.ui}</Typography>
                                        {visualizer.desc && (
                                            <Typography
                                                variant="caption"
                                                sx={{ display: 'block', lineHeight: 'normal' }}
                                                color="text.secondary"
                                            >
                                                {visualizer.desc}
                                            </Typography>
                                        )}
                                    </Box>
                                </Stack>
                            }
                        />
                    ))}
                </Box>
            </PageSection>
        </EditFormSection>
    );
}

export default DatatypeSettingsVisualizers;
