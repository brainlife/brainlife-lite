import {
    Badge,
    Box,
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
import { useState } from 'react';
import SelectAction from '../components/CreateProject/SelectAction';
import SelectDataTypes from '../components/CreateProject/SelectDataTypes';
import UploadData from '../components/CreateProject/UploadData';
import { IDataType } from '../hooks/useGetDataTypes';
import { useNavigate } from 'react-router-dom';

function CreateProjectPage() {
    // first step
    const [selectedDatatypes, setSelectedDatatypes] = useState<IDataType[]>([]);
    const navigate = useNavigate();

    const { activeStep, setActiveStep } = useSteps({
        index: 0,
        count: 3,
    });

    const handleSelectDataTypesAndNext = (datatypes: IDataType[]) => {
        setSelectedDatatypes(datatypes);
        setActiveStep((x) => x + 1);
    };

    const handleSelectPipelineAndNext = () => {
        setActiveStep((x) => x + 1);
    };

    const handleComplete = () => {
        navigate('/projects');
    };

    return (
        <Box mt="6">
            <Box mb={8}>
                <Stepper colorScheme="primary" color="primary" index={activeStep}>
                    <Step>
                        <StepIndicator>
                            <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                        </StepIndicator>
                        <Box>
                            <StepTitle>Datatypes</StepTitle>
                            <StepDescription>
                                {selectedDatatypes.length === 0 ? (
                                    <>Select datatypes of the data you are working with</>
                                ) : (
                                    <>
                                        {selectedDatatypes.map((datatype) => (
                                            <Badge colorScheme="primary" mr={1} mb={1} key={datatype._id}>
                                                {datatype.name}
                                            </Badge>
                                        ))}
                                    </>
                                )}
                            </StepDescription>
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
                            <StepTitle>Upload</StepTitle>
                            <StepDescription>Upload your data to brainlife for processing</StepDescription>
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
                    <SelectAction onPrevious={() => setActiveStep((x) => x - 1)} onNext={handleSelectPipelineAndNext} />
                </Box>
            )}
            {activeStep === 2 && (
                <Box>
                    <UploadData onPrevious={() => setActiveStep((x) => x - 1)} onNext={handleComplete} />
                </Box>
            )}
        </Box>
    );
}

export default CreateProjectPage;
