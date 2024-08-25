import { IApp } from '@/models/App.model';
import {
    Box,
    Heading,
    Modal,
    ModalCloseButton,
    ModalContent,
    ModalHeader,
    ModalOverlay,
    Step,
    StepIcon,
    StepIndicator,
    StepNumber,
    Stepper,
    StepSeparator,
    StepStatus,
} from '@chakra-ui/react';
import { useState } from 'react';
import { IAddAppModalConfigureInputs, IAddAppModalConfigureOutputs } from './AddAppModal.types';
import AddAppModalConfigureApp from './AddAppModalConfigureApp';
import AddAppModalSelectApp from './AddAppModalSelectApp';

function AddAppModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [appModalState, setAppModalState] = useState<'SELECT' | 'CONFIGURE'>('SELECT');
    const [selectedApp, setSelectedApp] = useState<IApp>();
    const [config, setConfig] = useState<{
        inputsConfig: IAddAppModalConfigureInputs[];
        outputsConfig: IAddAppModalConfigureOutputs[];
    }>({
        inputsConfig: [],
        outputsConfig: [],
    });

    const handleMoveFromConfig = (arg: {
        inputsConfig: IAddAppModalConfigureInputs[];
        outputsConfig: IAddAppModalConfigureOutputs[];
    }) => {
        setConfig((prev) => ({
            ...prev,
            ...arg,
        }));
    };

    const handleClose = () => {
        setConfig({
            inputsConfig: [],
            outputsConfig: [],
        });
        setAppModalState('SELECT');
        onClose();
    };

    const handleMoveFromSelect = (app: IApp) => {
        setSelectedApp(app);
        setAppModalState('CONFIGURE');
    };

    const handleBackToSelectPhase = () => {
        setAppModalState('SELECT');
        setSelectedApp(undefined);
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} size="full">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader py="2" mx="16">
                    <Box>
                        <Heading mb="1" size="md">
                            Add App to Pipeline
                        </Heading>
                    </Box>
                    <Stepper index={appModalState === 'SELECT' ? 0 : 1} mb="4" mt="2">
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
                </ModalHeader>
                <ModalCloseButton mr="16" color="red" />
                {appModalState === 'SELECT' ? (
                    <AddAppModalSelectApp onNext={handleMoveFromSelect} onClose={handleClose} />
                ) : (
                    <AddAppModalConfigureApp
                        selectedApp={selectedApp as IApp}
                        onBack={() => setAppModalState('SELECT')}
                        onNext={handleMoveFromConfig}
                    />
                )}
            </ModalContent>
        </Modal>
    );
}

export default AddAppModal;
