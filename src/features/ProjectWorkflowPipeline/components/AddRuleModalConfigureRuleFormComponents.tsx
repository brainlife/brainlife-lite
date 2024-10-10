import { IConfigureAppConfig } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.types';
import { IApp } from '@/models/App.model';
import {
    Box,
    Button,
    Heading,
    Step,
    StepIcon,
    StepIndicator,
    StepNumber,
    Stepper,
    StepSeparator,
    StepStatus,
    Text,
} from '@chakra-ui/react';
import { FormikProps } from 'formik';
import { useCallback, useState } from 'react';
import { IRuleInputControl, IRuleOutputControl } from './AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponentsInputs from './AddRuleModalConfigureRuleFormComponentsInputs';
import AddRuleModalConfigureRuleFormComponentsOutputs from './AddRuleModalConfigureRuleFormComponentsOutputs';
import AddRuleModalConfigureRuleFormComponentsAppConfigs from './AddRuleModalConfigureRuleFormComponentsSettings';

function AddRuleModalConfigureRuleFormComponents({
    onBack,
    handleSubmit,
    setFieldValue,
    values,
    errors,
    selectedApp,
}: FormikProps<{
    globalInputSubjectFilter: string | undefined;
    globalInputSessionFilter: string | undefined;
    appConfigs: IConfigureAppConfig[];
    ruleInputSettings: {
        input: IApp['inputs'][0];
        value: IRuleInputControl;
    }[];
    ruleOutputSettings: {
        output: IApp['outputs'][0];
        value: IRuleOutputControl;
    }[];
}> & { selectedApp: IApp; onBack: () => void; isLoading: boolean }) {
    const [activeStep, setActiveStep] = useState(0);

    const handleBack = () => {
        if (activeStep === 0) {
            onBack();
        } else {
            setActiveStep((prev) => prev - 1);
        }
    };

    const handleForward = () => {
        if (activeStep === 2) {
            handleSubmit();
        } else {
            setActiveStep((prev) => prev + 1);
        }
    };

    const updateInputSubjectFilter = useCallback(
        (value: string) => {
            setFieldValue('globalInputSubjectFilter', value);
        },
        [setFieldValue]
    );

    const updateInputSessionFilter = useCallback(
        (value: string) => {
            setFieldValue('globalInputSessionFilter', value);
        },
        [setFieldValue]
    );

    const updateInputConfiguration = useCallback(
        (inputId: string, value: IRuleInputControl) => {
            const update = [...values.ruleInputSettings];
            const foundIndex = update.findIndex(({ input }) => input.id === inputId);
            if (foundIndex < 0) return;

            update[foundIndex] = {
                ...update[foundIndex],
                value: {
                    ...update[foundIndex],
                    ...value,
                },
            };

            setFieldValue('ruleInputSettings', update);
        },
        [setFieldValue, values.ruleInputSettings]
    );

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
        <Box>
            <Stepper my="6" index={activeStep}>
                <Step key={0}>
                    <StepIndicator>
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Heading size="sm">App Settings</Heading>
                        <Text color="muted" fontSize="sm">
                            Settings configuring how the app should process data
                        </Text>
                    </Box>

                    <StepSeparator />
                </Step>
                <Step key={1}>
                    <StepIndicator>
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Heading size="sm">Inputs</Heading>
                        <Text color="muted" fontSize="sm">
                            Configure and filter data that the app takes as input
                        </Text>
                    </Box>

                    <StepSeparator />
                </Step>
                <Step key={2}>
                    <StepIndicator>
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Heading size="sm">Outputs</Heading>
                        <Text color="muted" fontSize="sm">
                            Archive generated data
                        </Text>
                    </Box>

                    <StepSeparator />
                </Step>
            </Stepper>

            {activeStep === 0 ? (
                <Box my="4">
                    <AddRuleModalConfigureRuleFormComponentsAppConfigs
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
                        onUpdateGlobalSubjectFilter={updateInputSubjectFilter}
                        onUpdateGlobalSessionFilter={updateInputSessionFilter}
                        onUpdateInput={updateInputConfiguration}
                    />
                </Box>
            ) : (
                <Box my="4">
                    <AddRuleModalConfigureRuleFormComponentsOutputs />
                </Box>
            )}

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
                    Back
                </Button>
                <Button width="180px" colorScheme="primary" onClick={handleForward}>
                    Next
                </Button>
            </Box>
        </Box>
    );
}

export default AddRuleModalConfigureRuleFormComponents;
