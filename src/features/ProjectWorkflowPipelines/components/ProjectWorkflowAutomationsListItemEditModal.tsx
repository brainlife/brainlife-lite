import {
    Box,
    Button,
    FormControl,
    FormErrorMessage,
    Heading,
    Input,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    useToast,
} from '@chakra-ui/react';
import useUpdateProjectGroupById from '@hooks/useUpdatePipelineGroupById';
import { IProjectPipeline, IProjectPipelineGroup } from '@models/Pipeline.model';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function ProjectWorkflowAutomationsListItemEditModal({
    isOpen,
    onClose,
    pipeline,
    pipelineGroup,
}: {
    isOpen: boolean;
    onClose: () => void;
    pipeline: IProjectPipeline;
    pipelineGroup: IProjectPipelineGroup;
}) {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { mutate } = useUpdateProjectGroupById();
    const [name, setName] = useState('');

    useEffect(() => {
        if (!pipelineGroup.name) return;
        setName(pipelineGroup.name);
    }, [pipelineGroup]);

    const handleSave = () => {
        if (!pipeline.items || pipeline.items.length === 0) return;
        if (!projectId) return;

        const updatedPipelineGroup: IProjectPipelineGroup = {
            ...pipelineGroup,
            name,
        };

        mutate(
            {
                projectId,
                pipelineGroup: updatedPipelineGroup,
                pipeline,
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Pipeline name updated',
                        position: 'top-right',
                        isClosable: true,
                    });
                    onClose();
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="md">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>Update Pipeline Name</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <Box>
                        <FormControl isInvalid={!name}>
                            <Heading size="xs" mb="2">
                                Pipeline Name <span style={{ color: 'red' }}>*</span>
                            </Heading>
                            <Input
                                onChange={(e) => setName(e.target.value)}
                                value={name}
                                placeholder="analysis name..."
                            />
                            {<FormErrorMessage>Name cannot be empty</FormErrorMessage>}
                        </FormControl>
                    </Box>
                </ModalBody>

                <ModalFooter display="flex" justifyContent="space-between">
                    <Button colorScheme="red" mr={3} onClick={onClose}>
                        Close
                    </Button>
                    <Button colorScheme="blue" isDisabled={!name} onClick={handleSave}>
                        Save Changes
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default ProjectWorkflowAutomationsListItemEditModal;
