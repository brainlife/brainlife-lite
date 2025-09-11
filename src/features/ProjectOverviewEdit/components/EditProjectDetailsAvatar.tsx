import FormInput from '@/components/FormInput';
import { projectQueries } from '@/hooks/projectQueries';
import { Box } from '@chakra-ui/react';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { Badge, IconButton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectDetailsAvatar() {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { mutate, isPending } = useUpdateProjectById();
    const [avatar, setAvatar] = useState('');

    useEffect(() => {
        if (!data) return;
        setAvatar(data.avatar || '');
    }, [data]);

    const handleChange = (text: string) => {
        setAvatar(text);
    };

    const handleSave = () => {
        if (!projectId) return;
        mutate(
            {
                _id: projectId,
                avatar: avatar || '',
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Project avatar updated',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error',
                    });
                },
            }
        );
    };

    return (
        <Box>
            <Typography variant="body1" gutterBottom>
                Project Avatar
            </Typography>
            {avatar && (
                <Badge
                    badgeContent={
                        <IconButton
                            size="small"
                            onClick={() => {
                                setAvatar('');
                            }}
                        >
                            <XIcon size={14} color="red" />
                        </IconButton>
                    }
                >
                    <img src={avatar} style={{ width: '50px', height: '50px', marginBottom: '1rem' }} alt="avatar" />
                </Badge>
            )}
            <Box style={{ display: 'flex' }}>
                <FormInput
                    value={avatar}
                    placeholder="Image URL for project avatar"
                    onChange={(e) => handleChange(e.target.value)}
                    disabled={(data?.avatar || '') === avatar}
                    onSave={handleSave}
                    onCancel={() => setAvatar(data?.avatar || '')}
                    isLoading={isPending}
                />
            </Box>
        </Box>
    );
}

export default EditProjectDetailsAvatar;
