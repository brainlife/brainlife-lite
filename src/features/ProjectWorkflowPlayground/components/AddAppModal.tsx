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
import AddAppModalConfigureApp from './AddAppModalConfigureApp';
import AddAppModalSelectApp from './AddAppModalSelectApp';

function AddAppModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [appModalState, setAppModalState] = useState<'SELECT' | 'CONFIGURE'>('SELECT');
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const handleClose = useCallback(() => {
        setAppModalState('SELECT');
        setSelectedApp(undefined);
        onClose();
    }, [onClose]);

    const handleMoveFromSelect = useCallback((app: IApp) => {
        setSelectedApp(app);
        console.log({ app });
        setAppModalState('CONFIGURE');
    }, []);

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
                        <Heading mt="2" size="md">
                            Add App to Playground
                        </Heading>
                    </Box>
                    <Tabs index={appModalState === 'SELECT' ? 0 : 1} my="4" variant="enclosed">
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
                <ModalCloseButton mr="16" color="red" />
                {appModalState === 'SELECT' ? (
                    <AddAppModalSelectApp onNext={handleMoveFromSelect} onClose={handleClose} />
                ) : (
                    <AddAppModalConfigureApp
                        selectedApp={selectedApp as IApp}
                        onBack={handleBackToSelectPhase}
                        onClose={handleClose}
                    />
                )}
            </ModalContent>
        </Modal>
    );
}

export default AddAppModal;
