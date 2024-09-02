import useWebSocket, { IWebSocketMessage } from '@/hooks/useWebSocket';
import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { useGetInstanceTasksObj } from '../store/Playground.store';

function useWarehouseWebsocket() {
    const { projectId } = useParams<{ projectId: string }>();
    const instanceTasksObj = useGetInstanceTasksObj();

    const handleOnOpen = useCallback((e: Event) => {
        console.log('ONOPEN', e);
    }, []);

    const handleOnMessage = useCallback(
        (e: IWebSocketMessage) => {
            console.log({ e });
            if (!instanceTasksObj?.tasks) return;
            if (e.dinfo.exchange === 'warehouse') {
                console.log({ warehouseMsg: e });
            }
        },
        [instanceTasksObj]
    );

    const handleOnClose = useCallback((e?: CloseEvent) => {
        console.log('ONECLOSE', e);
    }, []);

    const handleOnError = useCallback((e: Event) => {
        console.log('ONERROR', e);
    }, []);

    useWebSocket({
        bindEx: `wf.task`,
        bindkKey: `dataset.*.*.${projectId}.#`,
        onMessage: handleOnMessage,
        onClose: handleOnClose,
        onError: handleOnError,
        onOpen: handleOnOpen,
    });
}

export default useWarehouseWebsocket;
