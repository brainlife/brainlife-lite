import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Heading, IconButton, Text, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import BLEditableFundingSource from '@components/BLEditable/BLEditableFundingSource';
import { publicationQueries } from '@/hooks/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import { IFunding } from '@models/Publication.model';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import { TrashIcon } from 'lucide-react';
import ProjectPublicationEditDetailsFundingSourceModalNew from '@features/ProjectPublicationEdit/components/ProjectPublicationEditDetailsFundingSourceModalNew';

export const FUNDING_SOURCES = ['NSF', 'NIH', 'DOE', 'DOD'];
const fundingSourceValidationFunction = (fundingSource: IFunding) => {
    if (!fundingSource.funder || !fundingSource.id) {
        return {
            isValid: false,
            errorMessage: 'Funder and ID are required',
        };
    } else {
        return {
            isValid: true,
            errorMessage: '',
        };
    }
};

function ProjectPublicationEditDetailsFundingSources() {
    const toast = useToast();
    const { publicationId } = useParams<{ projectId: string; publicationId: string }>();
    const { mutate, isPending } = useUpdatePublicationById();
    const { data } = useQuery(publicationQueries.detail(publicationId));
    const [fundingSource, setFundingSources] = useState<IFunding[]>([]);
    const [idBeingUpdated, setIdBeingUpdated] = useState('');
    const [fundingSourceModalIsOpen, setOpenFundingSourceModal] = useState(false);

    useEffect(() => {
        if (!data?.fundings) return;
        setFundingSources(data.fundings);
    }, [data]);

    const handleChange = (update: IFunding) => {
        setFundingSources((prev) => {
            const newFunding = [...prev];
            const indexToUpdate = newFunding.findIndex((funding) => funding._id === update._id);
            if (indexToUpdate >= 0) {
                newFunding[indexToUpdate] = { ...newFunding[indexToUpdate], ...update };
                return newFunding;
            }

            return prev;
        });
    };

    const handleSave = (funding: IFunding) => {
        if (!publicationId) return;
        if (!funding?._id) return;
        setIdBeingUpdated(funding._id);

        mutate(
            {
                _id: publicationId,
                fundings: fundingSource,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Funding source updated',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error updating the funding source',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onSettled: () => {
                    setIdBeingUpdated('');
                },
            }
        );
    };

    const handleDeleteFundingSource = (_id: string | undefined) => {
        if (!publicationId) return;
        if (!_id) return;
        setIdBeingUpdated(_id);

        mutate(
            {
                _id: publicationId,
                fundings: fundingSource.filter((f) => f._id !== _id),
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Funding source deleted',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error deleting the funding source',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onSettled: () => {
                    setIdBeingUpdated('');
                },
            }
        );
    };

    return (
        <Box>
            <Box display="flex" alignItems="center" justifyContent="space-between">
                <Heading size="sm" color="primary.500">
                    Funding Sources
                </Heading>
                <ProjectPublicationEditDetailsFundingSourceModalNew
                    isOpen={fundingSourceModalIsOpen}
                    onClose={() => setOpenFundingSourceModal(false)}
                />
                <Button
                    onClick={() => setOpenFundingSourceModal(true)}
                    colorScheme="primary"
                    leftIcon={<AddIcon />}
                    ml="4"
                    size="sm"
                >
                    Add funding source
                </Button>
            </Box>
            <Text mb="4" color="muted" fontSize="sm">
                A list of funding sources for this publication
            </Text>
            <Box>
                {fundingSource.length === 0 && (
                    <Text mb="2" color="warning" fontSize="sm">
                        No funding sources added
                    </Text>
                )}
                {fundingSource.map((fundingSource) => (
                    <Box key={fundingSource._id} mb="2" display="flex">
                        <Box w="100%">
                            <BLEditableFundingSource
                                isLoading={fundingSource._id === idBeingUpdated && isPending}
                                onChange={handleChange}
                                onSave={handleSave}
                                valueToEdit={fundingSource}
                                validationFunction={fundingSourceValidationFunction}
                            />
                        </Box>
                        {!isPending && (
                            <IconButton
                                ml="2"
                                colorScheme="red"
                                size="sm"
                                aria-label="delete-funding"
                                icon={<TrashIcon size="18" />}
                                onClick={() => handleDeleteFundingSource(fundingSource._id)}
                            />
                        )}
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default ProjectPublicationEditDetailsFundingSources;
