import type { IConfigureAppConfig } from '@/domains/app/ModalFormControlComponent';
import { IApp } from '@/domains/app/App.model';
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from '@mui/material';
import { FormikProps } from 'formik';
import { ChevronDown as ExpandMoreIcon } from 'lucide-react';
import { Fragment, useCallback } from 'react';
import { IRuleModalConfigureState } from './AddRuleModal.types';
import ModalFormControlComponent from '@/domains/app/ModalFormControlComponent';
import PageSection from '@/components/Layout/PageSection';

function AddRuleModalConfigureSettings({
    selectedApp,
    values,
    setFieldValue,
    errors,
}: FormikProps<IRuleModalConfigureState> & {
    selectedApp: IApp;
}) {
    const updateAppConfig = useCallback(
        (configKey: string, value: IConfigureAppConfig['value']) => {
            if (!values.appConfigs) return;
            const update = [...values.appConfigs];
            const foundIndex = update.findIndex(({ configKey: _configKey }) => _configKey === configKey);
            if (foundIndex < 0) return;
            update[foundIndex] = {
                ...update[foundIndex],
                value,
            };
            void setFieldValue('appConfigs', update);
        },
        [setFieldValue, values.appConfigs]
    );

    return (
        <PageSection>
            <Box sx={{ width: ['100%', '75%'] }}>
                {(values?.appConfigs ?? []).map((config, index) => {
                    const error = errors?.appConfigs?.[index] as string | undefined;

                    // we do this instead of a filter function because we want to maintain correct index references.
                    // we also remove inputs as they are handled in the AddAppModalConfigureAppFormComponentsInputs component
                    if (config.config.type === 'input' || config.config.advanced)
                        return <Fragment key={config.configKey}></Fragment>;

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

            <Box sx={{ my: 2, width: '100%' }}>
                <Accordion variant="paper">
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
                        {(values?.appConfigs ?? []).map((config, index) => {
                            const error = errors.appConfigs?.[index] as string | undefined;

                            // we do this instead of a filter function because we want to maintain correct index references
                            // we also remove inputs as they are handled in the AddAppModalConfigureAppFormComponentsInputs component
                            if (config.config.type === 'input' || !config.config.advanced)
                                return <Fragment key={config.configKey}></Fragment>;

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
                    </AccordionDetails>
                </Accordion>
            </Box>
        </PageSection>
    );
}

export default AddRuleModalConfigureSettings;
