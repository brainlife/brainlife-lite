import { Box, Heading, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import BLEditableText from '@components/BLEditable/BLEditableText';
import { publicationQueries } from '@/hooks/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';

function ProjectPublicationEditReleaseName({ name, _id }: { name: string; _id: string }) {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useQuery(publicationQueries.detail(publicationId));
    const { mutate, isPending } = useUpdatePublicationById();
    const [releaseName, setReleaseName] = useState('');

    useEffect(() => {
        setReleaseName(name || '');
    }, [name]);

    const handleSaveReleaseName = (releaseName: string) => {
        const thisReleaseIndex = (data?.releases || []).findIndex((release) => release._id === _id);
        if (thisReleaseIndex < 0) return;

        const newReleases = [...(data?.releases || [])];
        newReleases[thisReleaseIndex] = {
            ...newReleases[thisReleaseIndex],
            name: releaseName,
        };

        mutate(
            {
                _id: publicationId,
                releases: newReleases,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated release name',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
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

    const publicationReleaseNameValidationFunction = (updatedName: string) => {
        const updatedNameNormalized = (updatedName || '').toLocaleLowerCase().trim();
        const releaseNameExists = (data?.releases || []).find((release) => {
            const releaseName = (release.name || '').toLocaleLowerCase().trim();
            // we need to add an extra condition and check if the release name is different from the current release. We want the ability
            // we dont want to get an error if the user changes the name and then changes it back
            return releaseName === updatedNameNormalized && updatedNameNormalized !== name.toLocaleLowerCase().trim();
        });

        if (releaseNameExists) {
            return {
                isValid: false,
                errorMessage: 'Release name already exists',
            };
        } else if (!updatedName) {
            return {
                isValid: false,
                errorMessage: 'Release name is required',
            };
        } else {
            return {
                isValid: true,
                errorMessage: '',
            };
        }
    };

    return (
        <Box mb="2">
            <Heading size="sm" mb="2" color="primary.400">
                Release Name
            </Heading>

            <BLEditableText
                valueToEdit={releaseName}
                onChange={(val) => setReleaseName(val)}
                onSave={handleSaveReleaseName}
                isLoading={isPending}
                validationFunction={publicationReleaseNameValidationFunction}
            />
        </Box>
    );
}

export default ProjectPublicationEditReleaseName;
