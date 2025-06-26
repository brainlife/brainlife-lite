import LoadingButton from '@/components/LoadingButton';
import useGetProjectById from '@hooks/useGetProjectById';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { Box, Button, FormControl, FormHelperText, OutlinedInput, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectDetailsName() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const [projectName, setProjectName] = useState('');
    const { enqueueSnackbar } = useSnackbar();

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
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Project name updated',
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
                Project name
            </Typography>
            <Box style={{ display: 'flex' }}>
                <FormControl error={projectName === ''} fullWidth>
                    <OutlinedInput
                        size="small"
                        value={projectName}
                        onChange={(e) => handleChange(e.target.value)}
                        endAdornment={
                            <>
                                <LoadingButton
                                    disableElevation
                                    disabled={data?.name === projectName}
                                    onClick={handleSave}
                                    color="info"
                                    size="small"
                                    isLoading={isPending}
                                >
                                    Save
                                </LoadingButton>
                                <Button
                                    onClick={() => setProjectName(data?.name || '')}
                                    disabled={data?.name === projectName}
                                    size="small"
                                    color="error"
                                >
                                    Cancel
                                </Button>
                            </>
                        }
                    />
                    {projectName === '' && <FormHelperText>Project name is required</FormHelperText>}
                </FormControl>
            </Box>
        </Box>
    );
}

export default EditProjectDetailsName;
