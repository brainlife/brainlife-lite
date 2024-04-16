import ReactFlow, { Background, BackgroundVariant, MiniMap, Panel } from 'reactflow';
import 'reactflow/dist/style.css';
import { IPipeline } from '../../../hooks/useGetPipelines';

function ProjectPreprocessAutomationFlowchart({ name, apps }: IPipeline) {
    const initialNodes = [
        { id: '1', position: { x: 0, y: 0 }, data: { label: '1' } },
        { id: '2', position: { x: 0, y: 100 }, data: { label: '2' } },
    ];

    const initialEdges = [{ id: 'el-2', source: '1', target: '2' }];

    return (
        <div style={{ width: '100%', height: '100vh' }}>
            <ReactFlow nodes={initialNodes} edges={initialEdges}>
                <MiniMap />
                <Background variant={BackgroundVariant.Dots} gap={12} size={2} />
            </ReactFlow>
        </div>
    );
}

export default ProjectPreprocessAutomationFlowchart;
