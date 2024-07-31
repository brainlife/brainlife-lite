import { IProjectPipelineGroup } from '@/models/Pipeline.model';
import { Box, Heading, Skeleton, Text } from '@chakra-ui/react';
import * as dagre from '@dagrejs/dagre';
import FlowchartAppNode from '@features/ProjectWorkflowPipeline/components/FlowchartAppNode';
import FlowchartCallbacks from '@features/ProjectWorkflowPipeline/components/FlowchartCallbacks';
import FlowchartDatatypeNode from '@features/ProjectWorkflowPipeline/components/FlowchartDatatypeNode';
import FlowChartSideMenu from '@features/ProjectWorkflowPipeline/components/FlowchartSideMenu';
import '@features/ProjectWorkflowPipeline/components/ProjectWorkflowAutomationFlowchart.styles.css';
import useGetInstancesFromIds from '@features/ProjectWorkflowPipeline/hooks/useGetInstancesFromIds';
import {
    constructAppNodesFromPipeline,
    getLayoutedElements,
} from '@features/ProjectWorkflowPipeline/ProjectWorkflow.helpers';
import { DATATYPE_NODE_WIDTH, FlowchartNodeType } from '@features/ProjectWorkflowPipeline/ProjectWorkflow.types';
import { useSetTaskInstanceObjs } from '@features/ProjectWorkflowPipeline/store/Pipeline.store';
import { useCallback, useEffect } from 'react';
import ReactFlow, {
    Background,
    BackgroundVariant,
    MiniMap,
    ReactFlowProvider,
    useEdgesState,
    useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

const dagreGraph = new dagre.graphlib.Graph({ compound: true });
dagreGraph.setDefaultEdgeLabel(() => ({}));
dagreGraph.setGraph({ rankdir: 'LR', ranksep: DATATYPE_NODE_WIDTH + 80, align: 'UL' });
const nodeTypes = {
    [FlowchartNodeType.AppNode]: FlowchartAppNode,
    [FlowchartNodeType.DatatypeNode]: FlowchartDatatypeNode,
};

function ProjectWorkflowAutomationFlowchart(props: IProjectPipelineGroup) {
    const { items = [], name, instanceItems = [] } = props;
    const { data, isLoading, isError } = useGetInstancesFromIds(instanceItems.map((x) => x.instanceId || ''));
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    const setTaskInstanceObjs = useSetTaskInstanceObjs();

    useEffect(() => {
        if (!data) return;
        setTaskInstanceObjs(data || []);
    }, [data, setTaskInstanceObjs]);

    useEffect(() => {
        if (!data) return;
        const { nodes, edges } = constructAppNodesFromPipeline(dagreGraph, props, data);

        const { layoutedNodes, layoutedEdges } = getLayoutedElements(dagreGraph, nodes, edges);
        setNodes(layoutedNodes);
        setEdges(layoutedEdges);
    }, [setEdges, setNodes, data, props]);

    const handleZoom = useCallback((isZoomedOut: boolean) => {}, []);

    if (isLoading) {
        return <Skeleton height="calc(100vh - 56px)" />;
    }

    if (isError) {
        return <Text color="error">There was an error</Text>;
    }

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ReactFlowProvider>
                <ReactFlow
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    nodesDraggable={false}
                    selectionOnDrag={false}
                    className="react-flow-nodes"
                    fitView
                    minZoom={0.4}
                    maxZoom={4}
                    multiSelectionKeyCode={null}
                    nodeTypes={nodeTypes}
                    nodes={nodes}
                    edges={edges}
                >
                    <FlowchartCallbacks onZoom={handleZoom} />
                    <Box>
                        <Heading size="md">{name} [DRAFT]</Heading>
                        {(data || []).length === 0 && (
                            <Text color="warning">
                                No apps! Use the button on the right to add apps to this automation
                            </Text>
                        )}
                    </Box>
                    <MiniMap position="bottom-right" pannable />
                    <Background variant={BackgroundVariant.Dots} size={1} />
                    <FlowChartSideMenu />
                </ReactFlow>
            </ReactFlowProvider>
        </div>
    );
}

export default ProjectWorkflowAutomationFlowchart;
