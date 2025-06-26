import LoadingButton from '@/components/LoadingButton';
import Markdown from '@/components/Markdown/Markdown';
import useGetProjectById from '@hooks/useGetProjectById';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { Box, Button, OutlinedInput, Tab, Tabs } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectDetailsReadMe() {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const [projectReadMe, setProjectReadMe] = useState('');

    const [tabIndex, setTabIndex] = useState(0);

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
            <Tabs
                sx={{ borderBottom: '1px solid lightgray', marginBottom: '-2px' }}
                value={tabIndex}
                onChange={(_, value) => setTabIndex(value)}
            >
                <Tab label="Edit" />
                <Tab label="Preview" />
            </Tabs>

            {tabIndex === 0 && (
                <OutlinedInput
                    sx={{ borderRadius: 0 }}
                    onChange={(e) => handleChange(e.target.value)}
                    value={projectReadMe}
                    fullWidth
                    multiline
                    minRows={4}
                    endAdornment={
                        <>
                            <LoadingButton
                                disabled={projectReadMe === data?.readme}
                                onClick={handleSave}
                                isLoading={isPending}
                                color="info"
                            >
                                Save
                            </LoadingButton>
                            <Button
                                disabled={projectReadMe === data?.readme}
                                onClick={() => setProjectReadMe(data?.readme || '')}
                                color="error"
                            >
                                Cancel
                            </Button>
                        </>
                    }
                />
            )}

            {tabIndex === 1 && (
                <Box minHeight="130px">
                    <Markdown markdown={projectReadMe} />
                </Box>
            )}
        </Box>
    );
}

export default EditProjectDetailsReadMe;
