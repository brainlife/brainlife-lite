import { Box, Link as ChakraLink, Heading, Text, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BLEditableText from '../../components/BLEditable/BLEditableText';
import Markdown from '../../components/Markdown/Markdown';
import useGetProjectById from '../../hooks/useGetProjectById';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';

function EditProjectDetailsReadMe() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const [projectReadMe, setProjectReadMe] = useState('');

    useEffect(() => {
        if (!data) return;
        setProjectReadMe(data.readme || '');
    }, [data]);

    const handleChange = (text: string) => {
        setProjectReadMe(text);
    };

    const handleSave = () => {
        if (!projectId) return;
        mutate(
            {
                _id: projectId,
                readme: projectReadMe || '',
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Project description updated',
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
            <Box mb="6">
                <Heading size="md" mb="1" color="primary.400">
                    Project ReadMe
                </Heading>
                <Text fontSize="sm" color="muted">
                    The project readme supports{' '}
                    <ChakraLink
                        color="primary"
                        as={Link}
                        to="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
                        target="_blank"
                    >
                        markdown format
                    </ChakraLink>
                </Text>
            </Box>
            <BLEditableText
                placeholder="My readme..."
                isTextArea={true}
                textAreaRows={12}
                valueToEdit={projectReadMe}
                isLoading={isPending}
                CustomPreview={
                    <Box mr={4}>
                        {projectReadMe ? (
                            <Box>
                                <Markdown markdown={projectReadMe} />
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

export default EditProjectDetailsReadMe;
