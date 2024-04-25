import * as dagre from '@dagrejs/dagre';
import { useEffect, useMemo, useState } from 'react';
import ReactFlow, { Background, BackgroundVariant, Edge, MiniMap, Node, ReactFlowProvider } from 'reactflow';
import 'reactflow/dist/style.css';
import { IDataType } from '../../../hooks/useGetDataTypes';
import { IApp, IPipeline } from '../../../hooks/useGetPipelines';
import FlowchartAppNode from '../../Flowchart/FlowchartAppNode';
import FlowchartDatatypeOutputNode from '../../Flowchart/FlowchartDatatypeOutputNode';
import { DATATYPE_NODE_WIDTH, FlowchartNodeType, constructAppNodesFromPipeline } from '../../Flowchart/utils';
import FLowchartDatatypeInputNode from '../../Flowchart/FlowchartDatatypeInputNode';

const dagreGraph = new dagre.graphlib.Graph({ compound: true });
dagreGraph.setDefaultEdgeLabel(() => ({}));
dagreGraph.setGraph({ rankdir: 'LR', ranksep: DATATYPE_NODE_WIDTH - 70, align: 'UL' });

function ProjectPreprocessAutomationFlowchart(pipeline: IPipeline) {
    const nodeTypes = useMemo(
        () => ({
            [FlowchartNodeType.AppNode]: FlowchartAppNode,
            [FlowchartNodeType.DatatypeOutputNode]: FlowchartDatatypeOutputNode,
            [FlowchartNodeType.DatatypeInputNode]: FLowchartDatatypeInputNode,
        }),
        []
    );

    const [nodes, setNodes] = useState<Node<IApp | IDataType>[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);

    useEffect(() => {
        const { nodes, edges } = constructAppNodesFromPipeline(dagreGraph, pipeline);
        // const appEdges = constructAppEdgesFromPipeline();

        // const { layoutedNodes, layoutedEdges } = getLayoutedElements(dagreGraph, appNodes, appEdges);

        setNodes(nodes);
        setEdges(edges);
    }, [pipeline]);

    if (pipeline.apps.length === 0) {
        return (
            <div style={{ color: 'orange' }}>No apps! Use the button on the right to add apps to this automation</div>
        );
    }

    return (
        <div style={{ width: '100%', height: '90vh', marginBottom: '2rem' }}>
            <ReactFlowProvider>
                <ReactFlow
                    defaultViewport={{ x: 0, y: 0, zoom: 0.6 }}
                    nodeTypes={nodeTypes}
                    nodes={nodes}
                    edges={edges}
                >
                    <MiniMap pannable />
                    <Background variant={BackgroundVariant.Dots} gap={12} size={2} />
                </ReactFlow>
            </ReactFlowProvider>
        </div>
    );
}

export default ProjectPreprocessAutomationFlowchart;
