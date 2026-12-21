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

function ViewerOptions({
    viewers,
    isLoading,
    isError,
    onViewerSelect,
}: {
    viewers: ReturnType<GroupFormState['interactiveViewerOptionsForGroup']>;
    isLoading: boolean | undefined;
    isError: boolean | undefined;
    onViewerSelect: (uiId: string) => void;
}) {
    if (isLoading) {
        return (
            <Typography variant="body2" color="text.secondary">
                Loading viewers...
            </Typography>
        );
    }
    if (isError) return <Alert severity="error">Viewers could not be loaded for this datatype.</Alert>;
    if (viewers.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No web-based viewers available for this datatype.
            </Typography>
        );
    }
    return (
        <Box sx={groupStyles.interactiveViewerOptionsSx}>
            {viewers.map((ui) => (
                <PublicationSettingsGroupViewerOption
                    key={ui._id || ui.ui}
                    viewer={ui}
                    onSelect={() => onViewerSelect(ui.ui || '')}
                />
            ))}
        </Box>
    );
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
    const datatypeId = interactiveDatasetDatatypeId(
        interactiveDatasetById.get(interactiveAddDatasetIdByGroup[groupIndex])
    );
    const viewerOptions = interactiveViewerOptionsForGroup(groupIndex);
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
                        <ViewerOptions
                            viewers={viewerOptions}
                            isLoading={interactiveDatatypeLoadingById.get(datatypeId)}
                            isError={interactiveDatatypeErrorById.get(datatypeId)}
                            onViewerSelect={(uiId) => addInteractiveViewerFromDataset(groupIndex, uiId)}
                        />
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
