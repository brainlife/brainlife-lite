import FormInput from '@/components/FormInput';
import { projectQueries } from '@/domains/project/projectQueries';
import useUpdateProjectById from '@/domains/project/useUpdateProjectById';
import { Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectDetailsName() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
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
            { _id: projectId, name: projectName || '' },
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
                <FormInput
                    value={projectName}
                    onChange={(e) => handleChange(e.target.value)}
                    onSave={handleSave}
                    onCancel={() => setProjectName(data?.name || '')}
                    isError={projectName === ''}
                    errorMessage="Name is required"
                    isLoading={isPending}
                    disabled={projectName === data?.name}
                />
            </Box>
        </Box>
    );
}

export default EditProjectDetailsName;
