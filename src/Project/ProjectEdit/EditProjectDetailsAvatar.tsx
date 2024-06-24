import { Avatar, Box, Heading, IconButton, useToast } from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import EditableText from '../../components/EditableText';
import useGetProjectById from '../../hooks/useGetProjectById';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';
import { X } from 'lucide-react';

function EditProjectDetailsAvatar() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const [avatar, setAvatar] = useState('');

    useEffect(() => {
        if (!data) return;
        setAvatar(data.avatar || '');
    }, [data]);

    const handleChange = (text: string) => {
        setAvatar(text);
    };

    const handleSave = (update: string) => {
        if (!projectId) return;
        mutate(
            {
                _id: projectId,
                avatar: update || '',
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Project avatar updated',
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
            <Heading size="sm" mb="2" color="primary.400">
                Project Avatar
            </Heading>
            {data?.avatar && (
                <Box>
                    <Avatar src={data?.avatar || ''} mb="2" />
                    <IconButton
                        onClick={() => {
                            handleSave('');
                        }}
                        aria-label="remove"
                        size="xs"
                        colorScheme="red"
                        icon={<X size="18" />}
                    ></IconButton>
                </Box>
            )}
            <EditableText
                placeholder="No avatar"
                textToEdit={avatar}
                isLoading={isPending}
                editableProps={{ fontSize: 'md', whiteSpace: 'pre' }}
                editableInputProps={{ fontSize: 'md' }}
                onChange={handleChange}
                onSave={() => handleSave(avatar)}
            />
        </Box>
    );
}

export default EditProjectDetailsAvatar;
