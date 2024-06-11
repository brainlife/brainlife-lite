import { Box, Heading, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import EditableText from '../../components/EditableText';
import useGetProjectById from '../../hooks/useGetProjectById';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';

function EditProjectDetailsName() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const [projectName, setProjectName] = useState('');

    useEffect(() => {
        if (!data) return;
        setProjectName(data.name || '');
    }, [data]);

    const handleChange = (text: string) => {
        console.log({ text });
        setProjectName(text);
    };

    const handleSave = () => {
        if (!projectId) return;
        mutate(
            {
                _id: projectId,
                name: projectName || '',
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Project name updated',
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
            <Heading size="sm" mb="2" color="primary.500">
                Project name <span style={{ color: 'salmon' }}>*</span>
            </Heading>
            <EditableText
                required={true}
                textToEdit={projectName}
                isLoading={isPending}
                editableProps={{ fontSize: 'md' }}
                editableInputProps={{ fontSize: 'md' }}
                onChange={handleChange}
                onSave={handleSave}
            />
        </Box>
    );
}

export default EditProjectDetailsName;
