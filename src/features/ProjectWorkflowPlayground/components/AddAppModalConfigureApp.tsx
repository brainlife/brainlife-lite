import ExpandableText from '@/components/ExpandableText';
import { IApp } from '@/models/App.model';
import { Box, Heading, ModalBody, Text } from '@chakra-ui/react';
import AddAppModalConfigureAppForm from './AddAppModalConfigureAppForm';
import DisplayAppInputsOutputs from '../../../components/DisplayAppInputsOutputs';

function AddAppModalConfigureApp({
    selectedApp,
    onBack,
    onClose,
}: {
    onBack: () => void;
    selectedApp: IApp;
    onClose: () => void;
}) {
    return (
        <ModalBody py="0" mb="0" mx="16">
            <Box>
                <Box>
                    <Heading size="md">{selectedApp?.name}</Heading>
                    <ExpandableText
                        text={
                            <Text mt="1" fontSize="xs" color="muted">
                                {selectedApp?.desc}
                            </Text>
                        }
                        noOfLines={2}
                    />
                    <Box bgColor="gray.100" borderRadius="sm" mt="2" p="2">
                        <DisplayAppInputsOutputs app={selectedApp} />
                    </Box>
                </Box>

                <AddAppModalConfigureAppForm selectedApp={selectedApp} onBack={onBack} onClose={onClose} />
            </Box>
        </ModalBody>
    );
}

export default AddAppModalConfigureApp;
