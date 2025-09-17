import { IConfigureAppConfig } from '@/features/ProjectPlayground/components/AddAppModal.types';
import AddAppModalConfigureAppFormComponentsConfigsMui from '@/features/ProjectPlayground/components/AddAppModalConfigureAppFormComponentsConfigsMui';
import { IApp } from '@/models/App.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from '@mui/material';
import { FormikErrors } from 'formik';
import { ChevronDown as ExpandMoreIcon } from 'lucide-react';
import { Fragment } from 'react';
import { IRuleModalConfigureState } from './AddRuleModal.types';

function AddRuleModalConfigureRuleFormComponentsSettingsMui({
    appConfigs,
    errors,
    onUpdateAppConfig,
    selectedApp,
}: {
    appConfigs: IConfigureAppConfig[];
    onUpdateAppConfig: (configKey: string, value: IConfigureAppConfig['value']) => void;
    selectedApp: IApp;
    errors: FormikErrors<IRuleModalConfigureState>;
}) {
    return (
        <Box sx={{ height: '100%', overflowY: 'auto', px: 2 }}>
            <Box sx={{ width: ['100%', '50%'] }}>
                {appConfigs.map((config, index) => {
                    const error = errors.appConfigs?.[index] as string | undefined;

                    // we do this instead of a filter function because we want to maintain correct index references.
                    // we also remove inputs as they are handled in the AddAppModalConfigureAppFormComponentsInputs component
                    if (config.config.type === 'input' || config.config.advanced)
                        return <Fragment key={config.configKey}></Fragment>;

                    return (
                        <AddAppModalConfigureAppFormComponentsConfigsMui
                            key={config.configKey}
                            config={config}
                            onUpdateAppConfig={onUpdateAppConfig}
                            isInvalid={!!error}
                            errorMessage={error || ''}
                        />
                    );
                })}
            </Box>

            <Box sx={{ my: 4, width: ['100%', '50%'] }}>
                <Accordion variant="outlined">
                    <AccordionSummary expandIcon={<ExpandMoreIcon size={20} />}>
                        <Typography
                            variant="body2"
                            sx={{
                                fontWeight: 'bold',
                                textTransform: 'uppercase',
                            }}
                        >
                            Advanced Settings
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        {appConfigs.map((config, index) => {
                            const error = errors.appConfigs?.[index] as string | undefined;

                            // we do this instead of a filter function because we want to maintain correct index references
                            // we also remove inputs as they are handled in the AddAppModalConfigureAppFormComponentsInputs component
                            if (config.config.type === 'input' || !config.config.advanced)
                                return <Fragment key={config.configKey}></Fragment>;

                            return (
                                <AddAppModalConfigureAppFormComponentsConfigsMui
                                    key={config.configKey}
                                    config={config}
                                    onUpdateAppConfig={onUpdateAppConfig}
                                    isInvalid={!!error}
                                    errorMessage={error || ''}
                                    selectedApp={selectedApp}
                                />
                            );
                        })}
                    </AccordionDetails>
                </Accordion>
            </Box>
        </Box>
    );
}

export default AddRuleModalConfigureRuleFormComponentsSettingsMui;
