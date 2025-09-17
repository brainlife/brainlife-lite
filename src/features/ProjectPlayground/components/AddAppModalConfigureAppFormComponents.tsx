import {
    Accordion,
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Box,
    Button,
    Card,
    Heading,
    Stack,
    StackDivider,
    Text,
    useToast,
} from '@chakra-ui/react';
import { FormikProps } from 'formik';
import { Fragment, useCallback } from 'react';
import { IAddAppModalConfigureInput, IAddAppModalConfigureOutput, IConfigureAppConfig } from './AddAppModal.types';
import AddAppModalConfigureAppFormComponentsConfigs from './AddAppModalConfigureAppFormComponentsConfigs';
import AddAppModalConfigureAppFormComponentsInputs from './AddAppModalConfigureAppFormComponentsInputs';
import AddAppModalConfigureAppFormComponentsOutputs from './AddAppModalConfigureAppFormComponentsOutputs';
import { IApp } from '@/models/App.model';
import { ITaskData } from '../../ProjectPlayground/components/ProjectProcessingPlayground.types';

function AddAppModalConfigureAppFormComponents({
    setFieldValue,
    values,
    errors,
    isValid,
    selectedApp,
    onBack,
    handleSubmit,
    isLoading,
}: FormikProps<{
    inputsConfig: IAddAppModalConfigureInput[];
    appConfig: IConfigureAppConfig[];
    outputsConfig: IAddAppModalConfigureOutput;
}> & { selectedApp: IApp; onBack: () => void; isLoading: boolean }) {
    const toast = useToast();

    const updateInputConfiguration = useCallback(
        (inputId: string, selectedTaskData: ITaskData[]) => {
            const update = [...values.inputsConfig];
            const foundIndex = update.findIndex(({ input }) => input.id === inputId);
            if (foundIndex < 0) return;

            update[foundIndex] = {
                ...update[foundIndex],
                selectedTaskData: selectedTaskData,
            };

            setFieldValue('inputsConfig', update);
        },
        [setFieldValue, values.inputsConfig]
    );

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
        [setFieldValue, values.appConfig]
    );

    const handleUpdateOutputConfiguration = (config: Partial<IAddAppModalConfigureOutput>) => {
        setFieldValue('outputsConfig', {
            ...values.outputsConfig,
            ...config,
        });
    };

    return (
        <form onSubmit={handleSubmit}>
            <Stack divider={<StackDivider />} spacing="4" mt="4" mb="10" mx="1" flexGrow={1}>
                <Box w={{ base: '100%', md: '50%' }}>
                    <Heading color="primary" size="md" textTransform="uppercase">
                        Select Inputs
                    </Heading>
                    <Box>
                        {values.inputsConfig.length === 0 && (
                            <Text color="warning" fontSize="sm">
                                This app does not take any inputs
                            </Text>
                        )}
                        {values.inputsConfig.map((inputConfigObj, index) => {
                            const error = errors.inputsConfig?.[index] as string | undefined;
                            return (
                                <AddAppModalConfigureAppFormComponentsInputs
                                    key={inputConfigObj?.input?._id}
                                    onUpdateInputConfiguration={updateInputConfiguration}
                                    configureInput={inputConfigObj}
                                    isInvalid={!!error}
                                    errorMessage={error || ''}
                                />
                            );
                        })}
                    </Box>
                </Box>
                <Box w={{ base: '100%', md: '50%' }}>
                    <Heading size="md" textTransform="uppercase" mb="2" color="primary">
                        App Settings
                    </Heading>
                    <Box mb="4">
                        {values.appConfig.length === 0 && (
                            <Text color="warning" fontSize="sm">
                                No settings for this app
                            </Text>
                        )}
                        {values.appConfig.map((config, index) => {
                            const error = errors.appConfig?.[index] as string | undefined;

                            // we do this instead of a filter function because we want to maintain correct index references.
                            // we also remove inputs as they are handled in the AddAppModalConfigureAppFormComponentsInputs component
                            if (config.config.type === 'input' || config.config.advanced)
                                return <Fragment key={config.configKey}></Fragment>;

                            return (
                                <AddAppModalConfigureAppFormComponentsConfigs
                                    key={config.configKey}
                                    config={config}
                                    onUpdateAppConfig={updateAppConfig}
                                    isInvalid={!!error}
                                    errorMessage={error || ''}
                                />
                            );
                        })}
                    </Box>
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
                                    {values.appConfig.map((config, index) => {
                                        const error = errors.appConfig?.[index] as string | undefined;

                                        // we do this instead of a filter function because we want to maintain correct index references
                                        // we also remove inputs as they are handled in the AddAppModalConfigureAppFormComponentsInputs component
                                        if (config.config.type === 'input' || !config.config.advanced)
                                            return <Fragment key={config.configKey}></Fragment>;

                                        return (
                                            <AddAppModalConfigureAppFormComponentsConfigs
                                                key={config.configKey}
                                                config={config}
                                                onUpdateAppConfig={updateAppConfig}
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
                <Box w={{ base: '100%', md: '50%' }}>
                    <Heading size="md" textTransform="uppercase" mb="2" color="primary">
                        Output Settings
                    </Heading>
                    {selectedApp.outputs.length > 0 ? (
                        <Box mb="4">
                            <AddAppModalConfigureAppFormComponentsOutputs
                                onUpdateOutputConfiguration={handleUpdateOutputConfiguration}
                                outputConfigs={values.outputsConfig}
                            />
                        </Box>
                    ) : (
                        <Text color="warning" fontSize="sm">
                            This app does not produce any outputs
                        </Text>
                    )}
                </Box>
            </Stack>
            <Box
                justifyContent="space-between"
                alignItems="flex-end"
                display="flex"
                my="0"
                py="4"
                position="sticky"
                bottom="0"
                bgColor="currBgColor"
            >
                <Button w="120px" colorScheme="red" onClick={onBack}>
                    Back
                </Button>
                <Button
                    type="submit"
                    isLoading={isLoading}
                    colorScheme="primary"
                    onClick={() => {
                        if (!isValid) {
                            toast({
                                title: 'There are some errors in the form. Please go back and check that you have inputted everything correctly.',
                                status: 'warning',
                                position: 'top-right',
                                isClosable: true,
                            });
                        }
                    }}
                >
                    Add app to Playground
                </Button>
            </Box>
        </form>
    );
}

export default AddAppModalConfigureAppFormComponents;
