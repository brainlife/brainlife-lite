import { Box, Heading, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import BLEditableText from '../../components/BLEditable/BLEditableText';
import useGetProjectById from '../../hooks/useGetProjectById';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';

function EditProjectDetailsDescription() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const [projectDescription, setProjectDescription] = useState('');

    useEffect(() => {
        if (!data) return;
        setProjectDescription(data.desc || '');
    }, [data]);

    const handleChange = (text: string) => {
        setProjectDescription(text);
    };

    const handleSave = () => {
        if (!projectId) return;
        mutate(
            {
                _id: projectId,
                desc: projectDescription || '',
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
            <Heading size="md" mb="2" color="primary.400">
                Project Description <span style={{ color: 'salmon' }}>*</span>
            </Heading>
            <BLEditableText
                isLoading={isPending}
                valueToEdit={projectDescription}
                onSave={handleSave}
                onChange={handleChange}
                isTextArea
                inputProps={{ fontSize: 'md' }}
                previewProps={{ fontSize: 'md', whiteSpace: 'break-spaces' }}
                validationFunction={(text: string) =>
                    text.length > 0
                        ? { isValid: true, errorMessage: '' }
                        : { isValid: false, errorMessage: 'Project description is required' }
                }
            />
        </Box>
    );
}

export default EditProjectDetailsDescription;
