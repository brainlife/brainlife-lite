import { IWebSocketMessage } from '@/hooks/useWebSocket';
import { initWebsocket, unsubscribeWebsocket } from '@/websocketManager';
import { useCallback, useEffect } from 'react';
import { useAddOrUpdateStoreTask, useCreateGraphFromState, useStoreTaskIdsMap } from '../store/Playground.store';

function useTasksWebsocket(instanceId: string | undefined) {
    const addOrUpdateTaskById = useAddOrUpdateStoreTask();
    const initFlowchartNodesAndEdges = useCreateGraphFromState();
    const taskIdsMap = useStoreTaskIdsMap();

    const handleOnOpen = useCallback((e: Event) => {
        console.log('ONOPEN', e);
    }, []);

    const handleOnMessage = useCallback(
        (e: IWebSocketMessage) => {
            console.log({ e });
            if (e.dinfo.exchange !== 'wf.task') return;
            const websocketTask = e.msg;
            if (!websocketTask.instance_id) return;
            if (websocketTask.service?.startsWith('brainlife/validator-')) {
                // if (websocketTask.status !== foundTask.status && websocketTask.status === 'finished') {
                //     // load products
                // }
                addOrUpdateTaskById(websocketTask);
            } else if (websocketTask.service === 'brainlife/app-archive-secondary') {
                // set secondary task
            } else if (websocketTask.config?._tid) {
                addOrUpdateTaskById(websocketTask);
                const hasTask = taskIdsMap.has(websocketTask._id || '');
                if (!hasTask) {
                    initFlowchartNodesAndEdges();
                    // load products
                }
            }
        },
        [addOrUpdateTaskById, initFlowchartNodesAndEdges, taskIdsMap]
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
