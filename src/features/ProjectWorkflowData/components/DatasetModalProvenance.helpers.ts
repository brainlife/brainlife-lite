import { getLayoutedElements } from '@/components/Flowchart/Flowchart.utils';
import { IProv } from '@/hooks/useGetDatasetProvenance';
import * as dagre from '@dagrejs/dagre';
import { Edge, Node } from 'reactflow';

export const createGraphFromProv = (prov: IProv | undefined) => {
    const nodes: Node<IProv['nodes'][0]>[] = [];
    const edges: Edge<IProv['edges'][0]>[] = [];

    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({
        rankdir: 'TB',
        ranksep: 100,
        nodesep: 100,
        align: 'DR',
    });

    prov?.nodes.forEach((node) => {
        if (!node.idx) return;

        const newNode: Node<IProv['nodes'][0]> = {
            id: node.idx.toString(),
            type: 'default',
            data: node,
            position: { x: 0, y: 0 },
            width: 100,
            height: 100,
        };

        nodes.push(newNode);
        dagreGraph.setNode(node.idx.toString(), { ...newNode } as dagre.Label);
    });

    prov?.edges.forEach((edge) => {
        if (!edge.from || !edge.to) return;

        const newEdge: Edge<IProv['edges'][0]> = {
            id: `${edge.from}-${edge.to}`,
            source: edge.from.toString(),
            // sourceHandle: `${edge.from.toString()}:output`,
            target: edge.to.toString(),
            // targetHandle: `${edge.to.toString()}:input`,
            data: edge,
            type: 'default',
            style: { stroke: 'darkgray', strokeWidth: '2px' },
        };
        edges.push(newEdge);
        dagreGraph.setEdge(newEdge.source, newEdge.target);
    });

    dagre.layout(dagreGraph);

    const { layoutedEdges, layoutedNodes } = getLayoutedElements(dagreGraph, nodes, edges);

    return {
        nodes: layoutedNodes,
        edges: layoutedEdges,
    };
};
