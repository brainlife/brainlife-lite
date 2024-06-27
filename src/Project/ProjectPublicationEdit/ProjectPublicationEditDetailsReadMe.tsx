import { Box, Link as ChakraLink, Heading, Text, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BLEditableText from '../../components/BLEditable/BLEditableText';
import Markdown from '../../components/Markdown/Markdown';
import useGetPublicationById from '../../hooks/useGetPublicationById';
import useUpdatePublicationById from '../../hooks/useUpdatePublicationById';

function ProjectPublicationEditDetailsReadMe() {
    const toast = useToast();
    const { publicationId } = useParams<{ publicationId: string }>();
    const { data } = useGetPublicationById(publicationId);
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
            <Box mb="4">
                <Heading size="md" mb="1" color="primary.400">
                    Publication ReadMe
                </Heading>
                <Text fontSize="sm" color="muted">
                    The readme supports{' '}
                    <ChakraLink
                        color="primary"
                        as={Link}
                        to="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
                        target="_blank"
                    >
                        markdown format
                    </ChakraLink>
                </Text>
            </Box>{' '}
            <BLEditableText
                placeholder="My readme..."
                isTextArea={true}
                textAreaRows={8}
                valueToEdit={publicationReadMe}
                isLoading={isPending}
                CustomPreview={
                    <Box mr={4}>
                        {publicationReadMe ? (
                            <Box maxH="400px" overflowY="auto">
                                <Markdown markdown={publicationReadMe} />
                            </Box>
                        ) : (
                            <Text color="warning">No readme</Text>
                        )}
                    </Box>
                }
                previewProps={{ fontSize: 'md', whiteSpace: 'break-spaces' }}
                inputProps={{ fontSize: 'md' }}
                onChange={handleChange}
                onSave={handleSave}
            />
        </Box>
    );
}

export default ProjectPublicationEditDetailsReadMe;
