import { EditFormCheckboxField, EditFormField } from '@/components/Layout/EditFormField';
import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import SelectProjectAnnotationsAutocomplete from '@/domains/dataset/SelectProjectAnnotationsAutocomplete';
import { IApp } from '@/domains/app/App.model';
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
        <EditFormSection
            title="Output Settings"
            description="Choose whether to archive the datasets produced by this app."
            showDivider={false}
        >
            <PageSection>
                {selectedApp.outputs.length > 0 ? (
                    <Box>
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
            </PageSection>
        </EditFormSection>
    );
}

export default ProcessEditorAddAppModalOutputs;
