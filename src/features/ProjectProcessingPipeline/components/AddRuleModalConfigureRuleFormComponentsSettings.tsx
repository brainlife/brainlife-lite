import { IConfigureAppConfig } from '@/features/ProjectProcessingPlayground/components/AddAppModal.types';
import AddAppModalConfigureAppFormComponentsConfigs from '@/features/ProjectProcessingPlayground/components/AddAppModalConfigureAppFormComponentsConfigs';
import { IApp } from '@/models/App.model';
import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Card,
    Heading,
} from '@chakra-ui/react';
import { FormikErrors } from 'formik';
import { Fragment } from 'react';
import { IRuleModalConfigureState } from './AddRuleModal.types';

function AddRuleModalConfigureRuleFormComponentsSettings({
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
        <Box height="100%" overflowY="auto" px="2">
            {appConfigs.map((config, index) => {
                const error = errors.appConfigs?.[index] as string | undefined;

                // we do this instead of a filter function because we want to maintain correct index references.
                // we also remove inputs as they are handled in the AddAppModalConfigureAppFormComponentsInputs component
                if (config.config.type === 'input' || config.config.advanced)
                    return <Fragment key={config.configKey}></Fragment>;

                return (
                    <AddAppModalConfigureAppFormComponentsConfigs
                        key={config.configKey}
                        config={config}
                        onUpdateAppConfig={onUpdateAppConfig}
                        isInvalid={!!error}
                        errorMessage={error || ''}
                    />
                );
            })}

            <Card variant="outline">
                <Accordion allowToggle borderColor="transparent">
                    <AccordionItem>
                        <AccordionButton py="2">
                            <Heading fontWeight="bold" size="xs" textTransform="uppercase">
                                Advanced Settings
                            </Heading>
                            <AccordionIcon marginLeft="auto" />
                        </AccordionButton>
                        <AccordionPanel>
                            {appConfigs.map((config, index) => {
                                const error = errors.appConfigs?.[index] as string | undefined;

                                // we do this instead of a filter function because we want to maintain correct index references
                                // we also remove inputs as they are handled in the AddAppModalConfigureAppFormComponentsInputs component
                                if (config.config.type === 'input' || !config.config.advanced)
                                    return <Fragment key={config.configKey}></Fragment>;

                                return (
                                    <AddAppModalConfigureAppFormComponentsConfigs
                                        key={config.configKey}
                                        config={config}
                                        onUpdateAppConfig={onUpdateAppConfig}
                                        isInvalid={!!error}
                                        errorMessage={error || ''}
                                        selectedApp={selectedApp}
                                    />
                                );
                            })}
                        </AccordionPanel>
                    </AccordionItem>
                </Accordion>
            </Card>
        </Box>
    );
}

export default AddRuleModalConfigureRuleFormComponentsSettings;
