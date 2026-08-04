import { IEdgeData } from '@/components/Flowchart/Flowchart.types';
import { IProjectPipeline, IRule } from '@/models/Pipeline.model';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Edge, Node } from 'reactflow';
import { buildPipelineGraph, PipelineGraph } from '../pipelineGraph';
import { pipelineGraphToReactFlow } from '../pipelineGraphToReactFlow';

function usePipelineGraph(
    rules: IRule[] | undefined,
    pipelines: IProjectPipeline | undefined
): {
    graph: PipelineGraph;
    layoutedNodes: Node[];
    layoutedEdges: Edge<IEdgeData>[];
    rulesById: Map<string, IRule>;
    isLayouting: boolean;
    expandedGroupIds: ReadonlySet<string>;
    toggleGroupExpanded: (groupId: string) => void;
} {
    const rulesById = useMemo(() => {
        const map = new Map<string, IRule>();
        (rules || []).forEach((rule) => {
            if (rule._id) map.set(rule._id, rule);
        });
        return map;
    }, [rules]);

    const graph = useMemo(() => {
        if (!rules) {
            return { nodes: [], edges: [], groups: [] } satisfies PipelineGraph;
        }
        return buildPipelineGraph(rules, pipelines);
    }, [rules, pipelines]);

    // Collapsed by default; user expands individual groups on the canvas
    const [expandedGroupIds, setExpandedGroupIds] = useState<ReadonlySet<string>>(() => new Set());

    const toggleGroupExpanded = useCallback((groupId: string) => {
        setExpandedGroupIds((previous) => {
            const next = new Set(previous);
            if (next.has(groupId)) {
                next.delete(groupId);
            } else {
                next.add(groupId);
            }
            return next;
        });
    }, []);

    // Drop expand state for groups that no longer exist
    useEffect(() => {
        const liveGroupIds = new Set(graph.groups.map((group) => group.id));
        setExpandedGroupIds((previous) => {
            let changed = false;
            const next = new Set<string>();
            previous.forEach((groupId) => {
                if (liveGroupIds.has(groupId)) {
                    next.add(groupId);
                } else {
                    changed = true;
                }
            });
            return changed ? next : previous;
        });
    }, [graph.groups]);

    const [layoutedNodes, setLayoutedNodes] = useState<Node[]>([]);
    const [layoutedEdges, setLayoutedEdges] = useState<Edge<IEdgeData>[]>([]);
    const [isLayouting, setIsLayouting] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setIsLayouting(true);

        pipelineGraphToReactFlow(graph, rulesById, expandedGroupIds, {
            onToggleGroupExpanded: toggleGroupExpanded,
        })
            .then(({ nodes, edges }) => {
                if (cancelled) return;
                setLayoutedNodes(nodes);
                setLayoutedEdges(edges);
            })
            .catch((error) => {
                console.error('Pipeline ELK layout failed', error);
                if (!cancelled) {
                    setLayoutedNodes([]);
                    setLayoutedEdges([]);
                }
            })
            .finally(() => {
                if (!cancelled) setIsLayouting(false);
            });

        return () => {
            cancelled = true;
        };
    }, [graph, rulesById, expandedGroupIds, toggleGroupExpanded]);

    return {
        graph,
        layoutedNodes,
        layoutedEdges,
        rulesById,
        isLayouting,
        expandedGroupIds,
        toggleGroupExpanded,
    };
}

export default usePipelineGraph;
