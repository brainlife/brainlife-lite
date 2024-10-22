import { IConfigureAppConfig } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.types';
import { IApp } from '@/models/App.model';
import {
    Box,
    Button,
    Heading,
    Link,
    Step,
    StepIcon,
    StepIndicator,
    StepNumber,
    Stepper,
    StepSeparator,
    StepStatus,
    Text,
    useToast,
} from '@chakra-ui/react';
import { FormikProps } from 'formik';
import { useCallback, useState } from 'react';
import { IRuleModalConfigureState } from './AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponentsInputs from './AddRuleModalConfigureRuleFormComponentsInputs';
import AddRuleModalConfigureRuleFormComponentsOutputs from './AddRuleModalConfigureRuleFormComponentsOutputs';
import AddRuleModalConfigureRuleFormComponentsSettings from './AddRuleModalConfigureRuleFormComponentsSettings';

function AddRuleModalConfigureRuleFormComponents({
    onBack,
    handleSubmit,
    setFieldValue,
    isValid,
    values,
    errors,
    selectedApp,
    isLoading,
}: FormikProps<IRuleModalConfigureState> & {
    selectedApp: IApp;
    onBack: () => void;
    isLoading: boolean;
}) {
    const [activeStep, setActiveStep] = useState(0);
    const toast = useToast();

    const handleBack = () => {
        if (activeStep === 0) {
            onBack();
        } else {
            setActiveStep((prev) => prev - 1);
        }
    };

    const handleForward = () => {
        if (activeStep === 2) {
            if (!isValid) {
                toast({
                    title: 'There are some errors in the form. Please check the App Settings page and make sure that everything was inputted correctly',
                    status: 'warning',
                    position: 'top-right',
                    isClosable: true,
                });
            } else {
                handleSubmit();
            }
        } else {
            setActiveStep((prev) => prev + 1);
        }
    };

    const updateAppConfig = useCallback(
        (configKey: string, value: IConfigureAppConfig['value']) => {
            const update = [...values.appConfigs];
            const foundIndex = update.findIndex(({ configKey: _configKey }) => _configKey === configKey);
            if (foundIndex < 0) return;
            update[foundIndex] = {
                ...update[foundIndex],
                value,
            };
            setFieldValue('appConfigs', update);
        },
        [setFieldValue, values.appConfigs]
    );

    return (
        <Box width="100%" flexGrow={1} display="flex" flexDirection="column">
            <Stepper mt="4" index={activeStep}>
                <Step key={0}>
                    <StepIndicator>
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Link onClick={() => setActiveStep(0)}>
                        <Heading size="sm">App Settings</Heading>
                        <Text color="muted" fontSize="sm">
                            Settings configuring how the app should process data
                        </Text>
                    </Link>

                    <StepSeparator />
                </Step>
                <Step key={1}>
                    <StepIndicator>
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Link onClick={() => setActiveStep(1)}>
                        <Heading size="sm">Inputs</Heading>
                        <Text color="muted" fontSize="sm">
                            Configure and filter data that the app takes as input
                        </Text>
                    </Link>

                    <StepSeparator />
                </Step>
                <Step key={2}>
                    <StepIndicator>
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Link onClick={() => setActiveStep(2)}>
                        <Heading size="sm">Outputs</Heading>
                        <Text color="muted" fontSize="sm">
                            Archive generated data
                        </Text>
                    </Link>

                    <StepSeparator />
                </Step>
            </Stepper>

            <Box flexGrow="1" mb="10" px="1">
                {activeStep === 0 ? (
                    <Box my="4" w={{ base: '100%', md: '50%' }}>
                        <AddRuleModalConfigureRuleFormComponentsSettings
                            onUpdateAppConfig={updateAppConfig}
                            selectedApp={selectedApp}
                            appConfigs={values.appConfigs}
                            errors={errors}
                        />
                    </Box>
                ) : activeStep === 1 ? (
                    <Box my="4">
                        <AddRuleModalConfigureRuleFormComponentsInputs
                            inputs={values.ruleInputSettings}
                            sessionFilter={values.globalInputSessionFilter}
                            subjectFilter={values.globalInputSubjectFilter}
                            setFieldValue={setFieldValue}
                        />
                    </Box>
                ) : (
                    <Box my="4">
                        <AddRuleModalConfigureRuleFormComponentsOutputs
                            outputs={values.ruleOutputSettings}
                            setFieldValue={setFieldValue}
                        />
                    </Box>
                )}
            </Box>

            <Box
                justifyContent="space-between"
                display="flex"
                my="0"
                py="4"
                position="sticky"
                bottom="0"
                bgColor="currBgColor"
            >
                <Button width="180px" colorScheme="red" onClick={handleBack}>
                    {activeStep === 0 ? 'Back to Select App' : 'Back'}
                </Button>
                <Button isLoading={isLoading} width="180px" colorScheme="primary" onClick={handleForward}>
                    {activeStep === 2 ? 'Create Rule' : 'Next'}
                </Button>
            </Box>
        </Box>
    );
}

export default AddRuleModalConfigureRuleFormComponents;
