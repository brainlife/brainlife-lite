import {
    Box,
    Button,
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
    StepSeparator,
    StepStatus,
    StepTitle,
    Stepper,
} from '@chakra-ui/react';

function ProjectPreprocessAutomationFlowchartModalAddApp({
    isOpen,
    onClose,
}: {
    isOpen: boolean;
    onClose: () => void;
}) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} size="xl">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>Add App to Automation</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <Box>
                        <Stepper index={0} orientation="horizontal">
                            <Step>
                                <StepIndicator>
                                    <StepStatus
                                        complete={<StepIcon />}
                                        incomplete={<StepNumber />}
                                        active={<StepNumber />}
                                    />
                                </StepIndicator>

                                <Box>
                                    <StepTitle>Configurations</StepTitle>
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
                                    <StepTitle>Inputs</StepTitle>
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
                                    <StepTitle>Outputs</StepTitle>
                                </Box>
                                <StepSeparator />
                            </Step>
                        </Stepper>
                    </Box>
                </ModalBody>

                <ModalFooter>
                    <Button onClick={onClose}>Close</Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default ProjectPreprocessAutomationFlowchartModalAddApp;
