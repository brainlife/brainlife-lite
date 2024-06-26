import {
    Alert,
    AlertIcon,
    Box,
    Button,
    Link,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    Text,
    useToast,
} from '@chakra-ui/react';
import { IPublication } from '../../models/Publication.model';
import { useNavigate, useParams } from 'react-router-dom';
import useCreatePublication from '../../hooks/useCreatePublication';

function ProjectPublicationNewFormModal({
    isOpen,
    onClose,
    formValues,
}: {
    isOpen: boolean;
    onClose: (agreed: boolean) => void;
    formValues: IPublication | undefined;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { mutate, isPending } = useCreatePublication();
    const toast = useToast();
    const navigate = useNavigate();

    const handleClose = (ok: boolean) => {
        if (!ok) {
            onClose(false);
            return;
        }

        if (!projectId) return;
        if (!formValues) return;

        mutate(
            { ...formValues, project: projectId },
            {
                onSuccess: (res) => {
                    toast({
                        status: 'success',
                        title: 'Publication created successfully',
                        position: 'top-right',
                        isClosable: true,
                    });
                    navigate(`/projects/${projectId}/publications/${res.data._id}`);
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error creating the publication',
                        position: 'top-right',
                        isClosable: true,
                    });
                    onClose(false);
                },
            }
        );
    };

    return (
        <Modal isOpen={isOpen} onClose={() => handleClose(false)}>
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>Are you sure you want to create a publication?</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <Box>
                        <Text>
                            You are about to create a new publication, which will automatically be assigned a newly
                            generated DOI.
                        </Text>
                        <Text mt="4">
                            Once you create a publication, you can update any part of it as well as add releases{' '}
                            <i>(i.e. associate data objects and group analyses to your publication).</i>
                        </Text>
                        <Alert mt="4" size="sm" status="warning">
                            <AlertIcon />
                            <Text fontSize="sm" fontWeight="bold">
                                Please note: once you create publications or releases, you can only remove them by
                                contacting brainlife support.
                            </Text>
                        </Alert>
                        <Text mt="4">
                            To learn more about publications,{' '}
                            <Link color="blue" href="https://brainlife.io/docs/user/publication/" target="_blank">
                                click here
                            </Link>
                        </Text>
                    </Box>
                </ModalBody>
                <ModalFooter display="flex" justifyContent="space-between">
                    <Button w="180px" colorScheme="red" onClick={() => handleClose(false)}>
                        Cancel
                    </Button>
                    <Button w="180px" colorScheme="green" isLoading={isPending} onClick={() => handleClose(true)}>
                        Create
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default ProjectPublicationNewFormModal;
