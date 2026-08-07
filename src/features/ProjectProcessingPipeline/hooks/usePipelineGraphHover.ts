import { useCallback, useMemo, useState } from 'react';
import type { Edge, Node } from 'reactflow';
import type { IPipelineEdgeData } from '../pipeline.types';

/**
 * Neighborhood highlighting on hover: fade nodes/edges not connected to the
 * hovered node (including expanded-group children and their internal edges).
 */
export default function usePipelineGraphHover(
    nodes: Node[],
    edges: Edge<IPipelineEdgeData>[]
): {
    displayNodes: Node[];
    displayEdges: Edge<IPipelineEdgeData>[];
    onNodeMouseEnter: (_event: React.MouseEvent, node: Node) => void;
    onNodeMouseLeave: () => void;
} {
    const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

    const { displayNodes, displayEdges } = useMemo(() => {
        if (!hoveredNodeId) return { displayNodes: nodes, displayEdges: edges };

        // Expanded group hover must keep internal app→app edges, not only group-port edges
        const childIdsOfHovered = new Set(
            nodes.filter((node) => node.parentId === hoveredNodeId).map((node) => node.id)
        );
        const hoveredParentId = nodes.find((node) => node.id === hoveredNodeId)?.parentId;

        const highlightedEdges = edges.filter((edge) => {
            if (edge.source === hoveredNodeId || edge.target === hoveredNodeId) return true;
            return childIdsOfHovered.has(edge.source) && childIdsOfHovered.has(edge.target);
        });
        if (highlightedEdges.length === 0) return { displayNodes: nodes, displayEdges: edges };

        const highlightedEdgeIds = new Set(highlightedEdges.map((edge) => edge.id));
        const neighborNodeIds = new Set<string>([hoveredNodeId, ...childIdsOfHovered]);
        if (hoveredParentId) neighborNodeIds.add(hoveredParentId);
        highlightedEdges.forEach((edge) => {
            neighborNodeIds.add(edge.source);
            neighborNodeIds.add(edge.target);
        });
        // Keep containers of highlighted nodes, and children of highlighted groups
        nodes.forEach((node) => {
            if (neighborNodeIds.has(node.id) && node.parentId) neighborNodeIds.add(node.parentId);
        });
        nodes.forEach((node) => {
            if (node.parentId && neighborNodeIds.has(node.parentId)) neighborNodeIds.add(node.id);
        });

        return {
            displayNodes: nodes.map((node) =>
                neighborNodeIds.has(node.id) ? node : { ...node, style: { ...node.style, opacity: 0.2 } }
            ),
            displayEdges: edges.map((edge) =>
                highlightedEdgeIds.has(edge.id)
                    ? { ...edge, style: { ...edge.style, opacity: 1 } }
                    : { ...edge, style: { ...edge.style, opacity: 0.05 } }
            ),
        };
    }, [edges, hoveredNodeId, nodes]);

    const onNodeMouseEnter = useCallback((_event: React.MouseEvent, node: Node) => {
        setHoveredNodeId(node.id);
    }, []);

    const onNodeMouseLeave = useCallback(() => {
        setHoveredNodeId(null);
    }, []);

    return { displayNodes, displayEdges, onNodeMouseEnter, onNodeMouseLeave };
}
