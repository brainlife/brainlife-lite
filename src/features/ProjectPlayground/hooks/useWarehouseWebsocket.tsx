import useWebSocket, { IWebSocketMessage } from '@/hooks/useWebSocket';
import { useCallback } from 'react';
import { useParams } from 'react-router-dom';

function useWarehouseWebsocket() {
    const { projectId } = useParams<{ projectId: string }>();

    const handleOnOpen = useCallback((e: Event) => {
        console.log('ONOPEN', e);
    }, []);

    const handleOnMessage = useCallback((e: IWebSocketMessage) => {
        console.log({ e });
        // if (!instanceTasksObj?.tasks) return;
        // if (e.dinfo.exchange === 'warehouse') {
        //     console.log({ warehouseMsg: e });
        // }
    }, []);

    const handleOnClose = useCallback((e?: CloseEvent) => {
        console.log('ONECLOSE', e);
    }, []);

    const handleOnError = useCallback((e: Event) => {
        console.log('ONERROR', e);
    }, []);

    useWebSocket<IWebSocketMessage>({
        bindEx: `wf.task`,
        bindKey: `dataset.*.*.${projectId}.#`,
        onMessage: handleOnMessage,
        onClose: handleOnClose,
        onError: handleOnError,
        onOpen: handleOnOpen,
    });
}

export default useWarehouseWebsocket;
