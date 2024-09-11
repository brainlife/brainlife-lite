import { nodeTypes } from '@/features/ProjectWorkflowPlayground/components/Flowchart';
import FlowChartSideMenu from '@/features/ProjectWorkflowPlayground/components/FlowchartSideMenu';
import {
    useGetFlowchartEdges,
    useGetFlowchartNodes,
    useOnEdgesChange,
    useOnNodesChange,
} from '@/features/ProjectWorkflowPlayground/store/Playground.store';
import ReactFlow, { Background, BackgroundVariant, MiniMap } from 'reactflow';

function PipelineFlowchart() {
    const nodes = useGetFlowchartNodes();
    const edges = useGetFlowchartEdges();
    const onNodesChange = useOnNodesChange();
    const onEdgesChange = useOnEdgesChange();

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ReactFlow
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodesDraggable={false}
                selectionOnDrag={false}
                className="react-flow-nodes"
                fitView
                minZoom={0.1}
                maxZoom={4}
                multiSelectionKeyCode={null}
                nodeTypes={nodeTypes}
                nodes={nodes}
                edges={edges}
                onError={() => {}}
            >
                <MiniMap position="bottom-right" pannable />
                <Background variant={BackgroundVariant.Dots} size={1} />
                <FlowChartSideMenu />
            </ReactFlow>
        </div>
    );
}

export default PipelineFlowchart;
