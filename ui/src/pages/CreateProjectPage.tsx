import {
    Box,
    Heading,
    Step,
    StepDescription,
    StepIcon,
    StepIndicator,
    StepNumber,
    StepSeparator,
    StepStatus,
    StepTitle,
    Stepper,
    useSteps,
} from '@chakra-ui/react';
import SelectDataType from '../components/CreateProject/SelectDataType';

function CreateProjectPage() {
    const { activeStep } = useSteps({
        index: 0,
        count: 3,
    });

    return (
        <Box py={5}>
            <Heading mb={4} size="xl" color="primary">
                Create New Project
            </Heading>

            <Box>
                <Stepper colorScheme="darkgreen" color="primary" index={activeStep}>
                    <Step>
                        <StepIndicator>
                            <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                        </StepIndicator>
                        <Box>
                            <StepTitle>Data</StepTitle>
                            <StepDescription>Select the data types you have</StepDescription>
                        </Box>
                        <StepSeparator />
                    </Step>
                    <Step>
                        <StepIndicator>
                            <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                        </StepIndicator>
                        <Box>
                            <StepTitle>Action</StepTitle>
                            <StepDescription>Select the pipeline to use</StepDescription>
                        </Box>
                        <StepSeparator />
                    </Step>
                    <Step>
                        <StepIndicator>
                            <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                        </StepIndicator>
                        <Box>
                            <StepTitle>Data</StepTitle>
                            <StepDescription>Upload your data</StepDescription>
                        </Box>
                    </Step>
                </Stepper>
            </Box>

            <Box>
                <SelectDataType />
            </Box>
        </Box>
    );
}

export default CreateProjectPage;
