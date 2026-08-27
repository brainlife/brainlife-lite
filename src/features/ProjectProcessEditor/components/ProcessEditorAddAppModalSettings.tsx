import ModalFormControlComponent, { type IConfigureAppConfig } from '@/components/ModalFormControlComponent';
import { IApp } from '@/models/App.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, Card, Divider, Typography } from '@mui/material';
import { ChevronDown as ExpandMoreIcon } from 'lucide-react';
import { Fragment, useCallback } from 'react';
import { ProcessEditorAddAppFieldErrors, ProcessEditorAddAppWizardState } from './ProcessEditorAddAppModal.types';

function ProcessEditorAddAppModalSettings({
    selectedApp,
    appConfig,
    errors,
    onChange,
}: {
    selectedApp: IApp;
    appConfig: ProcessEditorAddAppWizardState['appConfig'];
    errors?: ProcessEditorAddAppFieldErrors['appConfig'];
    onChange: (appConfig: ProcessEditorAddAppWizardState['appConfig']) => void;
}) {
    const updateAppConfig = useCallback(
        (configKey: string, value: IConfigureAppConfig['value']) => {
            onChange(appConfig.map((config) => (config.configKey === configKey ? { ...config, value } : config)));
        },
        [appConfig, onChange]
    );

    return (
        <Box>
            <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                App Settings
            </Typography>
            <Box sx={{ mb: 2 }}>
                {appConfig.length === 0 && (
                    <Typography color="warning.main" variant="body2">
                        No settings for this app
                    </Typography>
                )}
                {appConfig.map((config, index) => {
                    if (config.config.type === 'input' || config.config.advanced) {
                        return <Fragment key={config.configKey}></Fragment>;
                    }

                    return (
                        <ModalFormControlComponent
                            key={config.configKey}
                            config={config}
                            onUpdateAppConfig={updateAppConfig}
                            isInvalid={!!errors?.[index]}
                            errorMessage={errors?.[index] || ''}
                        />
                    );
                })}
            </Box>

            <Divider sx={{ my: 4 }} />

            <Card variant="outlined">
                <Accordion>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                            Advanced Settings
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Box>
                            {appConfig.map((config, index) => {
                                if (config.config.type === 'input' || !config.config.advanced) {
                                    return <Fragment key={config.configKey}></Fragment>;
                                }

                                return (
                                    <ModalFormControlComponent
                                        key={config.configKey}
                                        config={config}
                                        onUpdateAppConfig={updateAppConfig}
                                        isInvalid={!!errors?.[index]}
                                        errorMessage={errors?.[index] || ''}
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

export default ProcessEditorAddAppModalSettings;
