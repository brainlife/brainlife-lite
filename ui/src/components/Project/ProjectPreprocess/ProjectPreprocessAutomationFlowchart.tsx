import { useEffect, useMemo, useState } from 'react';
import ReactFlow, { Background, BackgroundVariant, Edge, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';
import { IPipeline } from '../../../hooks/useGetPipelines';
import FlowchartAppNode from '../../Flowchart/FlowchartAppNode';
import { constructAppNodesFromPipeline, constructDatatypeNodes } from '../../Flowchart/utils';
import FlowchartDatatypeOutputNode from '../../Flowchart/FlowchartDatatypeOutputNode';
import FlowchartDatatypeInputNode from '../../Flowchart/FlowchartDatatypeInputNode';

function ProjectPreprocessAutomationFlowchart(pipeline: IPipeline) {
    const nodeTypes = useMemo(
        () => ({
            AppNode: FlowchartAppNode,
            DatatypeOutputNode: FlowchartDatatypeOutputNode,
            DatatypeInputNode: FlowchartDatatypeInputNode,
        }),
        []
    );

    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);

    useEffect(() => {
        const appNodes = constructAppNodesFromPipeline(pipeline);
        const datatypeNodes = constructDatatypeNodes(pipeline);
    }, []);

    const initialNodes = [...constructAppNodesFromPipeline(pipeline)];
    const initialEdges = [{ id: 'edge-1', source: '1', target: '2' }];

    return (
        <div style={{ width: '100%', height: '100vh', marginBottom: '2rem' }}>
            <ReactFlow fitView nodeTypes={nodeTypes} nodes={initialNodes} edges={initialEdges}>
                <MiniMap />
                <Background variant={BackgroundVariant.Dots} gap={12} size={2} />
            </ReactFlow>
        </div>
    );
}

export default ProjectPreprocessAutomationFlowchart;
