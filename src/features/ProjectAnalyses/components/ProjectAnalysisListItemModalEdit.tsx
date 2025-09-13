import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    ModalFooter,
    Button,
    Skeleton,
    Text,
    Box,
    Input,
    FormControl,
    Textarea,
    Heading,
    FormErrorMessage,
    useToast,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import useUpdateTaskById from '@hooks/useUpdateTaskById';
import { useQuery } from '@tanstack/react-query';
import { taskQueries } from '@/hooks/taskQueries';

function ProjectAnalysisListItemModalEdit({
    taskId,
    isOpen,
    onClose,
}: {
    taskId: string | undefined;
    isOpen: boolean;
    onClose: () => void;
}) {
    const { data, isLoading, isError } = useQuery(taskQueries.detail(taskId));
    const toast = useToast();
    const { mutate, isPending } = useUpdateTaskById();
    const [name, setName] = useState(data?.name);
    const [description, setDescription] = useState('');

    useEffect(() => {
        if (data?.name) setName(data.name);
        if (data?.desc) setDescription(data.desc);
    }, [data]);

    const handleSave = () => {
        if (!taskId) return;
        mutate(
            { _id: taskId, name, desc: description },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Analysis updated',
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

    if (isLoading) {
        return (
            <Modal isOpen={isOpen} onClose={onClose}>
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>Edit Analysis Name/Description</ModalHeader>
                    <ModalBody>
                        <Skeleton mb="4" height="30px" />
                        <Skeleton height="30px" />
                    </ModalBody>
                </ModalContent>
            </Modal>
        );
    }

    if (isError) {
        return (
            <Modal isOpen={isOpen} onClose={onClose}>
                <ModalOverlay />
                <ModalContent>
                    <ModalHeader>Edit Analysis Name/Description</ModalHeader>
                    <ModalBody>
                        <Text py="4" color="error">
                            There was an error
                        </Text>
                    </ModalBody>
                </ModalContent>
            </Modal>
        );
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="md">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>Edit Analysis Name/Description</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    {isError && <Text color="error">There was an error</Text>}
                    {!isLoading && !isError && (
                        <Box>
                            <FormControl isInvalid={!name}>
                                <Heading size="xs" mb="2">
                                    Analysis Name <span style={{ color: 'red' }}>*</span>
                                </Heading>
                                <Input
                                    onChange={(e) => setName(e.target.value)}
                                    value={name}
                                    placeholder="analysis name..."
                                />
                                {<FormErrorMessage>Name cannot be empty</FormErrorMessage>}
                            </FormControl>
                            <FormControl mt="4">
                                <Heading size="xs" mb="2">
                                    Analysis Description
                                </Heading>
                                <Textarea
                                    onChange={(e) => setDescription(e.target.value)}
                                    value={description}
                                    placeholder="analysis description..."
                                />
                            </FormControl>
                        </Box>
                    )}
                </ModalBody>

                <ModalFooter display="flex" justifyContent="space-between">
                    <Button colorScheme="red" isDisabled={isPending} mr={3} onClick={onClose}>
                        Close
                    </Button>
                    <Button colorScheme="blue" isDisabled={!name} isLoading={isPending} onClick={handleSave}>
                        Save Changes
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default ProjectAnalysisListItemModalEdit;
