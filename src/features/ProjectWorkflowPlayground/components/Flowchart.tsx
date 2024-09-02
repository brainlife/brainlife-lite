import FlowchartAppNode from '@/features/ProjectWorkflowPlayground/components/FlowchartAppNode';
import FlowchartCallbacks from '@/features/ProjectWorkflowPlayground/components/FlowchartCallbacks';
import FlowchartDatatypeNode from '@/features/ProjectWorkflowPlayground/components/FlowchartDatatypeNode';
import FlowChartSideMenu from '@/features/ProjectWorkflowPlayground/components/FlowchartSideMenu';
import { DATATYPE_NODE_WIDTH, FlowchartNodeType } from '@/features/ProjectWorkflowPlayground/ProjectWorkflow.types';
import { IProjectPipelinePlayground } from '@/models/Pipeline.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import * as dagre from '@dagrejs/dagre';
import '@features/ProjectWorkflowPlayground/components/Flowchart.styles.css';
import { useCallback, useEffect, useRef } from 'react';
import ReactFlow, { Background, BackgroundVariant, MiniMap, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import useTasksWebsocket from '../hooks/useTasksWebsocket';
import useWarehouseWebsocket from '../hooks/useWarehouseWebsocket';
import {
    useGetFlowchartEdges,
    useGetFlowchartNodes,
    useGetInstanceTasksObj,
    useOnEdgesChange,
    useOnNodesChange,
    useSetFlowchartEdges,
    useSetFlowchartNodes,
} from '../store/Playground.store';
import { constructAppNodesFromPipeline, getLayoutedElements } from './Flowchart.helpers';

const nodeTypes = {
    [FlowchartNodeType.AppNode]: FlowchartAppNode,
    [FlowchartNodeType.DatatypeNode]: FlowchartDatatypeNode,
};

function Flowchart({ playground }: { playground: IProjectPipelinePlayground }) {
    const isInitialized = useRef(false);
    const reactFlowInstance = useReactFlow();
    const instanceTasksObj = useGetInstanceTasksObj();

    const setFlowchartNodes = useSetFlowchartNodes();
    const setFlowchartEdges = useSetFlowchartEdges();
    const onEdgesChange = useOnEdgesChange();
    const onNodesChange = useOnNodesChange();
    const nodes = useGetFlowchartNodes();
    const edges = useGetFlowchartEdges();

    useEffect(() => {
        if (!instanceTasksObj?.instance?._id || !playground?._id || isInitialized.current) return;
        const dagreGraph = new dagre.graphlib.Graph({ compound: true });
        dagreGraph.setDefaultEdgeLabel(() => ({}));
        dagreGraph.setGraph({ rankdir: 'LR', ranksep: DATATYPE_NODE_WIDTH * 3, align: 'DR' });

        const { nodes, edges } = constructAppNodesFromPipeline(dagreGraph, playground, instanceTasksObj, 'default');
        const { layoutedNodes, layoutedEdges } = getLayoutedElements(dagreGraph, nodes, edges);
        setFlowchartNodes(layoutedNodes || []);
        setFlowchartEdges(layoutedEdges || []);
        isInitialized.current = true;
    }, [instanceTasksObj, playground, setFlowchartEdges, setFlowchartNodes]);

    useEffect(() => {
        reactFlowInstance.fitView();
    }, [reactFlowInstance]);

    useWarehouseWebsocket();
    useTasksWebsocket();

    const handleZoom = useCallback(() => {}, []);

    if (!instanceTasksObj?.instance) {
        return (
            <Box>
                <Text color="error">This pipeline has no instance. Please delete it, and create a new one.</Text>
            </Box>
        );
    }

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
                <FlowchartCallbacks onZoom={handleZoom} />
                <Box>
                    <Heading size="md">MANUAL PIPELINE: {playground?.name}</Heading>
                </Box>
                {(instanceTasksObj?.tasks || []).length === 0 && (
                    <Box
                        width="100%"
                        h="100%"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        flexDirection="column"
                    >
                        <Text color="warning">
                            This pipeline does not have any data or apps. To get started, click on the button on the top
                            right to add data.
                        </Text>
                        <Text color="warning">Once you have data, you can start adding apps to process the data.</Text>
                    </Box>
                )}
                <MiniMap position="bottom-right" pannable />
                <Background variant={BackgroundVariant.Dots} size={1} />
                <FlowChartSideMenu />
            </ReactFlow>
        </div>
    );
}

export default Flowchart;
