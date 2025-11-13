import { projectQueries } from '@/hooks/projectQueries';
import { taskQueries } from '@/hooks/taskQueries';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Skeleton, Text } from '@chakra-ui/react';
import ProjectAnalysesModalNew from '@features/ProjectAnalyses/components/ProjectAnalysesModalNew';
import ProjectAnalysisListItem from '@features/ProjectAnalyses/components/ProjectAnalysisListItem';
import useGetOrCreateAnalysisInstance from '@hooks/useGetAnalysisInstance';
import useWebSocket, { IWebSocketMessage } from '@hooks/useWebSocket';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';

function ProjectAnalyses() {
    const queryClient = useQueryClient();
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
    } = useQuery(
        taskQueries.filter({
            find: {
                status: { $ne: 'removed' },
                instance_id: instance?._id,
                service: 'brainlife/ga-launcher',
            },
        })
    );
    const [newTaskIsOpen, setNewTaskIsOpen] = useState(false);

    const handleMessage = useCallback(
        (e: IWebSocketMessage) => {
            if (e.dinfo.exchange === `wf.task` && e.msg.service === 'brainlife/ga-launcher') {
                if (!instance?._id) return;
                const taskUpdate = e.msg;

                const existingCachedTask = queryClient.getQueryData(taskQueries.detail(taskUpdate._id).queryKey);

                queryClient.setQueryData(taskQueries.detail(taskUpdate._id).queryKey, {
                    ...existingCachedTask,
                    ...taskUpdate,
                });

                const cachedTasksByInstance = queryClient.getQueryData(
                    taskQueries.filter({ find: { instance_id: instance._id } }).queryKey
                );
                if (!cachedTasksByInstance) return;

                const tasksUpdate = [...cachedTasksByInstance];
                const indexToUpdate = tasksUpdate.findIndex((task) => task._id === taskUpdate._id);
                if (indexToUpdate < 0) return;
                tasksUpdate[indexToUpdate] = { ...taskUpdate };

                queryClient.setQueryData(
                    taskQueries.filter({ find: { instance_id: instance._id } }).queryKey,
                    tasksUpdate
                );
            }
        },
        [instance?._id, queryClient]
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
        bindEx: `wf.task`,
        bindKey: instance?._id ? `${instance?._id}.#` : undefined,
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
            <Box display="flex" my="4" alignItems="start">
                <ProjectAnalysesModalNew isOpen={newTaskIsOpen} onClose={() => setNewTaskIsOpen(false)} />
                <Button onClick={() => setNewTaskIsOpen(true)} leftIcon={<AddIcon />} colorScheme="primary" size="sm">
                    New analysis
                </Button>
            </Box>
            {(data ?? []).length === 0 && <Text color="warning">No analyses have been added yet</Text>}
            {(data ?? []).map((task) => (
                <ProjectAnalysisListItem key={task._id} {...task} />
            ))}
        </Box>
    );
}

export default ProjectAnalyses;
