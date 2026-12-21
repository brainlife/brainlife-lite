import { IRule } from '@/domains/rule/Rule.model';
import { IProjectPipeline } from '@/domains/rule/Pipeline.model';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Edge, Node } from 'reactflow';
import type { IPipelineEdgeData, PipelineGraph } from '@/domains/pipeline/PipelineGraph.model';
import { buildPipelineGraph } from '@/features/ProjectProcessingPipeline/Graph/pipelineGraph.graph';
import { pipelineGraphToCanvas } from './usePipelineGraph.canvas';
import {
    applyViewSettings,
    IGraphViewSettings,
} from '@/features/ProjectProcessingPipeline/Graph/usePipelineViewSettings';

function reconcileExpandedGroupIds(
    previous: ReadonlySet<string>,
    groups: PipelineGraph['groups']
): ReadonlySet<string> {
    const liveGroupIds = new Set(groups.map((group) => group.id));
    const expandableGroups = groups.filter((group) => group.ruleIds.length > 0);
    const next = new Set<string>();
    previous.forEach((groupId) => {
        if (liveGroupIds.has(groupId)) next.add(groupId);
    });
    if (expandableGroups.length === 1) {
        next.add(expandableGroups[0].id);
    }
    expandableGroups.forEach((group) => {
        if (group.ruleIds.length === 1) next.add(group.id);
    });
    if (next.size === previous.size && [...next].every((groupId) => previous.has(groupId))) {
        return previous;
    }
    return next;
}

function usePipelineGraph(
    rules: IRule[] | undefined,
    pipelines: IProjectPipeline | undefined,
    graphViewSettings: IGraphViewSettings
): {
    /** Full pipeline graph — used by the automations list (not affected by view settings). */
    graph: PipelineGraph;
    layoutedNodes: Node[];
    layoutedEdges: Edge<IPipelineEdgeData>[];
    rulesById: Map<string, IRule>;
    isLayouting: boolean;
    expandedGroupIds: ReadonlySet<string>;
    toggleGroupExpanded: (groupId: string, options?: { expand?: boolean }) => void;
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

    // Collapsed by default; auto-expand sole groups and any group with a single rule
    const [expandedGroupIds, setExpandedGroupIds] = useState<ReadonlySet<string>>(() => new Set());

    const toggleGroupExpanded = useCallback((groupId: string, options?: { expand?: boolean }) => {
        setExpandedGroupIds((previous) => {
            if (options?.expand) {
                if (previous.has(groupId)) return previous;
                const next = new Set(previous);
                next.add(groupId);
                return next;
            }
            const next = new Set(previous);
            if (next.has(groupId)) {
                next.delete(groupId);
            } else {
                next.add(groupId);
            }
            return next;
        });
    }, []);

    // Drop expand state for groups that no longer exist; auto-expand sole / single-rule groups
    const [prevGroups, setPrevGroups] = useState<PipelineGraph['groups'] | null>(null);
    if (prevGroups !== canvasGraph.groups) {
        setPrevGroups(canvasGraph.groups);
        setExpandedGroupIds((previous) => reconcileExpandedGroupIds(previous, canvasGraph.groups));
    }

    const [layoutedNodes, setLayoutedNodes] = useState<Node[]>([]);
    const [layoutedEdges, setLayoutedEdges] = useState<Edge<IPipelineEdgeData>[]>([]);
    const [isLayouting, setIsLayouting] = useState(false);

    useEffect(() => {
        let cancelled = false;
        setIsLayouting(true);

        pipelineGraphToCanvas(canvasGraph, rulesById, expandedGroupIds, {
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
