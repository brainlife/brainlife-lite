import { IEdgeData } from '@/components/Flowchart/Flowchart.types';
import { IProjectPipeline, IRule } from '@/models/Pipeline.model';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Edge, Node } from 'reactflow';
import type { PipelineGraph } from '../pipeline.types';
import { buildPipelineGraph } from './usePipelineGraph.graph';
import { pipelineGraphToReactFlow } from './usePipelineGraph.canvas';
import { applyViewSettings, IGraphViewSettings } from './usePipelineViewSettings';

function usePipelineGraph(
    rules: IRule[] | undefined,
    pipelines: IProjectPipeline | undefined,
    graphViewSettings: IGraphViewSettings
): {
    /** Full pipeline graph — used by the automations list (not affected by view settings). */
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

    // Always build from all live rules so the automations list is independent of view settings
    const graph: PipelineGraph = useMemo(() => {
        if (!rules) {
            return { nodes: [], edges: [], groups: [], listEntries: [] };
        }
        return buildPipelineGraph(rules, pipelines);
    }, [rules, pipelines]);

    const canvasGraph = useMemo(() => applyViewSettings(graph, graphViewSettings), [graph, graphViewSettings]);

    // Collapsed by default when multiple groups; a single group is expanded by default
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

    // Drop expand state for groups that no longer exist; expand when only one non-empty group remains
    useEffect(() => {
        const liveGroupIds = new Set(canvasGraph.groups.map((group) => group.id));
        const expandableGroups = canvasGraph.groups.filter((group) => group.ruleIds.length > 0);
        setExpandedGroupIds((previous) => {
            const next = new Set<string>();
            previous.forEach((groupId) => {
                if (liveGroupIds.has(groupId)) next.add(groupId);
            });
            if (expandableGroups.length === 1) {
                next.add(expandableGroups[0].id);
            }
            if (next.size === previous.size && [...next].every((groupId) => previous.has(groupId))) {
                return previous;
            }
            return next;
        });
    }, [canvasGraph.groups]);

    const [layoutedNodes, setLayoutedNodes] = useState<Node[]>([]);
    const [layoutedEdges, setLayoutedEdges] = useState<Edge<IEdgeData>[]>([]);
    const [isLayouting, setIsLayouting] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setIsLayouting(true);

        pipelineGraphToReactFlow(canvasGraph, rulesById, expandedGroupIds, {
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
    }, [canvasGraph, rulesById, expandedGroupIds, toggleGroupExpanded]);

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
