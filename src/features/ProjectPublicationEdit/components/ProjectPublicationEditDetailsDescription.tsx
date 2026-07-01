import { useToast, Box, Heading, Text } from '@chakra-ui/react';
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { publicationQueries } from '@/hooks/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import BLEditableText from '@components/BLEditable/BLEditableText';

const publicationDescriptionValidationFunc = (newVal: string) => {
    if (!newVal) {
        return {
            isValid: false,
            errorMessage: 'Publication description is required',
        };
    } else if (newVal.length > 700) {
        return {
            isValid: false,
            errorMessage:
                'Publication description must be less than 700 characters. Please use the ReadMe section below to add more details to this project.',
        };
    } else {
        return {
            isValid: true,
            errorMessage: '',
        };
    }
};

function ProjectPublicationEditDetailsDescription() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useQuery(publicationQueries.detail(publicationId));
    const { mutate, isPending } = useUpdatePublicationById();
    const [publicationDescription, setPublicationDescription] = useState('');

    useEffect(() => {
        if (!data) return;
        setPublicationDescription(data.desc || '');
    }, [data]);

    const handleChange = (text: string) => {
        setPublicationDescription(text);
    };

    const handleSave = () => {
        if (!publicationId) return;
        mutate(
            {
                _id: publicationId,
                desc: publicationDescription || '',
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Publication description updated',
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

    return (
        <Box>
            <BLEditableText
                isLoading={isPending}
                valueToEdit={publicationDescription}
                onSave={handleSave}
                onChange={handleChange}
                inputProps={{ fontSize: 'md' }}
                previewProps={{ fontSize: 'md' }}
                validationFunction={publicationDescriptionValidationFunc}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsDescription;
