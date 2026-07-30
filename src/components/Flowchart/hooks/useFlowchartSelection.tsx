import usePipelineSidePanelState from '@/features/ProjectProcessingPipeline/hooks/usePipelineSidePanelState';
import usePlaygroundSidePanelState from '@/features/ProjectPlayground/hooks/usePlaygroundSidePanelState';
import { useCallback, useEffect } from 'react';
import { Edge, Node, useOnSelectionChange, useReactFlow } from 'reactflow';
import {
    ENodeType,
    IPipelineAppNodeData,
    IPipelineDatatypeNodeData,
    IPlaygroundDatatypeNodeData,
    IPlaygroundTaskNodeData,
} from '../Flowchart.types';
import { useFocusNode } from '../store/Flowchart.store.actions';
import { useGetInstanceTasksObj } from '../store/Flowchart.store.getters';

function useFlowchartSelection() {
    const instanceTasks = useGetInstanceTasksObj();
    const { setNodes } = useReactFlow();
    const {
        openRulePanel,
        openDatatypePanel,
        close: closePipeline,
        selectedItem: selectedItemPipeline,
    } = usePipelineSidePanelState();
    const {
        openDatasetPanel,
        openTaskPanel,
        close: closePlayground,
        selectedItem: selectedItemPlayground,
    } = usePlaygroundSidePanelState();
    const focusNode = useFocusNode();
    const { fitView, setCenter } = useReactFlow();

    const isPlayground = !!instanceTasks;

    const onClose = useCallback(() => {
        setNodes((nodes) => {
            const nodesList = nodes.map((node) => ({
                ...node,
                selected: false,
            }));
            return nodesList;
        });
    }, [setNodes]);

    useEffect(() => {
        if (!selectedItemPipeline && !selectedItemPlayground) {
            setTimeout(() => {
                fitView({
                    maxZoom: 1,
                    duration: 500,
                    padding: 0.3,
                });
            }, 300);
            closePipeline();
            closePlayground();
            onClose();
        } else if (selectedItemPipeline) {
            setNodes((nodes) => {
                return nodes.map((node) => {
                    if (node.id === selectedItemPipeline.nodeId) {
                        return { ...node, selected: true };
                    }
                    return node;
                });
            });
        } else if (selectedItemPlayground) {
            setNodes((nodes) => {
                return nodes.map((node) => {
                    if (node.id === selectedItemPlayground.nodeId) {
                        return { ...node, selected: true };
                    }
                    return node;
                });
            });
        }
    }, [
        closePipeline,
        closePlayground,
        fitView,
        onClose,
        selectedItemPipeline,
        selectedItemPlayground,
        setCenter,
        setNodes,
    ]);

    const handleChange = useCallback(
        ({ nodes }: { nodes: Node[]; edges: Edge[] }) => {
            if (nodes && nodes[0] && nodes[0].dragging) return;

            if (nodes.length === 0) {
                closePipeline();
                closePlayground();
                return;
            }

            if (isPlayground) {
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
            } else {
                if (nodes[0].data.nodeType === ENodeType.TASK_OR_RULE) {
                    const node = nodes[0].data as IPipelineAppNodeData;
                    openRulePanel({
                        nodeId: nodes[0].id,
                        ruleId: node.ruleId,
                        type: 'automation',
                    });
                } else {
                    const node = nodes[0].data as IPipelineDatatypeNodeData;
                    openDatatypePanel({
                        nodeId: nodes[0].id,
                        datatypeId: node.datatypeId,
                        datatypeTags: node.datatypeTags,
                        type: 'datatype',
                    });
                }
            }

            setTimeout(() => {
                focusNode(nodes[0].id);
            }, 400);
        },
        [
            closePipeline,
            closePlayground,
            focusNode,
            isPlayground,
            openDatasetPanel,
            openDatatypePanel,
            openRulePanel,
            openTaskPanel,
        ]
    );

    useOnSelectionChange({
        onChange: handleChange,
    });
}

export default useFlowchartSelection;
