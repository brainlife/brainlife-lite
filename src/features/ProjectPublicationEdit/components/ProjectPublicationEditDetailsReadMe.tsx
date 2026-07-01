import { Box, Link as ChakraLink, Heading, Text, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BLEditableText from '@components/BLEditable/BLEditableText';
import Markdown from '@components/Markdown/Markdown';
import { publicationQueries } from '@/hooks/publicationQueries';
import { useQuery } from '@tanstack/react-query';
import useUpdatePublicationById from '@hooks/useUpdatePublicationById';
import DisplayReadMe from '@/components/Markdown/DisplayReadme';

function ProjectPublicationEditDetailsReadMe() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useQuery(publicationQueries.detail(publicationId));
    const { mutate, isPending } = useUpdatePublicationById();

    const [publicationReadMe, setPublicationReadMe] = useState('');

    useEffect(() => {
        if (!data) return;
        setPublicationReadMe(data.readme || '');
    }, [data]);

    const handleChange = (text: string) => {
        setPublicationReadMe(text);
    };

    const handleSave = () => {
        if (!publicationId) return;
        mutate(
            {
                _id: publicationId,
                readme: publicationReadMe || '',
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Publication readme updated',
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
                placeholder="My readme..."
                isTextArea={true}
                textAreaRows={8}
                valueToEdit={publicationReadMe}
                isLoading={isPending}
                CustomPreview={<DisplayReadMe readmeText={publicationReadMe} />}
                previewProps={{ fontSize: 'md', whiteSpace: 'break-spaces' }}
                inputProps={{ fontSize: 'md' }}
                onChange={handleChange}
                onSave={handleSave}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsReadMe;
