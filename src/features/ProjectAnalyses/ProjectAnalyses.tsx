import { useAuth } from '@/app/AuthContext';
import { projectQueries } from '@/domains/project/projectQueries';
import { taskQueries } from '@/domains/task/taskQueries';
import { ETaskStatus } from '@/domains/task/Task.model';
import { EBrainlifeServiceName } from '@/domains/instance/Instance.model';
import { Alert, Box, Button, Paper, Skeleton, Stack, Typography } from '@mui/material';
import ProjectAnalysesModalNew from '@features/ProjectAnalyses/components/ProjectAnalysesModalNew';
import ProjectAnalysisListItem from '@features/ProjectAnalyses/components/ProjectAnalysisListItem';
import useGetOrCreateAnalysisInstance from '@/features/ProjectAnalyses/hooks/useGetOrCreateAnalysisInstance';
import useWebSocket, { IWebSocketMessage } from '@/domains/instance/useWebSocket';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BrainCog, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';

function ProjectAnalyses() {
    const queryClient = useQueryClient();
    const { auth } = useAuth();
    const { projectId } = useParams<{ projectId: string }>();
    const {
        data: project,
        isLoading: getProjectIsLoading,
        isError: getProjectIsError,
    } = useQuery(projectQueries.detail(projectId));
    const { data: instance } = useGetOrCreateAnalysisInstance(project?.group_id);
    const {
        data,
        isLoading: getAnalysesIsLoading,
        isError: getAnalysesIsError,
    } = useQuery(taskQueries.project.groupAnalysis(project?.group_id, instance?._id));
    const [newTaskIsOpen, setNewTaskIsOpen] = useState(false);

    const handleMessage = useCallback(
        (e: IWebSocketMessage) => {
            if (e.dinfo.exchange !== `wf.task` || e.msg.service !== EBrainlifeServiceName.BRAINLIFEGALAUNCHER) return;
            if (!instance?._id || project?.group_id == null) return;

            const taskUpdate = e.msg;

            queryClient.setQueryData(taskQueries.detail(taskUpdate._id).queryKey, (existingCachedTask) => ({
                ...existingCachedTask,
                ...taskUpdate,
            }));

            queryClient.setQueryData(
                taskQueries.project.groupAnalysis(project.group_id, instance._id).queryKey,
                (cachedTasks) => {
                    if (!cachedTasks) return cachedTasks;

                    if (taskUpdate.status === ETaskStatus.REMOVED) {
                        return cachedTasks.filter((task) => task._id !== taskUpdate._id);
                    }

                    const indexToUpdate = cachedTasks.findIndex((task) => task._id === taskUpdate._id);
                    if (indexToUpdate < 0) {
                        return [...cachedTasks, taskUpdate];
                    }

                    const tasksUpdate = [...cachedTasks];
                    tasksUpdate[indexToUpdate] = { ...cachedTasks[indexToUpdate], ...taskUpdate };
                    return tasksUpdate;
                }
            );
        },
        [instance?._id, project?.group_id, queryClient]
    );

    const handleClose = useCallback((e: CloseEvent | undefined) => {
        console.log('ONCLOSE', e);
    }, []);

    const handleError = useCallback((e: Event) => {
        console.log('ONERROR', e);
    }, []);

    const handleOpen = useCallback((e: Event) => {
        console.log('ONOPEN', e);
    }, []);

    useWebSocket<IWebSocketMessage>({
        jwt: auth.jwt,
        bindEx: `wf.task`,
        bindKey: instance?._id ? `${instance?._id}.#` : undefined,
        onMessage: handleMessage,
        onOpen: handleOpen,
        onClose: handleClose,
        onError: handleError,
    });

    const analyses = data ?? [];

    if (getProjectIsLoading || getAnalysesIsLoading) {
        return (
            <Box sx={{ pt: 2, pb: 6 }}>
                <Skeleton variant="text" width={220} height={32} sx={{ mb: 2 }} />
                <Stack spacing={1.5}>
                    <Skeleton variant="rounded" height={112} />
                    <Skeleton variant="rounded" height={112} />
                    <Skeleton variant="rounded" height={112} />
                </Stack>
            </Box>
        );
    }

    if (getProjectIsError || getAnalysesIsError) {
        return (
            <Box sx={{ pt: 2, pb: 6 }}>
                <Alert severity="error">There was an error loading analyses. Please try again.</Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ pt: 2, pb: 6 }}>
            <ProjectAnalysesModalNew isOpen={newTaskIsOpen} onClose={() => setNewTaskIsOpen(false)} />

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 2,
                    mb: 2.5,
                }}
            >
                <Box>
                    <Typography variant="h6" color="primary.main" sx={{ lineHeight: 1.3 }}>
                        Analyses
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, lineHeight: 1.6 }}>
                        Launch Jupyter notebooks to analyze project data from a blank template or a published notebook.
                    </Typography>
                </Box>
                <Button
                    onClick={() => setNewTaskIsOpen(true)}
                    variant="contained"
                    size="small"
                    startIcon={<Plus size={16} />}
                    sx={{ flexShrink: 0 }}
                >
                    New analysis
                </Button>
            </Box>

            {analyses.length === 0 ? (
                <Paper
                    elevation={0}
                    sx={{
                        px: 3,
                        py: 5,
                        textAlign: 'center',
                        border: '1px dashed',
                        borderColor: 'divider',
                        bgcolor: 'surfaceMuted',
                    }}
                >
                    <Box
                        sx={[
                            {
                                width: 48,
                                height: 48,
                                mx: 'auto',
                                mb: 1.5,
                                borderRadius: 1,
                                bgcolor: 'secondary.light',
                                color: 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            },
                            (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                        ]}
                    >
                        <BrainCog size={24} strokeWidth={1.75} />
                    </Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        No analyses yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                        Create a notebook to start exploring this project&apos;s data.
                    </Typography>
                    <Button
                        onClick={() => setNewTaskIsOpen(true)}
                        variant="outlined"
                        size="small"
                        startIcon={<Plus size={16} />}
                    >
                        New analysis
                    </Button>
                </Paper>
            ) : (
                <Stack spacing={1.5}>
                    {analyses.map((task) => (
                        <ProjectAnalysisListItem key={task._id} {...task} />
                    ))}
                </Stack>
            )}
        </Box>
    );
}

export default ProjectAnalyses;
