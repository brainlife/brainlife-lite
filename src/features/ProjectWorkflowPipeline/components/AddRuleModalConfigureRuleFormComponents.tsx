import {
    IAddAppModalConfigureInput,
    IAddAppModalConfigureOutput,
    IConfigureAppConfig,
} from '@/features/ProjectWorkflowPlayground/components/AddAppModal.types';
import { IApp } from '@/models/App.model';
import {
    Stepper,
    Step,
    StepIndicator,
    StepStatus,
    StepIcon,
    StepNumber,
    StepSeparator,
    Box,
    Heading,
    Button,
} from '@chakra-ui/react';
import { FormikProps } from 'formik';
import { useState } from 'react';
import AddRuleModalConfigureRuleFormComponentsInputs from './AddRuleModalConfigureRuleFormComponentsInputs';
import AddRuleModalConfigureRuleFormComponentsOutputs from './AddRuleModalConfigureRuleFormComponentsOutputs';
import AddRuleModalConfigureRuleFormComponentsSettings from './AddRuleModalConfigureRuleFormComponentsSettings';

function AddRuleModalConfigureRuleFormComponents({
    setFieldValue,
    values,
    errors,
    isValid,
    selectedApp,
    onBack,
    handleSubmit,
    isLoading,
}: FormikProps<{
    appSettings;
    ruleInputSettings;
    ruleOutputSettings;
}> & { selectedApp: IApp; onBack: () => void; isLoading: boolean }) {
    const [activeStep, setActiveStep] = useState(0);

    const handleBack = () => {};

    const handleForward = () => {};

    return (
        <Box>
            <Stepper my="4" index={activeStep}>
                <Step key={0}>
                    <StepIndicator>
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Heading size="sm">App Settings</Heading>
                    </Box>

                    <StepSeparator />
                </Step>
                <Step key={1}>
                    <StepIndicator>
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Heading size="sm">Inputs</Heading>
                    </Box>

                    <StepSeparator />
                </Step>
                <Step key={2}>
                    <StepIndicator>
                        <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                    </StepIndicator>

                    <Box>
                        <Heading size="sm">Outputs</Heading>
                    </Box>

                    <StepSeparator />
                </Step>
            </Stepper>

            {activeStep === 0 ? (
                <AddRuleModalConfigureRuleFormComponentsSettings />
            ) : activeStep === 1 ? (
                <AddRuleModalConfigureRuleFormComponentsInputs />
            ) : (
                <AddRuleModalConfigureRuleFormComponentsOutputs />
            )}

            <Box position="sticky" bottom="0" display="flex" justifyContent="space-between">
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
