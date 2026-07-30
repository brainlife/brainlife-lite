import ConfirmationDialog from '@/components/ConfirmationDialog';
import { SidePanelProvider } from '@/components/SidePanelProvider';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import useDeleteInstance from '@/hooks/useDeleteInstance';
import { Box, Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, Trash } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProjectProcessingPlayground from './components/ProjectProcessingPlayground';
import SidePanelContents from './components/SidePanelContents';
import usePlaygroundSidePanelState from './hooks/usePlaygroundSidePanelState';

function ProjectPlayground() {
    const { projectId, processId } = useParams<{ projectId: string; processId: string }>();
    const { mutate: deleteInstance, isPending: deleteInstanceIsPending } = useDeleteInstance();
    const navigate = useNavigate();
    const [confirmationDialogIsOpen, setConfirmationDialogIsOpen] = useState(false);
    const { selectedItem, size } = usePlaygroundSidePanelState();

    const { data: instanceTasks, isLoading: instanceIsLoading } = useQuery(
        instanceTasksCompositeQueries.instance.allTasks(processId)
    );

    const instance = instanceTasks?.instance;

    const pageRef = useRef<HTMLDivElement>(null);
    const [offsetTopPage, setOffsetTopPage] = useState(0);
    useEffect(() => {
        if (pageRef.current) {
            setOffsetTopPage(pageRef.current.offsetTop);
        }
    }, []);

    const handleCloseAndDeletePlayground = (ok: boolean) => {
        if (!ok || !projectId || !processId) {
            setConfirmationDialogIsOpen(false);
            return;
        }

        deleteInstance(
            { instanceId: processId },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        variant: 'success',
                        message: 'Process deleted',
                    });
                    navigate('/projects/' + projectId + '/processing');
                },
                onError: () => {
                    enqueueSnackbar({
                        variant: 'error',
                        message: 'There was an error',
                    });
                },
                onSettled: () => {
                    setConfirmationDialogIsOpen(false);
                },
            }
        );
    };

    if ((!instance && !instanceIsLoading) || !processId) {
        return (
            <Box my={2}>
                <Typography color="warning">Could not find process</Typography>
                <Typography>
                    <Link to={'/projects/' + projectId + '/processing'}>Click here</Link> to go back to Processes
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex' }} ref={pageRef}>
            <Box sx={{ flexGrow: 1 }}>
                <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} my={1}>
                    <Button
                        onClick={() => navigate(`/projects/${projectId}/processing/processes/${processId}`)}
                        variant="text"
                        color="primary"
                        size="small"
                    >
                        <ChevronLeft />
                        Back to Process
                    </Button>
                    <Box>
                        <ConfirmationDialog
                            isLoading={deleteInstanceIsPending}
                            title="Are you sure you want to delete this process?"
                            modalContent="Process will be deleted permanently. This cannot be undone"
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
                            Delete process
                        </Button>
                    </Box>
                </Box>
                <ProjectProcessingPlayground />
            </Box>
            <Box sx={{ height: `calc(100vh - ${offsetTopPage}px)`, overflow: 'hidden' }}>
                <SidePanelProvider open={!!selectedItem} size={size}>
                    <SidePanelContents />
                </SidePanelProvider>
            </Box>
        </Box>
    );
}

export default ProjectPlayground;
