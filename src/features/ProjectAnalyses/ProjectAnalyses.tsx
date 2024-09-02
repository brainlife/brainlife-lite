import { AddIcon } from '@chakra-ui/icons';
import { Box, Breadcrumb, BreadcrumbItem, BreadcrumbLink, Button, Heading, Skeleton, Text } from '@chakra-ui/react';
import { MutableRefObject, useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useGetTasksByGroupId from '@hooks/useGetAnalysisTasksByInstanceId';
import useGetAnalysisInstance from '@hooks/useGetAnalysisInstance';
import useGetProjectById from '@hooks/useGetProjectById';
import ProjectAnalysesModalNew from '@features/ProjectAnalyses/components/ProjectAnalysesModalNew';
import ProjectAnalysisListItem from '@features/ProjectAnalyses/components/ProjectAnalysisListItem';
import useWebSocket, { IWebSocketMessage } from '@hooks/useWebSocket';
import { useQueryClient } from '@tanstack/react-query';
import { AxiosResponse } from 'axios';
import { ITask } from '@models/Instance.model';

function ProjectAnalyses() {
    const queryClient = useQueryClient();
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading, isError: getProjectIsError } = useGetProjectById(projectId);
    const { data: instance } = useGetAnalysisInstance(project?.group_id);
    const { data, isLoading: getAnalysesIsLoading, isError: getAnalysesIsError } = useGetTasksByGroupId(instance?._id);
    const [newTaskIsOpen, setNewTaskIsOpen] = useState(false);

    const handleMessage = useCallback(
        (e: IWebSocketMessage) => {
            if (e.dinfo.exchange === `wf.task` && e.msg.service === 'brainlife/ga-launcher') {
                if (!instance?._id) return;
                const taskUpdate = e.msg;
                const taskQueryData = queryClient.getQueryData(['task', taskUpdate._id]) as AxiosResponse<ITask>;
                queryClient.setQueryData(['task', taskUpdate._id], { ...taskQueryData, data: taskUpdate });

                const tasksQueryData = queryClient.getQueryData(['tasks', instance._id]) as AxiosResponse<{
                    tasks: ITask[];
                }>;
                if (!tasksQueryData || !tasksQueryData.data) return;

                const tasksUpdate = [...tasksQueryData.data.tasks];
                const indexToUpdate = tasksUpdate.findIndex((task) => task._id === taskUpdate._id);
                if (indexToUpdate < 0) return;

                tasksUpdate[indexToUpdate] = { ...taskUpdate };

                queryClient.setQueryData(['tasks', instance._id], {
                    ...tasksQueryData,
                    data: { tasks: tasksUpdate },
                });
            }
        },
        [instance?._id, queryClient]
    );

    const handleClose = useCallback((e?: CloseEvent) => {
        console.log('ONCLOSE', e);
    }, []);

    const handleError = useCallback((e: Event) => {
        console.log('ONERROR', e);
    }, []);

    const handleOpen = useCallback(
        (e: Event, wsRef: MutableRefObject<{ ws: WebSocket | undefined }>) => {
            if (!instance?._id) return;
            wsRef.current.ws?.send(
                JSON.stringify({
                    bind: { ex: `wf.task`, key: `${instance?._id}.#` },
                })
            );
        },
        [instance?._id]
    );

    useWebSocket({
        onMessage: handleMessage,
        onOpen: handleOpen,
        onClose: handleClose,
        onError: handleError,
    });

    if (getProjectIsLoading || getAnalysesIsLoading) {
        return (
            <Box my="6">
                <Skeleton mb="2" h="100px" />
                <Skeleton mb="2" h="100px" />
                <Skeleton mb="2" h="100px" />
                <Skeleton mb="2" h="100px" />
            </Box>
        );
    }

    if (getProjectIsError || getAnalysesIsError) {
        return (
            <Text my="6" color="error">
                There was an error
            </Text>
        );
    }

    return (
        <Box mb="12">
            <Breadcrumb mb="4">
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to="/projects">
                        Projects
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <BreadcrumbLink color="primary" as={Link} to={`/projects/${projectId}`}>
                        {project?.name}
                    </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Text color="secondary">Analyses</Text>
                </BreadcrumbItem>
            </Breadcrumb>
            <Box display="flex" justifyContent="space-between" mb="4" alignItems="start">
                <Heading color="primary" size="md">
                    Analyses for this Project
                </Heading>
                <ProjectAnalysesModalNew isOpen={newTaskIsOpen} onClose={() => setNewTaskIsOpen(false)} />
                <Button onClick={() => setNewTaskIsOpen(true)} leftIcon={<AddIcon />} w="200px" colorScheme="primary">
                    New analysis
                </Button>
            </Box>
            {(data?.tasks || []).length === 0 && <Text color="warning">No analyses have been added yet</Text>}
            {(data?.tasks || []).map((task) => (
                <ProjectAnalysisListItem key={task._id} {...task} />
            ))}
        </Box>
    );
}

export default ProjectAnalyses;
