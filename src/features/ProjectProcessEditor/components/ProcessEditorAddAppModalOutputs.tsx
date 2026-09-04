import { EditFormCheckboxField, EditFormField } from '@/components/EditForm/EditFormField';
import SelectProjectAnnotationsAutocomplete from '@/components/SelectProjectAnnotationsAutocomplete';
import { IApp } from '@/models/App.model';
import { Box, Stack, TextField, Typography } from '@mui/material';
import { useParams } from 'react-router-dom';
import { ProcessEditorAddAppOutputConfig } from './ProcessEditorAddAppModal.types';

function ProcessEditorAddAppModalOutputs({
    selectedApp,
    outputsConfig,
    onChange,
}: {
    selectedApp: IApp;
    outputsConfig: ProcessEditorAddAppOutputConfig;
    onChange: (outputsConfig: ProcessEditorAddAppOutputConfig) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();

    return (
        <Box>
            <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                Output Settings
            </Typography>
            {selectedApp.outputs.length > 0 ? (
                <Box sx={{ mb: 2 }}>
                    <EditFormCheckboxField
                        label="Archive Output"
                        description="By default, datasets produced by the apps are not archived. If you would like to archive them, check the checkbox."
                        checked={outputsConfig.archive}
                        onChange={(checked) => onChange({ ...outputsConfig, archive: checked })}
                    />
                    {outputsConfig.archive && (
                        <Stack spacing={0} sx={{ maxWidth: { xs: '100%', md: 640 } }}>
                            <EditFormField
                                label="Annotations"
                                helperText="Add annotations to all of the archived data produced by the app"
                                dense
                            >
                                <SelectProjectAnnotationsAutocomplete
                                    projectId={projectId}
                                    placeholder="Add annotation"
                                    sx={{ backgroundColor: 'background.paper' }}
                                    onChange={(annotations) => onChange({ ...outputsConfig, annotations })}
                                    annotations={outputsConfig.annotations}
                                />
                            </EditFormField>
                            <EditFormField
                                label="Description"
                                helperText="Give a description for all of the archived data produced by the app"
                                dense
                            >
                                <TextField
                                    fullWidth
                                    multiline
                                    minRows={2}
                                    placeholder="optional description..."
                                    name="archiveDesc"
                                    value={outputsConfig.archiveDesc}
                                    onChange={(event) =>
                                        onChange({ ...outputsConfig, archiveDesc: event.target.value })
                                    }
                                    size="small"
                                    sx={{ backgroundColor: 'background.paper' }}
                                />
                            </EditFormField>
                        </Stack>
                    )}
                </Box>
            ) : (
                <Typography color="warning.main" variant="body2">
                    This app does not produce any outputs
                </Typography>
            )}
        </Box>
    );
}

export default ProcessEditorAddAppModalOutputs;
