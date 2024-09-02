import useWebSocket, { IWebSocketMessage } from '@/hooks/useWebSocket';
import { useCallback } from 'react';
import { useGetInstanceTasksObj, useSetInstanceTasksObj } from '../store/Playground.store';

function useTasksWebsocket() {
    const setInstanceTasksObj = useSetInstanceTasksObj();
    const instanceTasksObj = useGetInstanceTasksObj();

    const handleOnOpen = useCallback((e: Event) => {
        console.log('ONOPEN', e);
    }, []);

    const handleOnMessage = useCallback(
        (e: IWebSocketMessage) => {
            console.log({ e });
            if (!instanceTasksObj?.tasks) return;
            if (e.dinfo.exchange !== 'wf.task') return;

            const websocketTask = e.msg;
            if (websocketTask.service?.startsWith('brainlife/validator-')) {
                const foundTaskIndex = instanceTasksObj.tasks.findIndex((task) => task._id === websocketTask._id);
                if (foundTaskIndex < 0) {
                    setInstanceTasksObj({
                        ...instanceTasksObj,
                        tasks: [...instanceTasksObj.tasks, websocketTask],
                    });
                    return;
                }

                const foundTask = instanceTasksObj.tasks[foundTaskIndex];
                if (websocketTask.status !== foundTask.status && websocketTask.status === 'finished') {
                    // load products
                }

                const updatedTasks = [...instanceTasksObj.tasks];
                delete websocketTask.config;
                updatedTasks[foundTaskIndex] = {
                    ...updatedTasks[foundTaskIndex],
                    ...websocketTask,
                };
                setInstanceTasksObj({
                    ...instanceTasksObj,
                    tasks: updatedTasks,
                });
            } else if (websocketTask.service === 'brainlife/app-archive-secondary') {
                // set secondary task
            } else if (websocketTask.config?._tid) {
                const foundTaskIndex = instanceTasksObj.tasks.findIndex((task) => task._id === websocketTask._id);
                if (foundTaskIndex < 0) {
                    setInstanceTasksObj({
                        ...instanceTasksObj,
                        tasks: [...instanceTasksObj.tasks, websocketTask],
                    });
                    // load products
                    return;
                }
                const foundTask = instanceTasksObj.tasks[foundTaskIndex];
                if (websocketTask.status !== foundTask.status) {
                    // notify
                }
                const updatedTasks = [...instanceTasksObj.tasks];
                delete websocketTask.config;
                updatedTasks[foundTaskIndex] = {
                    ...updatedTasks[foundTaskIndex],
                    ...websocketTask,
                };
                setInstanceTasksObj({
                    ...instanceTasksObj,
                    tasks: updatedTasks,
                });
            }
        },
        [instanceTasksObj, setInstanceTasksObj]
    );

    const handleOnClose = useCallback((e?: CloseEvent) => {
        console.log('ONECLOSE', e);
    }, []);

    const handleOnError = useCallback((e: Event) => {
        console.log('ONERROR', e);
    }, []);

    useWebSocket({
        bindEx: `wf.task`,
        bindkKey: instanceTasksObj.instance._id ? `${instanceTasksObj.instance._id}.#` : undefined,
        onMessage: handleOnMessage,
        onClose: handleOnClose,
        onError: handleOnError,
        onOpen: handleOnOpen,
    });
}

export default useTasksWebsocket;
