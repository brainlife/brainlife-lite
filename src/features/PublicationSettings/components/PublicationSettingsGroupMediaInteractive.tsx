import { Button, Checkbox, FormControlLabel, Grid, IconButton, Paper, TextField, Typography } from '@mui/material';
import { IPublicationGroup, IPublicationGroupInteractiveVisualization } from '@/domains/publication/Publication.model';
import { Plus, Trash2 } from 'lucide-react';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import { interactiveDatasetLabel, updateAt } from './PublicationSettingsGroups.helpers';
import type { InteractiveDataset } from '@/domains/dataset/datasetQueries';
import PublicationSettingsGroupInteractivePicker from './PublicationSettingsGroupInteractivePicker';

type GroupFormState = ReturnType<typeof usePublicationSettingsGroupForm>;

interface PublicationSettingsGroupMediaInteractiveProps
    extends Pick<
        GroupFormState,
        | 'group'
        | 'interactiveAddOpenByGroup'
        | 'setInteractiveAddOpenByGroup'
        | 'interactiveAddDatasetIdByGroup'
        | 'setInteractiveAddDatasetIdByGroup'
        | 'interactiveDatasetsQuery'
        | 'interactiveDatasetsByDatatype'
        | 'availableInteractiveDatasets'
        | 'onInteractiveDatasetChosen'
        | 'interactiveDatatypeLoadingById'
        | 'interactiveDatatypeErrorById'
        | 'interactiveDatasetById'
        | 'interactiveViewerOptionsForGroup'
        | 'addInteractiveViewerFromDataset'
        | 'addMediaItem'
        | 'savedInteractiveDatasetsQuery'
    > {
    groupIndex: number;
    updateGroup: (index: number, patch: Partial<IPublicationGroup>) => void;
}

function PublicationSettingsGroupMediaInteractive({
    groupIndex,
    updateGroup,
    group,
    interactiveAddOpenByGroup,
    setInteractiveAddOpenByGroup,
    interactiveAddDatasetIdByGroup,
    setInteractiveAddDatasetIdByGroup,
    interactiveDatasetsQuery,
    interactiveDatasetsByDatatype,
    availableInteractiveDatasets,
    onInteractiveDatasetChosen,
    interactiveDatatypeLoadingById,
    interactiveDatatypeErrorById,
    interactiveDatasetById,
    interactiveViewerOptionsForGroup,
    addInteractiveViewerFromDataset,
    addMediaItem,
    savedInteractiveDatasetsQuery,
}: PublicationSettingsGroupMediaInteractiveProps) {
    return (
        <>
            {((group.interactiveVisualizations || []).length > 0 || interactiveAddOpenByGroup[groupIndex]) && (
                <Paper elevation={0} sx={{ mt: 4, backgroundColor: 'surfaceMuted', padding: 2 }}>
                    <Typography fontWeight={600} sx={{ mb: 2 }}>
                        Interactive Viewer
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                        Choose a dataset from this project first, then choose a supported web viewer for that
                        dataset&apos;s datatype.
                    </Typography>

                    {interactiveAddOpenByGroup[groupIndex] && (
                        <PublicationSettingsGroupInteractivePicker
                            groupIndex={groupIndex}
                            interactiveAddDatasetIdByGroup={interactiveAddDatasetIdByGroup}
                            setInteractiveAddOpenByGroup={setInteractiveAddOpenByGroup}
                            setInteractiveAddDatasetIdByGroup={setInteractiveAddDatasetIdByGroup}
                            interactiveDatasetsQuery={interactiveDatasetsQuery}
                            interactiveDatasetsByDatatype={interactiveDatasetsByDatatype}
                            availableInteractiveDatasets={availableInteractiveDatasets}
                            onInteractiveDatasetChosen={onInteractiveDatasetChosen}
                            interactiveDatatypeLoadingById={interactiveDatatypeLoadingById}
                            interactiveDatatypeErrorById={interactiveDatatypeErrorById}
                            interactiveDatasetById={interactiveDatasetById}
                            interactiveViewerOptionsForGroup={interactiveViewerOptionsForGroup}
                            addInteractiveViewerFromDataset={addInteractiveViewerFromDataset}
                        />
                    )}

                    {(group.interactiveVisualizations || []).map((visualization, visualizationIndex) => (
                        <Paper
                            key={visualizationIndex}
                            elevation={0}
                            sx={{ backgroundColor: 'background.paper', padding: 2, mb: 2 }}
                        >
                            <IconButton
                                aria-label="Remove interactive viewer"
                                size="small"
                                color="error"
                                onClick={() => {
                                    const interactiveVisualizations = [...(group.interactiveVisualizations || [])];
                                    interactiveVisualizations.splice(visualizationIndex, 1);
                                    updateGroup(groupIndex, {
                                        interactiveVisualizations,
                                    });
                                }}
                                sx={{ display: 'flex', width: 'fit-content', ml: 'auto', mt: -1, mr: -1 }}
                            >
                                <Trash2 size={16} />
                            </IconButton>
                            <Grid container spacing={2}>
                                <Grid size={{ xs: 12, md: 4 }}>
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                        Viewer
                                    </Typography>
                                    <Typography fontWeight={600}>{visualization.viewer || 'Unknown viewer'}</Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                        {visualization.datatype || 'Unknown datatype'}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 12, md: 6 }}>
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                        Dataset
                                    </Typography>
                                    <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                                        {interactiveDatasetById.has(visualization.dataset_id || '')
                                            ? interactiveDatasetLabel(
                                                  interactiveDatasetById.get(
                                                      visualization.dataset_id || ''
                                                  ) as InteractiveDataset
                                              )
                                            : visualization.dataset_id || 'Dataset not recorded'}
                                    </Typography>
                                    {savedInteractiveDatasetsQuery.isError && (
                                        <Typography variant="caption" color="warning.main" sx={{ display: 'block' }}>
                                            Dataset details are unavailable; the saved ID is preserved.
                                        </Typography>
                                    )}
                                </Grid>
                                {visualization.autoload === false && (
                                    <Grid size={{ xs: 12, md: 2 }}>
                                        <TextField
                                            fullWidth
                                            size="small"
                                            value={visualization.thumbnail || ''}
                                            placeholder="Thumbnail URL"
                                            onChange={(e) => {
                                                const interactiveVisualizations = updateAt(
                                                    group.interactiveVisualizations || [],
                                                    visualizationIndex,
                                                    {
                                                        ...visualization,
                                                        thumbnail: e.target.value,
                                                    } as IPublicationGroupInteractiveVisualization
                                                );
                                                updateGroup(groupIndex, {
                                                    interactiveVisualizations,
                                                });
                                            }}
                                        />
                                    </Grid>
                                )}
                                <Grid size={12}>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        value={visualization.caption || ''}
                                        placeholder="Caption"
                                        onChange={(e) => {
                                            const interactiveVisualizations = updateAt(
                                                group.interactiveVisualizations || [],
                                                visualizationIndex,
                                                {
                                                    ...visualization,
                                                    caption: e.target.value,
                                                } as IPublicationGroupInteractiveVisualization
                                            );
                                            updateGroup(groupIndex, {
                                                interactiveVisualizations,
                                            });
                                        }}
                                    />
                                </Grid>
                                <Grid size={12}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                size="small"
                                                checked={visualization.autoload !== false}
                                                onChange={(e) => {
                                                    const interactiveVisualizations = updateAt(
                                                        group.interactiveVisualizations || [],
                                                        visualizationIndex,
                                                        {
                                                            ...visualization,
                                                            autoload: e.target.checked,
                                                        }
                                                    );
                                                    updateGroup(groupIndex, {
                                                        interactiveVisualizations,
                                                    });
                                                }}
                                            />
                                        }
                                        label="Load automatically"
                                    />
                                </Grid>
                            </Grid>
                        </Paper>
                    ))}
                    <Button
                        size="small"
                        variant="contained"
                        color="secondary"
                        startIcon={<Plus size={16} />}
                        onClick={() => addMediaItem(groupIndex, 'interactive')}
                        disabled={(group.interactiveVisualizations || []).length >= 5}
                    >
                        Interactive Viewer
                    </Button>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                        Up to 5 per group. Only web-based viewers are supported.
                    </Typography>
                </Paper>
            )}
        </>
    );
}

export default PublicationSettingsGroupMediaInteractive;
