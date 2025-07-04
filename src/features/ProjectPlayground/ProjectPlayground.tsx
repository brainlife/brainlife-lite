import useGetProjectById from '@/hooks/useGetProjectById';
import { IProjectPipeline } from '@/models/Pipeline.model';
import theme from '@/theme';
import { ChakraProvider } from '@chakra-ui/react';
import { Box, Button, Typography } from '@mui/material';
import { ChevronLeft, Trash } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProjectProcessingPlayground from '../ProjectProcessingPlayground/ProjectProcessingPlayground';
import EditPlaygroundName from './components/EditPlaygroundName';
import useDeletePlayground, { PIPELINE_ERRORS } from '@/hooks/useDeletePlayground';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { enqueueSnackbar } from 'notistack';

function ProjectPlayground() {
    const { projectId, playgroundId } = useParams<{ projectId: string; playgroundId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending: deletePlaygroundIsPending } = useDeletePlayground(projectId);
    const navigate = useNavigate();
    const [confirmationDialogIsOpen, setConfirmationDialogIsOpen] = useState(false);

    const playground = useMemo(() => {
        if (!playgroundId) return;
        return (data?.pipelines?.playgroundConfig?.playgrounds || []).find(
            (playground) => playground._id === playgroundId
        );
    }, [data?.pipelines?.playgroundConfig?.playgrounds, playgroundId]);

    const handleCloseAndDeletePlayground = (ok: boolean) => {
        if (ok && projectId && playgroundId) {
            mutate(playgroundId, {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Playground deleted',
                    });
                    navigate('/projects/' + projectId + '/processing');
                },
                onError: (err) => {
                    let message = '';
                    switch (err.message as PIPELINE_ERRORS) {
                        case PIPELINE_ERRORS.NOT_EMPTY:
                            message = 'Pipeline group is not empty';
                            break;
                        default:
                            message = 'There was an error';
                    }
                    enqueueSnackbar({
                        variant: 'error',
                        message: message,
                    });
                },
                onSettled: () => {
                    setConfirmationDialogIsOpen(false);
                },
            });
        } else {
            setConfirmationDialogIsOpen(false);
        }
    };

    if (!playground || !playgroundId) {
        return (
            <Box my={2}>
                <Typography color="warning">Could not find playground</Typography>
                <Typography>
                    <Link to={'/projects/' + projectId + '/processing'}>Click here</Link> to go back to processing
                </Typography>
            </Box>
        );
    }

    return (
        <Box>
            <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} my={2}>
                <Button
                    onClick={() => navigate('/projects/' + projectId + '/processing')}
                    variant="text"
                    color="primary"
                    size="small"
                >
                    <ChevronLeft />
                    Back to processing
                </Button>
                <ConfirmationDialog
                    isLoading={deletePlaygroundIsPending}
                    title="Are you sure you want to delete this playground?"
                    modalContent="Playground will be deleted permanently. This cannot be undone"
                    isOpen={confirmationDialogIsOpen}
                    onClose={handleCloseAndDeletePlayground}
                />
                <Button onClick={() => setConfirmationDialogIsOpen(true)} color="error" variant="outlined" size="small">
                    <Trash size={16} style={{ marginRight: 4 }} />
                    Delete playground
                </Button>
            </Box>
            <Box>
                <EditPlaygroundName playground={playground} pipeline={data?.pipelines as IProjectPipeline} />
            </Box>
            <ChakraProvider theme={theme}>
                <ProjectProcessingPlayground />
            </ChakraProvider>
        </Box>
    );
}

export default ProjectPlayground;
