import {
    Button,
    FormControl,
    FormLabel,
    Input,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    Select,
    useToast,
} from '@chakra-ui/react';
import { useState } from 'react';
import { FUNDING_SOURCES } from './ProjectPublicationEditDetailsFundingSources';
import { useParams } from 'react-router-dom';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import { publicationQueries } from '@/hooks/publicationQueries';
import { useQuery } from '@tanstack/react-query';

function ProjectPublicationEditDetailsFundingSourceModalNew({
    isOpen,
    onClose,
}: {
    isOpen: boolean;
    onClose: () => void;
}) {
    const toast = useToast();
    const { publicationId } = useParams<{ projectId: string; publicationId: string }>();
    const { data } = useQuery(publicationQueries.detail(publicationId));
    const { mutate, isPending } = useUpdatePublicationById();
    const [funder, setFunder] = useState('');
    const [id, setId] = useState('');

    const handleAddFundingSource = () => {
        if (!publicationId) return;
        mutate(
            {
                _id: publicationId,
                fundings: [...(data?.fundings || []), { funder, id, _id: undefined }],
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Funding source added',
                        position: 'top-right',
                        isClosable: true,
                    });
                    handleClose();
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error adding the funding source',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    const handleClose = () => {
        setFunder('');
        setId('');
        onClose();
    };

    const isInvalid = funder === '' || id === '';

    return (
        <Modal isOpen={isOpen} onClose={handleClose}>
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>Add new funding source</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleAddFundingSource();
                        }}
                    >
                        <FormControl mb="2">
                            <FormLabel color="primary">Funding Source</FormLabel>
                            <Select onChange={(e) => setFunder(e.target.value)} variant="outline" value={funder}>
                                <option value="">Select a funding source</option>
                                {FUNDING_SOURCES.map((fundingSource) => (
                                    <option key={fundingSource} value={fundingSource}>
                                        {fundingSource}
                                    </option>
                                ))}
                            </Select>
                        </FormControl>
                        <FormControl>
                            <FormLabel color="primary">Funding source Identifier (e.g. grant number)</FormLabel>
                            <Input
                                placeholder="Funding source identifier"
                                w="100%"
                                onChange={(e) => setId(e.target.value)}
                                value={id}
                            />
                        </FormControl>
                    </form>
                </ModalBody>
                <ModalFooter display="flex" justifyContent="space-between">
                    <Button w="150px" colorScheme="red" onClick={handleClose}>
                        Cancel
                    </Button>
                    <Button
                        isLoading={isPending}
                        isDisabled={isInvalid}
                        w="150px"
                        colorScheme="green"
                        onClick={handleAddFundingSource}
                    >
                        Add
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default ProjectPublicationEditDetailsFundingSourceModalNew;
