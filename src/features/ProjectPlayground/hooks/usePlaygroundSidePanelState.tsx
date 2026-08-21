import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type TPlaygroundTaskSelectionType = {
    type: 'task';
    nodeId: string;
    taskId: string;
} | null;

export type TPlaygroundDatasetSelectionType = {
    type: 'dataset';
    nodeId: string;
    inputOrOutputId: string;
    taskId: string;
} | null;

function usePlaygroundSidePanelState() {
    const [searchParams, setSearchParams] = useSearchParams();

    const openTaskPanel = useCallback(
        (selectedItem: TPlaygroundTaskSelectionType) => {
            searchParams.set('type', selectedItem?.type ?? '');
            searchParams.set('nodeId', selectedItem?.nodeId ?? '');
            searchParams.set('taskId', selectedItem?.taskId ?? '');
            setSearchParams(searchParams);
        },
        [searchParams, setSearchParams]
    );

    const openDatasetPanel = useCallback(
        (selectedItem: TPlaygroundDatasetSelectionType) => {
            searchParams.set('type', selectedItem?.type ?? '');
            searchParams.set('nodeId', selectedItem?.nodeId ?? '');
            searchParams.set('inputOrOutputId', selectedItem?.inputOrOutputId ?? '');
            searchParams.set('taskId', selectedItem?.taskId ?? '');
            setSearchParams(searchParams);
        },
        [searchParams, setSearchParams]
    );

    const close = useCallback(() => {
        const panelKeys = ['type', 'nodeId', 'taskId', 'inputOrOutputId'] as const;
        if (!panelKeys.some((key) => searchParams.has(key))) return;

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                for (const key of panelKeys) {
                    next.delete(key);
                }
                return next;
            },
            { replace: true }
        );
    }, [searchParams, setSearchParams]);

    const selectedTaskItem: TPlaygroundTaskSelectionType | undefined = useMemo(() => {
        const type = searchParams.get('type');
        const nodeId = searchParams.get('nodeId');
        const taskId = searchParams.get('taskId');

        if (type !== 'task' || !nodeId || !taskId) return undefined;

        return {
            type: 'task',
            nodeId,
            taskId,
        };
    }, [searchParams]);

    const selectedDatasetItem: TPlaygroundDatasetSelectionType | undefined = useMemo(() => {
        const type = searchParams.get('type');
        const nodeId = searchParams.get('nodeId');
        const inputOrOutputId = searchParams.get('inputOrOutputId');
        const taskId = searchParams.get('taskId');

        if (type !== 'dataset' || !nodeId || !inputOrOutputId || !taskId) return undefined;

        return {
            type: 'dataset',
            nodeId,
            inputOrOutputId,
            taskId,
        };
    }, [searchParams]);

    const selectedItem = selectedTaskItem || selectedDatasetItem;

    return {
        openTaskPanel,
        openDatasetPanel,
        close,
        selectedItem,
        size: 0.6, // we have no need for dependent sizing for now
    };
}

export default usePlaygroundSidePanelState;
