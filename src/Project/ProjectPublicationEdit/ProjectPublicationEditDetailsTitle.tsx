import { Box, Heading, useToast, Text } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import useGetPublicationById from '../../hooks/useGetPublicationById';
import useUpdatePublicationById from '../../hooks/useUpdatePublicationById';
import BLEditableText from '../../components/BLEditable/BLEditableText';

const publicationNameValidationFunc = (newVal: string) => {
    return newVal
        ? { isValid: true, errorMessage: '' }
        : { isValid: false, errorMessage: 'Publication name is required' };
};

function ProjectPublicationEditDetailsTitle() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useGetPublicationById(publicationId);
    const { mutate, isPending } = useUpdatePublicationById();

    const [publicationName, setPublicationName] = useState('');

    useEffect(() => {
        if (!data) return;
        setPublicationName(data.name || '');
    }, [data]);

    const handleChange = (text: string) => {
        setPublicationName(text);
    };

    const handleSave = () => {
        if (!publicationId) return;
        mutate(
            {
                _id: publicationId,
                name: publicationName || '',
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Publication name updated',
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
            <Heading size="md" color="primary.400">
                Name <span style={{ color: 'salmon' }}>*</span>
            </Heading>
            <Text mb="2" color="muted" fontSize="sm">
                Name of the publication
            </Text>
            <BLEditableText
                isLoading={isPending}
                valueToEdit={publicationName}
                onSave={handleSave}
                onChange={handleChange}
                inputProps={{ fontSize: 'md' }}
                previewProps={{ fontSize: 'md' }}
                validationFunction={publicationNameValidationFunc}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsTitle;
