import { Alert, Box, Button, Grid, TextField, Typography } from '@mui/material';
import usePublicationSettingsGroupForm from '@/features/PublicationSettings/hooks/usePublicationSettingsGroupForm';
import { interactiveDatasetDatatypeId, interactiveDatasetLabel } from './PublicationSettingsGroups.helpers';
import PublicationSettingsGroupViewerOption from './PublicationSettingsGroupViewerOption';
import * as groupStyles from './PublicationSettingsGroups.consts';

type GroupFormState = ReturnType<typeof usePublicationSettingsGroupForm>;

interface PublicationSettingsGroupInteractivePickerProps
    extends Pick<
        GroupFormState,
        | 'interactiveAddDatasetIdByGroup'
        | 'setInteractiveAddOpenByGroup'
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
    > {
    groupIndex: number;
}

function PublicationSettingsGroupInteractivePicker({
    groupIndex,
    interactiveAddDatasetIdByGroup,
    setInteractiveAddOpenByGroup,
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
}: PublicationSettingsGroupInteractivePickerProps) {
    return (
        <Box sx={{ ...groupStyles.mediaHelpCardSx, mb: 3 }}>
            <Grid container spacing={3}>
                <Grid size={12}>
                    <TextField
                        select
                        fullWidth
                        size="small"
                        label="1. Select Dataset"
                        value={interactiveAddDatasetIdByGroup[groupIndex] || ''}
                        disabled={interactiveDatasetsQuery.isLoading}
                        onChange={(e) => onInteractiveDatasetChosen(groupIndex, e.target.value)}
                        slotProps={{
                            inputLabel: { shrink: true },
                            select: { native: true },
                        }}
                    >
                        <option value="" disabled>
                            {interactiveDatasetsQuery.isLoading ? 'Loading datasets...' : 'Choose dataset'}
                        </option>
                        {Object.entries(interactiveDatasetsByDatatype).map(([datatypeName, datasets]) => (
                            <optgroup key={datatypeName} label={datatypeName}>
                                {datasets.map((dataset) => (
                                    <option key={dataset._id} value={dataset._id || ''}>
                                        {interactiveDatasetLabel(dataset)}
                                    </option>
                                ))}
                            </optgroup>
                        ))}
                    </TextField>
                    {interactiveDatasetsQuery.isError && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            Datasets could not be loaded. Try opening the selector again.
                        </Alert>
                    )}
                    {!interactiveDatasetsQuery.isLoading &&
                        !interactiveDatasetsQuery.isError &&
                        availableInteractiveDatasets.length === 0 && (
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                    display: 'block',
                                    mt: 2,
                                }}
                            >
                                No stored datasets with publishable S3 data are available in this project.
                            </Typography>
                        )}
                </Grid>
                {!!interactiveAddDatasetIdByGroup[groupIndex] && (
                    <Grid size={12}>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                            2. Select Viewer
                        </Typography>
                        {interactiveDatatypeLoadingById.get(
                            interactiveDatasetDatatypeId(
                                interactiveDatasetById.get(interactiveAddDatasetIdByGroup[groupIndex])
                            )
                        ) ? (
                            <Typography variant="body2" color="text.secondary">
                                Loading viewers...
                            </Typography>
                        ) : interactiveDatatypeErrorById.get(
                              interactiveDatasetDatatypeId(
                                  interactiveDatasetById.get(interactiveAddDatasetIdByGroup[groupIndex])
                              )
                          ) ? (
                            <Alert severity="error">Viewers could not be loaded for this datatype.</Alert>
                        ) : interactiveViewerOptionsForGroup(groupIndex).length > 0 ? (
                            <Box sx={groupStyles.interactiveViewerOptionsSx}>
                                {interactiveViewerOptionsForGroup(groupIndex).map((ui) => (
                                    <PublicationSettingsGroupViewerOption
                                        key={ui._id || ui.ui}
                                        viewer={ui}
                                        onSelect={() => addInteractiveViewerFromDataset(groupIndex, ui.ui || '')}
                                    />
                                ))}
                            </Box>
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                No web-based viewers available for this datatype.
                            </Typography>
                        )}
                    </Grid>
                )}
                <Grid size={12}>
                    <Button
                        size="small"
                        variant="outlined"
                        onClick={() => {
                            setInteractiveAddOpenByGroup((prev) => ({
                                ...prev,
                                [groupIndex]: false,
                            }));
                            setInteractiveAddDatasetIdByGroup((prev) => ({
                                ...prev,
                                [groupIndex]: '',
                            }));
                        }}
                    >
                        Cancel
                    </Button>
                </Grid>
            </Grid>
        </Box>
    );
}

export default PublicationSettingsGroupInteractivePicker;
