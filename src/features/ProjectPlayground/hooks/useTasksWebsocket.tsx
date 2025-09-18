import { IWebSocketMessage } from '@/hooks/useWebSocket';
import { initWebsocket, unsubscribeWebsocket } from '@/websocketManager';
import { useCallback, useEffect } from 'react';
import { EBrainlifeServiceName, ETaskStatus } from '@/models/Instance.model';
import { useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useAddOrUpdateStoreTask, useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import { useStoreTaskIdsMap } from '@/components/Flowchart/store/Flowchart.store.getters';
import { datasetQueries } from '@/hooks/datasetQueries';
import { useAuth } from '@/contexts/AuthContext';

function useTasksWebsocket(instanceId: string | undefined) {
    const { auth } = useAuth();
    const addOrUpdateTaskById = useAddOrUpdateStoreTask();
    const initFlowchartNodesAndEdges = useCreateGraphFromState();
    const taskIdsMap = useStoreTaskIdsMap();
    const queryClient = useQueryClient();
    const { projectId } = useParams<{ projectId: string }>();

    const handleOnOpen = useCallback((e: Event) => {
        console.log('ONOPEN', e);
    }, []);

    const handleOnMessage = useCallback(
        (e: IWebSocketMessage) => {
            console.log({ e });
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
                }
            } else if (websocketTask.config?._tid) {
                addOrUpdateTaskById(websocketTask);
                const hasTask = taskIdsMap.has(websocketTask._id || '');
                if (!hasTask) {
                    initFlowchartNodesAndEdges();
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

    initWebsocket(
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
            unsubscribeWebsocket(instanceId ? `${instanceId}.#` : undefined);
        };
    }, [instanceId]);
}

export default useTasksWebsocket;
