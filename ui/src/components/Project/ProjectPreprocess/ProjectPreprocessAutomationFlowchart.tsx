import { useMemo } from 'react';
import ReactFlow, { Background, BackgroundVariant, MiniMap } from 'reactflow';
import 'reactflow/dist/style.css';
import { IPipeline } from '../../../hooks/useGetPipelines';
import FlowchartAppNode from '../../Flowchart/FlowchartAppNode';
import { constructAppNodesFromPipeline } from '../../Flowchart/utils';
import FlowchartDatatypeNode from '../../Flowchart/FlowchartDatatypeNode';

function ProjectPreprocessAutomationFlowchart(pipeline: IPipeline) {
    const nodeTypes = useMemo(() => ({ AppNode: FlowchartAppNode, DatatypeNode: FlowchartDatatypeNode }), []);
    const initialNodes = constructAppNodesFromPipeline(pipeline);

    const initialEdges = [{ id: 'el-2', source: '1', target: '2' }];

    return (
        <div style={{ width: '100%', height: '100vh', marginBottom: '2rem' }}>
            <ReactFlow nodeTypes={nodeTypes} nodes={initialNodes} edges={initialEdges}>
                <MiniMap />
                <Background variant={BackgroundVariant.Dots} gap={12} size={2} />
            </ReactFlow>
        </div>
    );
}

export default ProjectPreprocessAutomationFlowchart;
