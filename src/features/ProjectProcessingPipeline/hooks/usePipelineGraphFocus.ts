import { FlowchartNodeType } from '@/components/Flowchart/Flowchart.types';
import { useEffect, useMemo, useRef } from 'react';
import type { Node } from 'reactflow';
import { useReactFlow, type SetCenter } from 'reactflow';
import { useNodeSelection } from '../contexts/NodeSelectionContext';
import type { IPipelineAppNodeData } from '../pipeline.types';
import { APP_NODE_HEIGHT, APP_NODE_WIDTH } from './usePipelineGraph.defs';

type GetNode = (id: string) => Node | undefined;

/**
 * Centers the viewport on a canvas node. Nested app nodes use parent-relative
 * positions; this resolves absolute flow coords for setCenter.
 * @returns false if the node is not in the React Flow instance yet
 */
export function focusSelectedNode(nodeId: string, getNode: GetNode, setCenter: SetCenter): boolean {
    const node = getNode(nodeId);
    if (!node) return false;

    let x = node.position.x;
    let y = node.position.y;
    if (node.positionAbsolute) {
        x = node.positionAbsolute.x;
        y = node.positionAbsolute.y;
    } else if (node.parentId) {
        let parentId: string | undefined = node.parentId;
        while (parentId) {
            const parent = getNode(parentId);
            if (!parent) break;
            x += parent.position.x;
            y += parent.position.y;
            parentId = parent.parentId;
        }
    }

    const width = node.width ?? APP_NODE_WIDTH;
    const height = node.height ?? APP_NODE_HEIGHT;
    setCenter(x + width / 2, y + height / 2, {
        zoom: 0.6,
        duration: 500,
    });
    return true;
}

/**
 * Centers the viewport when `focusedRuleId` changes (URL selection / focusRule).
 */
export default function usePipelineGraphFocus(nodes: Node[]) {
    const { fitView, getNode, setCenter } = useReactFlow();
    const { focusedRuleId } = useNodeSelection();
    const prevFocusedCanvasNodeIdRef = useRef<string | null>(null);

    const focusedCanvasNodeId = useMemo(() => {
        if (!focusedRuleId) return null;
        const match = nodes.find((node) => {
            if (node.type !== FlowchartNodeType.PipelineAppNode) return false;
            const data = node.data as IPipelineAppNodeData;
            return data.ruleId === focusedRuleId || (data.ruleIds?.includes(focusedRuleId) ?? false);
        });
        return match?.id ?? null;
    }, [nodes, focusedRuleId]);

    useEffect(() => {
        if (focusedCanvasNodeId) {
            // Retry shortly in case React Flow hasn't measured the node yet
            if (!focusSelectedNode(focusedCanvasNodeId, getNode, setCenter)) {
                const timeoutId = window.setTimeout(() => {
                    focusSelectedNode(focusedCanvasNodeId, getNode, setCenter);
                }, 250);
                prevFocusedCanvasNodeIdRef.current = focusedCanvasNodeId;
                return () => window.clearTimeout(timeoutId);
            }
            prevFocusedCanvasNodeIdRef.current = focusedCanvasNodeId;
            return;
        }

        if (prevFocusedCanvasNodeIdRef.current) {
            prevFocusedCanvasNodeIdRef.current = null;
            const timeoutId = window.setTimeout(() => {
                fitView({ maxZoom: 1, duration: 500, padding: 0.3 });
            }, 200);
            return () => window.clearTimeout(timeoutId);
        }
    }, [fitView, focusedCanvasNodeId, getNode, setCenter]);
}
