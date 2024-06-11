import { Box, Heading, useToast, Text, Link as ChakraLink } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import EditableText from '../../components/EditableText';
import useGetProjectById from '../../hooks/useGetProjectById';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';
import Markdown from '../../components/Markdown/Markdown';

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
        <Box mb="10">
            <Box mb="4s">
                <Heading size="sm" mb="1" color="primary.500">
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
            <EditableText
                placeholder="My readme..."
                isTextArea={true}
                textToEdit={projectReadMe}
                isLoading={isPending}
                CustomPreview={
                    projectReadMe ? (
                        <Box border="2px solid" borderColor="primary.50" padding={4} borderRadius={6}>
                            <Markdown markdown={projectReadMe} />
                        </Box>
                    ) : (
                        <Text color="warning">No readme</Text>
                    )
                }
                editableProps={{ fontSize: 'md', whiteSpace: 'break-spaces' }}
                editableInputProps={{ fontSize: 'md' }}
                onChange={handleChange}
                onSave={handleSave}
            />
        </Box>
    );
}

export default EditProjectDetailsReadMe;
