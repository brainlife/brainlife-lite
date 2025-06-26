import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import useGetProjectById from '@hooks/useGetProjectById';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import LoadingButton from '@/components/LoadingButton';
import { Typography, OutlinedInput, FormControl, Button, Box } from '@mui/material';
import { useSnackbar } from 'notistack';

function EditProjectDetailsDescription() {
    const { enqueueSnackbar } = useSnackbar();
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
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Project description updated',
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
                Project Description
            </Typography>
            <Box style={{ display: 'flex' }}>
                <FormControl fullWidth>
                    <OutlinedInput
                        multiline
                        minRows={3}
                        size="small"
                        value={projectDescription}
                        onChange={(e) => handleChange(e.target.value)}
                        endAdornment={
                            <>
                                <LoadingButton
                                    disableElevation
                                    disabled={data?.desc === projectDescription}
                                    onClick={handleSave}
                                    color="info"
                                    size="small"
                                    isLoading={isPending}
                                >
                                    Save
                                </LoadingButton>
                                <Button
                                    onClick={() => setProjectDescription(data?.desc || '')}
                                    disabled={data?.desc === projectDescription}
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

export default EditProjectDetailsDescription;
