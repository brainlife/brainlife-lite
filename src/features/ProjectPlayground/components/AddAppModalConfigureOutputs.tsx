import SelectProjectAnnotationsAutocomplete from '@/components/SelectProjectAnnotationsAutocomplete';
import { IApp } from '@/models/App.model';
import { Box, Checkbox, FormControl, FormLabel, TextField, Typography } from '@mui/material';
import { FormikProps } from 'formik';
import { ChangeEvent, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { IAddAppModalConfigureOutput, IAddAppModalConfigureState } from './AddAppModal.types';

function AddAppModalConfigureOutputs({
    values,
    selectedApp,
    setFieldValue,
}: FormikProps<IAddAppModalConfigureState> & { selectedApp: IApp }) {
    const { projectId } = useParams<{ projectId: string }>();
    const updateOutputConfiguration = useCallback(
        (config: Partial<IAddAppModalConfigureOutput>) => {
            setFieldValue('outputsConfig', config);
        },
        [setFieldValue]
    );

    const updateConfigs = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (event.target.name === 'archive') {
            updateOutputConfiguration({
                ...values.outputsConfig,
                archive: (event as ChangeEvent<HTMLInputElement>).target.checked,
            });
        } else if (event.target.name === 'archiveDesc') {
            updateOutputConfiguration({
                ...values.outputsConfig,
                archiveDesc: (event as ChangeEvent<HTMLTextAreaElement>).target.value,
            });
        }
    };

    const handleUpdateTags = (newValue: string[]) => {
        updateOutputConfiguration({
            ...values.outputsConfig,
            annotations: newValue,
        });
    };

    return (
        <Box>
            <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                Output Settings
            </Typography>
            {selectedApp.outputs.length > 0 ? (
                <Box sx={{ mb: 2 }}>
                    <Box sx={{ my: 2 }}>
                        <FormControl>
                            <FormLabel sx={{ color: 'primary.main', mb: 1, fontSize: '0.875rem' }}>
                                Archive Output
                            </FormLabel>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Checkbox
                                    name="archive"
                                    checked={values.outputsConfig.archive}
                                    onChange={updateConfigs}
                                    sx={{ mr: 2 }}
                                />
                                <Typography variant="body2" color="text.secondary">
                                    By default, datasets produced by the apps are not archived. If you would like to
                                    archive them, check the checkbox.
                                </Typography>
                            </Box>
                        </FormControl>
                        {values.outputsConfig.archive && (
                            <Box sx={{ my: 2, display: 'flex', flexDirection: 'column' }} width={['100%', '50%']}>
                                <FormControl sx={{ my: 1 }}>
                                    <FormLabel sx={{ color: 'primary.main', mb: 1, fontSize: '0.875rem' }}>
                                        Annotations
                                    </FormLabel>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                        Add annotations to all of the archived data produced by the app
                                    </Typography>
                                    <SelectProjectAnnotationsAutocomplete
                                        projectId={projectId}
                                        onChange={handleUpdateTags}
                                        annotations={values.outputsConfig.annotations}
                                    />
                                </FormControl>
                                <FormControl sx={{ my: 1 }}>
                                    <FormLabel sx={{ color: 'primary.main', mb: 1, fontSize: '0.875rem' }}>
                                        Description
                                    </FormLabel>
                                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                        Give a description for all of the archived data produced by the app
                                    </Typography>
                                    <TextField
                                        multiline
                                        rows={3}
                                        placeholder="optional description..."
                                        name="archiveDesc"
                                        value={values.outputsConfig.archiveDesc}
                                        onChange={updateConfigs}
                                        size="small"
                                    />
                                </FormControl>
                            </Box>
                        )}
                    </Box>
                </Box>
            ) : (
                <Typography color="warning.main" variant="body2">
                    This app does not produce any outputs
                </Typography>
            )}
        </Box>
    );
}

export default AddAppModalConfigureOutputs;
