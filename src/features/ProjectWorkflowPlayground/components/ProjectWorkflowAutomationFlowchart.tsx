import { IProjectPipelineGroup } from '@/models/Pipeline.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import * as dagre from '@dagrejs/dagre';
import FlowchartAppNode from '@/features/ProjectWorkflowPlayground/components/FlowchartAppNode';
import FlowchartCallbacks from '@/features/ProjectWorkflowPlayground/components/FlowchartCallbacks';
import FlowchartDatatypeNode from '@/features/ProjectWorkflowPlayground/components/FlowchartDatatypeNode';
import FlowChartSideMenu from '@/features/ProjectWorkflowPlayground/components/FlowchartSideMenu';
import '@features/ProjectWorkflowPlayground/components/ProjectWorkflowAutomationFlowchart.styles.css';
import { IInstanceAndTasks } from '@/features/ProjectWorkflowPlayground/hooks/useGetInstanceAndTasksFromId';
import {
    constructAppNodesFromPipeline,
    getLayoutedElements,
} from '@/features/ProjectWorkflowPlayground/ProjectWorkflow.helpers';
import { DATATYPE_NODE_WIDTH, FlowchartNodeType } from '@/features/ProjectWorkflowPlayground/ProjectWorkflow.types';
import { useCallback, useEffect, useMemo } from 'react';
import ReactFlow, {
    Background,
    BackgroundVariant,
    MiniMap,
    useEdgesState,
    useNodesState,
    useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';

const nodeTypes = {
    [FlowchartNodeType.AppNode]: FlowchartAppNode,
    [FlowchartNodeType.DatatypeNode]: FlowchartDatatypeNode,
};

function ProjectWorkflowAutomationFlowchart({
    pipelineGroup,
    taskInstanceObj,
}: {
    pipelineGroup: IProjectPipelineGroup;
    taskInstanceObj: IInstanceAndTasks | undefined | null;
}) {
    const reactFlowInstance = useReactFlow();
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    useMemo(() => {
        if (!taskInstanceObj || !pipelineGroup) return { nodes: null, edges: null };

        const dagreGraph = new dagre.graphlib.Graph({ compound: true });
        dagreGraph.setDefaultEdgeLabel(() => ({}));
        dagreGraph.setGraph({ rankdir: 'LR', ranksep: DATATYPE_NODE_WIDTH + 80, align: 'UL' });

        const { nodes, edges } = constructAppNodesFromPipeline(dagreGraph, pipelineGroup, taskInstanceObj);
        const { layoutedNodes, layoutedEdges } = getLayoutedElements(dagreGraph, nodes, edges);
        setNodes(layoutedNodes || []);
        setEdges(layoutedEdges || []);
    }, [pipelineGroup, setEdges, setNodes, taskInstanceObj]);

    useEffect(() => {
        reactFlowInstance.fitView();
    }, [nodes, edges, reactFlowInstance]);

    const handleZoom = useCallback(() => {}, []);

    if (!taskInstanceObj?.instance) {
        return (
            <Box>
                <Text color="error">This pipeline has no instance. Please delete it, and create a new one.</Text>
            </Box>
        );
    }

    return (
        <div style={{ width: '100%', height: '100%' }}>
            {nodes && edges && (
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
                        <Heading size="md">MANUAL PIPELINE: {pipelineGroup?.name}</Heading>
                    </Box>
                    {(taskInstanceObj?.tasks || []).length === 0 && (
                        <Box
                            width="100%"
                            h="100%"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            flexDirection="column"
                        >
                            <Text color="warning">
                                This pipeline does not have any data or apps. To get started, click on the button on the
                                top right to add data.
                            </Text>
                            <Text color="warning">
                                Once you have data, you can start adding apps to process the data.
                            </Text>
                        </Box>
                    )}
                    <MiniMap position="bottom-right" pannable />
                    <Background variant={BackgroundVariant.Dots} size={1} />
                    <FlowChartSideMenu />
                </ReactFlow>
            )}
        </div>
    );
}

export default ProjectWorkflowAutomationFlowchart;
