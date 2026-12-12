import FormInput from '@/components/FormInput';
import { projectQueries } from '@/domains/project/projectQueries';
import useUpdateProjectById from '@/domains/project/useUpdateProjectById';
import { Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectDetailsDescription() {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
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
                <FormInput
                    value={projectDescription}
                    onChange={(e) => handleChange(e.target.value)}
                    onSave={handleSave}
                    onCancel={() => setProjectDescription(data?.desc || '')}
                    isError={projectDescription === ''}
                    errorMessage="Description is required"
                    isLoading={isPending}
                    disabled={projectDescription === data?.desc}
                    outlinedInputProps={{ minRows: 3, maxRows: 3, multiline: true }}
                />
            </Box>
        </Box>
    );
}

export default EditProjectDetailsDescription;
