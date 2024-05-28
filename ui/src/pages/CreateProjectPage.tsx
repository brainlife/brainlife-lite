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
    Text,
    Toast,
    useToast,
} from '@chakra-ui/react';
import { useState } from 'react';
import SelectAction from '../components/CreateProject/SelectAction';
import SelectDataTypes from '../components/CreateProject/SelectDataTypes';
import UploadData from '../components/CreateProject/UploadData';
import { IDataType } from '../hooks/useGetDataTypes';
import { useNavigate } from 'react-router-dom';
import AppRoutesStyles from '../AppRoutes.styles';
import ProjectDetailsForm from '../components/CreateProject/ProjectDetailsForm';

function CreateProjectPage() {
    // first step
    const [selectedDatatypes, setSelectedDatatypes] = useState<IDataType[]>([]);
    const navigate = useNavigate();
    const toast = useToast();

    const { activeStep, setActiveStep } = useSteps({
        index: 0,
        count: 3,
    });

    const handleSelectDataTypesAndNext = (datatypes: IDataType[]) => {
        setSelectedDatatypes(datatypes);
        setActiveStep((x) => x + 1);
    };

    const handleSelectPipelineAndNext = () => {
        navigate('/projects');
        toast({
            title: 'Project created',
            isClosable: true,
            position: 'bottom-right',
            status: 'success',
        });
    };

    const handleComplete = () => {
        navigate('/projects');
    };

    return (
        <Box mt="6" margin={AppRoutesStyles.margin}>
            <Box mb={8}>
                <Stepper colorScheme="primary" color="primary" index={activeStep}>
                    <Step>
                        <StepIndicator>
                            <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                        </StepIndicator>
                        <Box>
                            <StepTitle>Details</StepTitle>
                            <Box>
                                <Text fontSize="xs">Enter name, description, and access</Text>
                            </Box>
                            {/* {selectedDatatypes.length === 0 ? (
                                    <>Select datatypes of the data you are working with</>
                                ) : (
                                    <>
                                        {selectedDatatypes.map((datatype) => (
                                            <Badge colorScheme="primary" mr={1} mb={1} key={datatype._id}>
                                                {datatype.name}
                                            </Badge>
                                        ))}
                                    </>
                                )} */}
                        </Box>
                        <StepSeparator />
                    </Step>
                    <Step>
                        <StepIndicator>
                            <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                        </StepIndicator>
                        <Box>
                            <StepTitle>Upload</StepTitle>
                            <Box>
                                <Text fontSize="xs" color="primary">
                                    1. Select upload method
                                </Text>
                                <Text fontSize="xs" color="gray">
                                    2. Select data to upload
                                </Text>
                                <Text fontSize="xs" color="gray">
                                    3. Upload data to project
                                </Text>
                            </Box>
                        </Box>
                        <StepSeparator />
                    </Step>
                    <Step>
                        <StepIndicator>
                            <StepStatus complete={<StepIcon />} incomplete={<StepNumber />} active={<StepNumber />} />
                        </StepIndicator>
                        <Box>
                            <StepTitle>Action</StepTitle>
                            <Box>
                                <Text fontSize="xs">Select the pipeline to use</Text>
                            </Box>
                        </Box>
                    </Step>
                </Stepper>
            </Box>
            {activeStep === 0 && (
                <Box>
                    <ProjectDetailsForm onNext={() => setActiveStep((x) => x + 1)} />
                </Box>
            )}
            {activeStep === 1 && (
                <Box>
                    <UploadData
                        onPrevious={() => setActiveStep((x) => x - 1)}
                        onNext={() => setActiveStep((x) => x + 1)}
                    />
                </Box>
            )}
            {activeStep === 2 && (
                <Box>
                    <SelectAction onPrevious={() => setActiveStep((x) => x - 1)} onNext={handleSelectPipelineAndNext} />
                    {/* <SelectDataTypes selectedDatatypes={selectedDatatypes} onNext={handleSelectDataTypesAndNext} /> */}
                </Box>
            )}
        </Box>
    );
}

export default CreateProjectPage;
