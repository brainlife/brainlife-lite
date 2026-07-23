import { IWebSocketMessage } from '@/hooks/useWebSocket';
import { legacyInitWebsocket, legacyUnsubscribeWebsocket } from '@/legacyWebsocketManager';
import { useCallback, useEffect, useMemo } from 'react';
import { EBrainlifeServiceName, ETaskStatus, ITask } from '@/models/Instance.model';
import { useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useAddOrUpdateStoreTask, useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import { datasetQueries } from '@/hooks/datasetQueries';
import { useAuth } from '@/contexts/AuthContext';
import { useGetInstanceTasksObj } from '@/components/Flowchart/store/Flowchart.store.getters';

function useTasksWebsocket(instanceId: string | undefined) {
    const { auth } = useAuth();
    const addOrUpdateTaskById = useAddOrUpdateStoreTask();
    const initFlowchartNodesAndEdges = useCreateGraphFromState();
    const instanceTasks = useGetInstanceTasksObj();
    const queryClient = useQueryClient();
    const { projectId } = useParams<{ projectId: string }>();

    const taskIdsMap = useMemo(() => {
        const map = new Map<string, ITask>();
        instanceTasks?.tasks.forEach((task) => {
            if (task._id) map.set(task._id, task);
        });
        return map;
    }, [instanceTasks]);

    const handleOnOpen = useCallback((e: Event) => {
        console.log('ONOPEN', e);
    }, []);

    const handleOnMessage = useCallback(
        (e: IWebSocketMessage) => {
            if (e.dinfo.exchange !== 'wf.task') return;
            const websocketTask = e.msg;
            if (!websocketTask.instance_id) return;
            if (websocketTask.service?.startsWith(EBrainlifeServiceName.STARTSWITHVALIDATORSTR)) {
                // if (websocketTask.status !== foundTask.status && websocketTask.status === 'finished') {
                //     // load products
                // }
                addOrUpdateTaskById(websocketTask);
            } else if (websocketTask.service === EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY) {
                // set secondary task
            } else if (websocketTask.service === EBrainlifeServiceName.BRAINLIFEAPPARCHIVE) {
                // the archive task status is being updated, if it's finished then we should trigger a requery of datasets as new ones have been added
                if (websocketTask.status === ETaskStatus.FINISHED) {
                    queryClient.refetchQueries({
                        queryKey: datasetQueries.project.id(projectId, undefined).queryKey,
                    });
                    queryClient.invalidateQueries({
                        queryKey: datasetQueries.project.count(projectId).queryKey,
                    });
                }
            } else if (websocketTask.config?._tid) {
                addOrUpdateTaskById(websocketTask);
                const hasTask = taskIdsMap.has(websocketTask._id || '');
                if (!hasTask) {
                    initFlowchartNodesAndEdges(new URLSearchParams());
                    // load products
                }
            }
        },
        [addOrUpdateTaskById, initFlowchartNodesAndEdges, projectId, queryClient, taskIdsMap]
    );

    const handleOnClose = useCallback((e?: CloseEvent) => {
        console.log('ONECLOSE', e);
    }, []);

    const handleOnError = useCallback((e: Event) => {
        console.log('ONERROR', e);
    }, []);

    legacyInitWebsocket(
        `wf.task`,
        instanceId ? `${instanceId}.#` : undefined,
        auth.jwt,
        handleOnOpen,
        handleOnError,
        handleOnClose,
        handleOnMessage
    );

    useEffect(() => {
        return () => {
            legacyUnsubscribeWebsocket(instanceId ? `${instanceId}.#` : undefined);
        };
    }, [instanceId]);
}

export default useTasksWebsocket;
