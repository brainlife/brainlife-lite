import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    ModalFooter,
    Button,
    Box,
    Heading,
    Text,
    Spinner,
} from '@chakra-ui/react';
import useGetTaskById from '../../hooks/useGetTaskById';
import { ITask } from '../../models/Analysis.model';
import { useEffect } from 'react';

function JupyterNotebook({
    analysis,
    isOpen,
    onClose,
}: {
    analysis: ITask | undefined;
    isOpen: boolean;
    onClose: () => void;
}) {
    const { data } = useGetTaskById(analysis?._id);

    useEffect(() => {
        if (!analysis || !data) return;
    }, [analysis, data]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>
                    <Box>
                        <Heading mb="1" size="sm">
                            {data?.name}
                        </Heading>
                        <Text fontSize="sm" color="muted">
                            {data?.desc}
                        </Text>
                    </Box>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <Box>
                        <Spinner size="xl" color="blue" />
                    </Box>
                </ModalBody>

                <ModalFooter justifyContent="start">
                    <Button w="300px" colorScheme="red" mr={3} onClick={onClose}>
                        Close page
                    </Button>
                    <Button w="300px" colorScheme="red" mr={3} onClick={onClose}>
                        Close Page and Shutdown Notebook
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default JupyterNotebook;
