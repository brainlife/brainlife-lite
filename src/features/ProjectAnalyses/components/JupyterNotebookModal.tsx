import { taskFileQueries } from '@/hooks/taskFileQueries';
import { taskQueries } from '@/hooks/taskQueries';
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
import JupyterNotebookIframe from '@features/ProjectAnalyses/components/JupyterNotebookIframe';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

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
    const { data, isLoading: getTaskIsLoading } = useQuery(taskQueries.detail(taskId));
    const { data: containerJSON, isLoading: containerJSONLoading } = useQuery(
        taskFileQueries.download(taskId, 'container.json')
    );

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
