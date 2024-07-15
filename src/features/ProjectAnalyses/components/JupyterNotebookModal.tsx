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
    Text,
} from '@chakra-ui/react';
import { useMemo } from 'react';
import useGetTaskById from '@hooks/useGetTaskById';
import useGetTaskContainerJSONFile from '@hooks/useGetTaskContainerJSONFile';
import JupyterNotebookIframe from '@features/ProjectAnalyses/components/JupyterNotebookIframe';

function JupyterNotebookModal({
    taskId,
    isOpen,
    onClose,
    onCloseAndDeactivateNotebook,
}: {
    taskId: string | undefined;
    isOpen: boolean;
    onClose: () => void;
    onCloseAndDeactivateNotebook: () => void;
}) {
    const { data, isLoading: getTaskIsLoading } = useGetTaskById(taskId);
    const { data: containerJSON, isLoading: containerJSONLoading } = useGetTaskContainerJSONFile(taskId);

    const iframeURL = useMemo(() => {
        if (!containerJSON?.port) return undefined;
        return `https://brainlife.io/ipython/${containerJSON.port}/lab?token=${containerJSON.token}`;
    }, [containerJSON]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader py="2">
                    <Box>
                        <Heading mb="1" size="md">
                            {data?.name}
                        </Heading>
                        <Text fontSize="md" color="muted">
                            {data?.desc}
                        </Text>
                    </Box>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody display="flex">
                    <Box alignSelf="stretch" w="100%">
                        <JupyterNotebookIframe
                            isLoading={getTaskIsLoading || containerJSONLoading || !iframeURL}
                            srcURL={iframeURL}
                        />
                    </Box>
                </ModalBody>

                <ModalFooter justifyContent="start">
                    <Button w="300px" colorScheme="red" mr={3} onClick={onClose}>
                        Close
                    </Button>
                    <Button w="300px" colorScheme="red" mr={3} onClick={onCloseAndDeactivateNotebook}>
                        Close Page and Deactivate Notebook
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default JupyterNotebookModal;
