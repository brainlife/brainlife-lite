import LoadingButton from '@/components/LoadingButton';
import { Box } from '@chakra-ui/react';
import useGetProjectById from '@hooks/useGetProjectById';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { Button, FormControl, OutlinedInput, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectDetailsAvatar() {
    const { enqueueSnackbar } = useSnackbar();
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
            {data?.avatar && (
                <img src={data.avatar} style={{ width: '50px', height: '50px', marginBottom: '1rem' }} alt="avatar" />
            )}
            <Box style={{ display: 'flex' }}>
                <FormControl fullWidth>
                    <OutlinedInput
                        size="small"
                        value={avatar}
                        placeholder="Image URL for project avatar"
                        onChange={(e) => handleChange(e.target.value)}
                        endAdornment={
                            <>
                                <LoadingButton
                                    disableElevation
                                    disabled={(data?.avatar || '') === avatar}
                                    onClick={handleSave}
                                    color="info"
                                    size="small"
                                    isLoading={isPending}
                                >
                                    Save
                                </LoadingButton>
                                <Button
                                    onClick={() => setAvatar(data?.avatar || '')}
                                    disabled={(data?.avatar || '') === avatar}
                                    size="small"
                                    color="error"
                                >
                                    Cancel
                                </Button>
                            </>
                        }
                    />
                </FormControl>
            </Box>
        </Box>
    );
}

export default EditProjectDetailsAvatar;
