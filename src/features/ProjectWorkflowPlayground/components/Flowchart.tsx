import { FlowchartNodeType } from '@/components/Flowchart/Flowchart.types';
import FlowChartSideMenu from '@/features/ProjectWorkflowPlayground/components/FlowchartSideMenu';
import { IProjectPipelinePlayground } from '@/models/Pipeline.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import '@features/ProjectWorkflowPlayground/components/Flowchart.styles.css';
import { useEffect } from 'react';
import ReactFlow, { Background, BackgroundVariant, MiniMap, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import useTasksWebsocket from '../hooks/useTasksWebsocket';
import {
    useGetFlowchartEdges,
    useGetFlowchartNodes,
    useGetInstanceTasksObj,
    useOnEdgesChange,
    useOnNodesChange,
} from '../store/Playground.store';
import FlowchartAppNode from './FlowchartAppNode';
import FlowchartDatatypeNode from './FlowchartDatatypeNode';

export const nodeTypes = {
    [FlowchartNodeType.AppNode]: FlowchartAppNode,
    [FlowchartNodeType.DatatypeNode]: FlowchartDatatypeNode,
};

function Flowchart({ playground }: { playground: IProjectPipelinePlayground }) {
    const reactFlowInstance = useReactFlow();
    const instanceTasksObj = useGetInstanceTasksObj();

    const onEdgesChange = useOnEdgesChange();
    const onNodesChange = useOnNodesChange();
    const nodes = useGetFlowchartNodes();
    const edges = useGetFlowchartEdges();

    useEffect(() => {
        reactFlowInstance.fitView();
    }, [reactFlowInstance]);

    // useWarehouseWebsocket();
    useTasksWebsocket();

    if (instanceTasksObj.length === 0) {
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
                <Box>
                    <Heading size="md">MANUAL PIPELINE: {playground?.name}</Heading>
                </Box>
                {instanceTasksObj.length === 0 && (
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
