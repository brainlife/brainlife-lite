import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import ModalFormControlComponent from '@/domains/app/ModalFormControlComponent';
import type { IConfigureAppConfig } from '@/domains/app/App.model';
import { IApp } from '@/domains/app/App.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from '@mui/material';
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
        <EditFormSection
            title="App Settings"
            description="Configure the parameters this app will run with."
            showDivider={false}
        >
            <PageSection>
                <Box>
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

                <Box sx={{ my: 2, width: '100%' }}>
                    <Accordion variant="paper">
                        <AccordionSummary expandIcon={<ExpandMoreIcon size={20} />}>
                            <Typography variant="body2" sx={{ fontWeight: 'bold', textTransform: 'uppercase' }}>
                                Advanced Settings
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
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
                        </AccordionDetails>
                    </Accordion>
                </Box>
            </PageSection>
        </EditFormSection>
    );
}

export default ProcessEditorAddAppModalSettings;
