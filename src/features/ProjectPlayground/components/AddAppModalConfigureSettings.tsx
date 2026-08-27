import { Accordion, AccordionDetails, AccordionSummary, Box, Card, Divider, Typography } from '@mui/material';
import { FormikProps } from 'formik';
import { ChevronDown as ExpandMoreIcon } from 'lucide-react';
import { Fragment, useCallback } from 'react';
import { IAddAppModalConfigureState, IConfigureAppConfig } from './AddAppModal.types';
import ModalFormControlComponent from '@/components/ModalFormControlComponent';
import { IApp } from '@/models/App.model';

function AddAppModalConfigureSettings({
    values,
    errors,
    selectedApp,
    setFieldValue,
}: FormikProps<IAddAppModalConfigureState> & { selectedApp: IApp }) {
    const updateAppConfig = useCallback(
        (configKey: string, value: IConfigureAppConfig['value']) => {
            const update = [...values.appConfig];
            const foundIndex = update.findIndex(({ configKey: _configKey }) => _configKey === configKey);
            if (foundIndex < 0) return;
            update[foundIndex] = {
                ...update[foundIndex],
                value,
            };
            setFieldValue('appConfig', update);
        },
        [values.appConfig, setFieldValue]
    );

    return (
        <Box>
            <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                App Settings
            </Typography>
            <Box sx={{ mb: 2 }}>
                {values.appConfig.length === 0 && (
                    <Typography color="warning.main" variant="body2">
                        No settings for this app
                    </Typography>
                )}
                {values.appConfig.map((config, index) => {
                    const error = errors.appConfig?.[index] as string | undefined;

                    // Filter out input configs and advanced configs (advanced will be in accordion)
                    if (config.config.type === 'input' || config.config.advanced) {
                        return <Fragment key={config.configKey}></Fragment>;
                    }

                    return (
                        <ModalFormControlComponent
                            key={config.configKey}
                            config={config}
                            onUpdateAppConfig={updateAppConfig}
                            isInvalid={!!error}
                            errorMessage={error || ''}
                        />
                    );
                })}
            </Box>

            <Divider sx={{ my: 4 }} />

            {/* Advanced Settings Accordion */}
            <Card variant="outlined">
                <Accordion>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                            Advanced Settings
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box>
                            {values.appConfig.map((config, index) => {
                                const error = errors.appConfig?.[index] as string | undefined;

                                // Filter for advanced configs only
                                if (config.config.type === 'input' || !config.config.advanced) {
                                    return <Fragment key={config.configKey}></Fragment>;
                                }

                                return (
                                    <ModalFormControlComponent
                                        key={config.configKey}
                                        config={config}
                                        onUpdateAppConfig={updateAppConfig}
                                        isInvalid={!!error}
                                        errorMessage={error || ''}
                                        selectedApp={selectedApp}
                                    />
                                );
                            })}
                        </Box>
                    </AccordionDetails>
                </Accordion>
            </Card>
        </Box>
    );
}

export default AddAppModalConfigureSettings;
