import { FlowchartNodeType } from '@/components/Flowchart/Flowchart.types';
import FlowChartSideMenu from '@/features/ProjectWorkflowPlayground/components/FlowchartSideMenu';
import { IProjectPipelinePlayground } from '@/models/Pipeline.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import '@features/ProjectWorkflowPlayground/components/Flowchart.styles.css';
import React, { useEffect } from 'react';
import ReactFlow, { Background, BackgroundVariant, MiniMap, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import {
    useGetFlowchartEdges,
    useGetFlowchartNodes,
    useGetInstancesTasksObj,
    useOnEdgesChange,
    useOnNodesChange,
    useSetMeta,
} from '../store/Playground.store';
import FlowchartAppNode from './FlowchartAppNode';
import FlowchartDatatypeNode from './FlowchartDatatypeNode';

export const nodeTypes = {
    [FlowchartNodeType.AppNode]: FlowchartAppNode,
    [FlowchartNodeType.DatatypeNode]: FlowchartDatatypeNode,
};

function Flowchart({ playground }: { playground: IProjectPipelinePlayground }) {
    const { fitView, setCenter } = useReactFlow();
    const instanceTasksObj = useGetInstancesTasksObj();
    const setMeta = useSetMeta();
    const onEdgesChange = useOnEdgesChange();
    const onNodesChange = useOnNodesChange();
    const nodes = useGetFlowchartNodes();
    const edges = useGetFlowchartEdges();

    useEffect(() => {
        setMeta(setCenter);
    }, [fitView, setCenter, setMeta]);

    useEffect(() => {
        fitView();
    }, [fitView]);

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
                nodesDraggable={true}
                selectionOnDrag={true}
                selectNodesOnDrag={false}
                className="react-flow-nodes"
                fitView
                minZoom={0.1}
                maxZoom={4}
                multiSelectionKeyCode={null}
                nodeTypes={nodeTypes}
                nodes={nodes}
                edges={edges}
                onError={() => {}}
                panOnDrag={[0]}
            >
                <Box>
                    <Heading size="md">Playground: {playground?.name}</Heading>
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

const MemoizedFlowchart = React.memo(Flowchart);
export default MemoizedFlowchart;
