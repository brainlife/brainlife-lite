import { IApp } from '@/models/App.model';
import {
    Box,
    Button,
    Heading,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    Step,
    StepIcon,
    StepIndicator,
    StepNumber,
    Stepper,
    StepSeparator,
    StepStatus,
    Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import AddAppModalConfigureApp from './AddAppModalConfigureApp';
import AddAppModalSelectApp from './AddAppModalSelectApp';

function AddAppModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [appModalState, setAppModalState] = useState<'SELECT' | 'CONFIGURE'>('SELECT');
    const [selectedApp, setSelectedApp] = useState<IApp>();
    const [inputsConfig, setInputsConfig] = useState<{ input: IApp['outputs'][0]; selectedDatasetIds: string[] }[]>([]);
    const [outputsConfig, setOutputsConfig] = useState<{ output: IApp['outputs'][0]; selectedDatasetIds: string[] }[]>(
        []
    );

    const handleUpdateInputsConfig = (selectedDatasetIds: string[]) => {
        set;
    };
    const handleUpdateOutputsConfig = (selectedDatasetIds: string) => {};

    const handleBackToSelectPhase = () => {
        setAppModalState('SELECT');
        setSelectedApp(undefined);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader py="2" mx="16">
                    <Box>
                        <Heading mb="1" size="md">
                            Add App to Pipeline
                        </Heading>
                    </Box>
                </ModalHeader>
                <ModalCloseButton mr="16" />
                <ModalBody py="0" mb="0" mx="16">
                    <Stepper index={appModalState === 'SELECT' ? 0 : 1} mb="4">
                        <Step key={0}>
                            <StepIndicator>
                                <StepStatus
                                    complete={<StepIcon />}
                                    incomplete={<StepNumber />}
                                    active={<StepNumber />}
                                />
                            </StepIndicator>
                            <Box>
                                <Heading size="xs" color={appModalState === 'SELECT' ? 'primary' : ''}>
                                    Select App
                                </Heading>
                            </Box>
                            <StepSeparator />
                        </Step>
                        <Step key={1}>
                            <StepIndicator>
                                <StepStatus
                                    complete={<StepIcon />}
                                    incomplete={<StepNumber />}
                                    active={<StepNumber />}
                                />
                            </StepIndicator>
                            <Box>
                                <Heading size="xs" color={appModalState === 'CONFIGURE' ? 'primary' : ''}>
                                    Configure App
                                </Heading>
                            </Box>
                            <StepSeparator />
                        </Step>
                        <Step>
                            <StepIndicator>
                                <StepStatus
                                    complete={<StepIcon />}
                                    incomplete={<StepNumber />}
                                    active={<StepNumber />}
                                />
                            </StepIndicator>
                            <Box>
                                <Heading size="xs">Submit</Heading>
                            </Box>
                        </Step>
                    </Stepper>

                    {appModalState === 'SELECT' ? (
                        <AddAppModalSelectApp onAppSelected={setSelectedApp} />
                    ) : (
                        <AddAppModalConfigureApp
                            selectedApp={selectedApp as IApp}
                            inputsConfig={inputsConfig}
                            outputsConfig={outputsConfig}
                            onInputsConfigured={setInputsConfig}
                            onOutputsConfigured={setOutputsConfig}
                        />
                    )}
                </ModalBody>

                <ModalFooter
                    justifyContent="space-between"
                    alignItems="flex-end"
                    display="flex"
                    my="0"
                    pb="4"
                    pt="0"
                    position="sticky"
                    bottom="0"
                    bgColor="currBgColor"
                    mx="16"
                >
                    {appModalState === 'SELECT' ? (
                        <>
                            <Button w="120px" colorScheme="red" onClick={onClose}>
                                Cancel
                            </Button>
                            <Text fontSize="xs" color="muted" fontWeight="normal" mx="8">
                                Use the table to select the app you want to add. You can group and filter by different
                                fields. <b>Only apps compatible with data in this pipeline will be available.</b>
                            </Text>
                            <Button
                                w="140px"
                                onClick={() => setAppModalState('CONFIGURE')}
                                colorScheme="primary"
                                isDisabled={selectedApp === undefined}
                            >
                                Select App
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button colorScheme="red" w="120px" onClick={handleBackToSelectPhase}>
                                Back
                            </Button>
                            <Button colorScheme="primary" w="140px">
                                Add to pipeline
                            </Button>
                        </>
                    )}
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default AddAppModal;
