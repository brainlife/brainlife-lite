import useWebSocket, { IWebSocketMessage } from '@/hooks/useWebSocket';
import { useCallback } from 'react';
import {
    useAddOrUpdateTaskByTaskId,
    useGetInstanceTasksObj,
    useInitFlowchartNodesAndEdges,
} from '../store/Playground.store';

function useTasksWebsocket() {
    const instanceTasksObj = useGetInstanceTasksObj();
    const addOrUpdateTaskById = useAddOrUpdateTaskByTaskId();
    const initFlowchartNodesAndEdges = useInitFlowchartNodesAndEdges();

    const handleOnOpen = useCallback((e: Event) => {
        console.log('ONOPEN', e);
    }, []);

    const handleOnMessage = useCallback(
        (e: IWebSocketMessage) => {
            if (e.dinfo.exchange !== 'wf.task') return;
            console.log({ e });
            const websocketTask = e.msg;
            if (websocketTask.service?.startsWith('brainlife/validator-')) {
                // if (websocketTask.status !== foundTask.status && websocketTask.status === 'finished') {
                //     // load products
                // }
                addOrUpdateTaskById(websocketTask);
            } else if (websocketTask.service === 'brainlife/app-archive-secondary') {
                // set secondary task
            } else if (websocketTask.config?._tid) {
                addOrUpdateTaskById(websocketTask);
                const taskIndex = instanceTasksObj.tasks.findIndex((t) => t._id === websocketTask._id);
                if (taskIndex < 0) {
                    initFlowchartNodesAndEdges();
                    // load products
                }
            }
        },
        [addOrUpdateTaskById, initFlowchartNodesAndEdges, instanceTasksObj.tasks]
    );

    const handleOnClose = useCallback((e?: CloseEvent) => {
        console.log('ONECLOSE', e);
    }, []);

    const handleOnError = useCallback((e: Event) => {
        console.log('ONERROR', e);
    }, []);

    useWebSocket({
        bindEx: `wf.task`,
        bindKey: `${instanceTasksObj.instance._id}.#`,
        onOpen: handleOnOpen,
        onMessage: handleOnMessage,
        onClose: handleOnClose,
        onError: handleOnError,
    });
}

export default useTasksWebsocket;
