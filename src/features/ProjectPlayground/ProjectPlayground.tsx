import ConfirmationDialog from '@/components/ConfirmationDialog';
import { projectQueries } from '@/hooks/projectQueries';
import useDeletePlayground, { PIPELINE_ERRORS } from '@/hooks/useDeletePlayground';
import theme from '@/theme';
import { ChakraProvider } from '@chakra-ui/react';
import { Box, Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, Cog, Trash } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProjectProcessingPlayground from './components/ProjectProcessingPlayground';
import { SidePanelProvider } from '@/components/SidePanelProvider';
import usePlaygroundSidePanelState from './hooks/usePlaygroundSidePanelState';
import SidePanelContents from './components/SidePanelContents';

function ProjectPlayground() {
    const { projectId, playgroundId } = useParams<{ projectId: string; playgroundId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { mutate, isPending: deletePlaygroundIsPending } = useDeletePlayground(projectId);
    const navigate = useNavigate();
    const [confirmationDialogIsOpen, setConfirmationDialogIsOpen] = useState(false);
    const { selectedItem, size } = usePlaygroundSidePanelState();
    const playground = useMemo(() => {
        if (!playgroundId) return;
        return (data?.pipelines?.playgroundConfig?.playgrounds || []).find(
            (playground) => playground._id === playgroundId
        );
    }, [data?.pipelines?.playgroundConfig?.playgrounds, playgroundId]);

    const handleNavigateToProcesses = () => {
        navigate(`/projects/${projectId}/processing/processes?type=playground&id=${playgroundId}`);
    };

    const pageRef = useRef<HTMLDivElement>(null);
    const [offsetTopPage, setOffsetTopPage] = useState(0);
    useEffect(() => {
        if (pageRef.current) {
            setOffsetTopPage(pageRef.current.offsetTop);
        }
    }, []);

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
                    <Link to={'/projects/' + projectId + '/processing'}>Click here</Link> to go back to playgrounds
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex' }} ref={pageRef}>
            <Box sx={{ flexGrow: 1 }}>
                <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} my={1}>
                    <Button
                        onClick={() => navigate('/projects/' + projectId + '/processing/playgrounds')}
                        variant="text"
                        color="primary"
                        size="small"
                    >
                        <ChevronLeft />
                        Back to playgrounds
                    </Button>
                    <Box>
                        <Button
                            size="small"
                            variant="contained"
                            disableElevation
                            color="primary"
                            sx={{ marginRight: '1rem' }}
                            onClick={handleNavigateToProcesses}
                        >
                            <Cog size={16} style={{ marginRight: '4px' }} />
                            View Process
                        </Button>
                        <ConfirmationDialog
                            isLoading={deletePlaygroundIsPending}
                            title="Are you sure you want to delete this playground?"
                            modalContent="Playground will be deleted permanently. This cannot be undone"
                            isOpen={confirmationDialogIsOpen}
                            onClose={handleCloseAndDeletePlayground}
                        />
                        <Button
                            onClick={() => setConfirmationDialogIsOpen(true)}
                            color="error"
                            variant="outlined"
                            size="small"
                        >
                            <Trash size={16} style={{ marginRight: 4 }} />
                            Delete playground
                        </Button>
                    </Box>
                </Box>
                <ChakraProvider theme={theme}>
                    <ProjectProcessingPlayground />
                </ChakraProvider>
            </Box>
            <Box sx={{ height: `calc(100vh - ${offsetTopPage}px)` }}>
                <SidePanelProvider open={!!selectedItem} size={size}>
                    <SidePanelContents />
                </SidePanelProvider>
            </Box>
        </Box>
    );
}

export default ProjectPlayground;
