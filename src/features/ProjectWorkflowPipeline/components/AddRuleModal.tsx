import { IApp } from '@/models/App.model';
import {
    Box,
    Heading,
    Modal,
    ModalCloseButton,
    ModalContent,
    ModalHeader,
    ModalOverlay,
    Tab,
    TabList,
    Tabs,
} from '@chakra-ui/react';
import { useCallback, useState } from 'react';
import AddRuleModalConfigureRule from './AddRuleModalConfigureRule';
import AddRuleModalSelectApp from './AddRuleModalSelectApp';

function AddRuleModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [ruleModalState, setRuleModalState] = useState<'SELECT' | 'CONFIGURE'>('SELECT');
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const handleClose = useCallback(() => {
        setRuleModalState('SELECT');
        setSelectedApp(undefined);
        onClose();
    }, [onClose]);

    const handleMoveFromSelect = useCallback((app: IApp) => {
        setSelectedApp(app);
        console.log({ app });
        setRuleModalState('CONFIGURE');
    }, []);

    const handleBackToSelectPhase = () => {
        setRuleModalState('SELECT');
        setSelectedApp(undefined);
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} size="full">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader py="2" mx="16">
                    <Box>
                        <Heading mt="2" size="md">
                            Add App to Pipeline
                        </Heading>
                    </Box>
                    <Tabs index={ruleModalState === 'SELECT' ? 0 : 1} my="4" variant="enclosed">
                        <TabList>
                            <Tab display="flex" justifyContent="flex-start" py={2}>
                                <Heading size="xs" textAlign="start">
                                    1. Select App to use
                                </Heading>
                            </Tab>
                            <Tab display="flex" justifyContent="flex-start" py={2}>
                                <Heading size="xs" textAlign="start">
                                    2. Specify App Configurations
                                </Heading>
                            </Tab>
                        </TabList>
                    </Tabs>
                </ModalHeader>
                <ModalCloseButton mr="16" color="error" />
                {ruleModalState === 'SELECT' ? (
                    <AddRuleModalSelectApp onClose={handleClose} onNext={handleMoveFromSelect} />
                ) : (
                    <AddRuleModalConfigureRule
                        onBack={handleBackToSelectPhase}
                        onClose={handleClose}
                        selectedApp={selectedApp as IApp}
                    />
                )}
            </ModalContent>
        </Modal>
    );
}

export default AddRuleModal;
