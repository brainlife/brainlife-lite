import usePlaygroundSidePanelState from '@/features/ProjectPlayground/hooks/usePlaygroundSidePanelState';
import { useCallback, useEffect } from 'react';
import { Edge, Node, useOnSelectionChange, useReactFlow } from 'reactflow';
import { ENodeType, IPlaygroundDatatypeNodeData, IPlaygroundTaskNodeData } from '../Flowchart.types';
import { useFocusNode } from '../store/Flowchart.store.actions';
import { useGetInstanceTasksObj } from '../store/Flowchart.store.getters';

/**
 * Playground-only selection ↔ URL side panel sync.
 * Pipeline selection is handled by PipelineFlowchart + usePipelineSelection.
 */
function useFlowchartSelection() {
    const instanceTasks = useGetInstanceTasksObj();
    const { setNodes } = useReactFlow();
    const {
        openDatasetPanel,
        openTaskPanel,
        close: closePlayground,
        selectedItem: selectedItemPlayground,
    } = usePlaygroundSidePanelState();
    const focusNode = useFocusNode();
    const { fitView } = useReactFlow();

    const isPlayground = !!instanceTasks;

    const onClose = useCallback(() => {
        setNodes((nodes) => {
            return nodes.map((node) => ({
                ...node,
                selected: false,
            }));
        });
    }, [setNodes]);

    useEffect(() => {
        if (!isPlayground) return;

        if (!selectedItemPlayground) {
            setTimeout(() => {
                fitView({
                    maxZoom: 1,
                    duration: 500,
                    padding: 0.3,
                });
            }, 300);
            closePlayground();
            onClose();
        } else {
            setNodes((nodes) => {
                return nodes.map((node) => {
                    if (node.id === selectedItemPlayground.nodeId) {
                        return { ...node, selected: true };
                    }
                    return node;
                });
            });
        }
    }, [closePlayground, fitView, isPlayground, onClose, selectedItemPlayground, setNodes]);

    const handleChange = useCallback(
        ({ nodes }: { nodes: Node[]; edges: Edge[] }) => {
            if (!isPlayground) return;
            if (nodes && nodes[0] && nodes[0].dragging) return;

            if (nodes.length === 0) {
                closePlayground();
                return;
            }

            if (nodes[0].data.nodeType === ENodeType.TASK_OR_RULE) {
                const node = nodes[0].data as IPlaygroundTaskNodeData;
                openTaskPanel({
                    nodeId: nodes[0].id,
                    taskId: node.task?._id || '',
                    type: 'task',
                });
            } else {
                const node = nodes[0].data as IPlaygroundDatatypeNodeData;
                openDatasetPanel({
                    nodeId: nodes[0].id,
                    inputOrOutputId: node.config.id || '',
                    taskId: node.taskId || '',
                    type: 'dataset',
                });
            }

            setTimeout(() => {
                focusNode(nodes[0].id);
            }, 400);
        },
        [closePlayground, focusNode, isPlayground, openDatasetPanel, openTaskPanel]
    );

    useOnSelectionChange({
        onChange: handleChange,
    });
}

export default useFlowchartSelection;
