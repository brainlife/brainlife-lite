import { ITask } from '@/domains/instance/Instance.model';
import { useEffect, useMemo, useState } from 'react';
import { Edge, Node } from 'reactflow';
import type { IProcessEditorEdgeData, ProcessGraph } from '@/domains/instance/ProcessGraph.model';
import { processGraphToCanvas } from './useProcessEditorGraph.canvas';
import { buildProcessGraph } from '@/domains/instance/useProcessEditorGraph.graph';
import useProcessEditorSetup from '@/domains/instance/useProcessEditorSetup';

function useProcessEditorGraph(instanceId: string | undefined): {
    graph: ProcessGraph;
    layoutedNodes: Node[];
    layoutedEdges: Edge<IProcessEditorEdgeData>[];
    tasksById: Map<string, ITask>;
    isLoading: boolean;
    isError: boolean;
    isLayouting: boolean;
} {
    const { tasks, datasets, datatypesMap, tasksById, isLoading, isError } = useProcessEditorSetup(instanceId);

    const graph = useMemo(() => buildProcessGraph(tasks, datasets, datatypesMap), [datasets, datatypesMap, tasks]);

    const [layoutedNodes, setLayoutedNodes] = useState<Node[]>([]);
    const [layoutedEdges, setLayoutedEdges] = useState<Edge<IProcessEditorEdgeData>[]>([]);
    const [isLayouting, setIsLayouting] = useState(false);

    useEffect(() => {
        let cancelled = false;
        if (graph.nodes.length === 0) {
            setLayoutedNodes([]);
            setLayoutedEdges([]);
            setIsLayouting(false);
            return;
        }

        setIsLayouting(true);
        processGraphToCanvas(graph, tasksById)
            .then(({ nodes, edges }) => {
                if (cancelled) return;
                setLayoutedNodes(nodes);
                setLayoutedEdges(edges);
            })
            .catch((error) => {
                console.error('Process editor ELK layout failed', error);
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
    }, [graph, tasksById]);

    return {
        graph,
        layoutedNodes,
        layoutedEdges,
        tasksById,
        isLoading: isLoading,
        isError: isError,
        isLayouting,
    };
}

export default useProcessEditorGraph;
