import EditMarkdown from '@/components/Markdown/EditMarkdown';
import { projectQueries } from '@/domains/project/projectQueries';
import useUpdateProjectById from '@/domains/project/useUpdateProjectById';
import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectDetailsReadMe() {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { mutate, isPending } = useUpdateProjectById();
    const [projectReadMe, setProjectReadMe] = useState('');

    useEffect(() => {
        if (!data) return;
        setProjectReadMe(data.readme || '');
    }, [data]);

    const handleChange = (text: string) => {
        setProjectReadMe(text);
    };

    const handleSave = () => {
        if (!projectId) return;
        mutate(
            {
                _id: projectId,
                readme: projectReadMe || '',
            },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Project readme updated',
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
            <EditMarkdown
                onChange={handleChange}
                value={projectReadMe || ''}
                disabled={projectReadMe === (data?.readme || '')}
                isLoading={isPending}
                onSave={handleSave}
                onCancel={() => setProjectReadMe(data?.readme || '')}
            />
        </Box>
    );
}

export default EditProjectDetailsReadMe;
