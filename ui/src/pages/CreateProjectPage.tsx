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
import SelectDataTypes from '../components/CreateProject/SelectDataTypes';
import { IDataType } from '../hooks/useGetDataTypes';
import { useState } from 'react';
import SelectAction from '../components/CreateProject/SelectAction';

function CreateProjectPage() {
    const [selectedDatatypes, setSelectedDatatypes] = useState<IDataType[]>([]);

    const { activeStep, setActiveStep } = useSteps({
        index: 0,
        count: 3,
    });

    const handleSelectDataTypesAndNext = (datatypes: IDataType[]) => {
        setSelectedDatatypes(datatypes);
        setActiveStep((x) => x + 1);
    };

    return (
        <Box py={5}>
            <Heading mb={4} size="xl" color="primary">
                Create New Project
            </Heading>

            <Box>
                <Stepper colorScheme="primary" color="primary" index={activeStep}>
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
            {activeStep === 0 && (
                <Box>
                    <SelectDataTypes selectedDatatypes={selectedDatatypes} onNext={handleSelectDataTypesAndNext} />
                </Box>
            )}
            {activeStep === 1 && (
                <Box>
                    <SelectAction onPrevious={() => setActiveStep((x) => x - 1)} />
                </Box>
            )}
        </Box>
    );
}

export default CreateProjectPage;
