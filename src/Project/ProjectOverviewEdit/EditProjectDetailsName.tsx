import { Box, Heading, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import BLEditableText from '../../components/BLEditable/BLEditableText';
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
        <Box>
            <Heading size="md" mb="2" color="primary.400">
                Project name <span style={{ color: 'salmon' }}>*</span>
            </Heading>
            <BLEditableText
                isLoading={isPending}
                valueToEdit={projectName}
                onSave={handleSave}
                onChange={handleChange}
                inputProps={{ fontSize: 'md' }}
                previewProps={{ fontSize: 'md' }}
                validationFunction={(text: string) =>
                    text.length > 0
                        ? { isValid: true, errorMessage: '' }
                        : { isValid: false, errorMessage: 'Project name is required' }
                }
            />
        </Box>
    );
}

export default EditProjectDetailsName;
