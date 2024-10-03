import { FlowchartNodeType } from '@/components/Flowchart/Flowchart.types';
import FlowchartAppNode from '@/components/Flowchart/FlowchartAppNode';
import FlowchartDatatypeNode from '@/components/Flowchart/FlowchartDatatypeNode';
import PipelineFlowchartAppNode from '@/components/Flowchart/FlowchartPipelineAppNode';
import FlowChartSideMenu from '@/components/Flowchart/FlowchartSideMenu';
import { IProjectPipelinePlayground } from '@/models/Pipeline.model';
import { Box, Button, Heading, Text } from '@chakra-ui/react';
import '@components/Flowchart/Flowchart.styles.css';
import React, { useEffect } from 'react';
import ReactFlow, { Background, BackgroundVariant, MiniMap, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import FlowchartPipelineDatatypeNode from './FlowchartPipelineDatatypeNode';
import { useOnEdgesChange, useOnNodesChange } from './store/Flowchart.store.actions';
import { useGetFlowchartEdges, useGetFlowchartNodes, useGetInstancesTasksObj } from './store/Flowchart.store.getters';
import { useSetMeta } from './store/Flowchart.store.setters';
import { PlusCircle, Search } from 'lucide-react';

export const nodeTypes = {
    [FlowchartNodeType.AppNode]: FlowchartAppNode,
    [FlowchartNodeType.PipelineAppNode]: PipelineFlowchartAppNode,
    [FlowchartNodeType.DatatypeNode]: FlowchartDatatypeNode,
    [FlowchartNodeType.PipelineDatatypeNode]: FlowchartPipelineDatatypeNode,
};

function Flowchart({ playground }: { playground?: IProjectPipelinePlayground }) {
    const { fitView, setCenter } = useReactFlow();
    const instancesTasksObj = useGetInstancesTasksObj();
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

    if (instancesTasksObj.length === 0 && !!playground) {
        return (
            <Box>
                <Text color="error">This playground has no instance. Please delete it, and create a new one.</Text>
            </Box>
        );
    }

    return (
        <Box width="100%" height="100%">
            <ReactFlow
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodesDraggable={true}
                selectionOnDrag={true}
                selectNodesOnDrag={false}
                className="react-flow-nodes"
                fitView
                minZoom={0.05}
                maxZoom={4}
                multiSelectionKeyCode={null}
                nodeTypes={nodeTypes}
                nodes={nodes}
                edges={edges}
                onError={() => {}}
                panOnDrag={[0]}
            >
                {playground ? (
                    <Box ml="4" mt="4">
                        <Heading size="md">Playground: {playground?.name}</Heading>
                    </Box>
                ) : (
                    <>
                        <Button
                            zIndex={999999999999999}
                            top="2"
                            size="sm"
                            colorScheme="primary"
                            right="2"
                            w="120px"
                            position="absolute"
                        >
                            <PlusCircle style={{ marginRight: '4px' }} />
                            Add Rule
                        </Button>
                        <Button zIndex={999999999999999} right="2" size="sm" top="12" w="120px" position="absolute">
                            <Search style={{ marginRight: '4px' }} />
                            Find Rule
                        </Button>
                    </>
                )}
                <MiniMap position="bottom-right" pannable />
                <Background variant={BackgroundVariant.Dots} size={1} />
                <FlowChartSideMenu />
            </ReactFlow>
        </Box>
    );
}

const MemoizedFlowchart = React.memo(Flowchart);
export default MemoizedFlowchart;
