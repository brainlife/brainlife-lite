import { FlowchartNodeType } from '@/components/Flowchart/Flowchart.types';
import FlowchartAppNode from '@/components/Flowchart/FlowchartAppNode';
import FlowchartDatatypeNode from '@/components/Flowchart/FlowchartDatatypeNode';
import PipelineFlowchartAppNode from '@/components/Flowchart/FlowchartPipelineAppNode';
import FlowChartSideMenu from '@/components/Flowchart/FlowchartSideMenu';
import { Box, Text } from '@chakra-ui/react';
import '@components/Flowchart/Flowchart.styles.css';
import React, { PropsWithChildren, useEffect } from 'react';
import ReactFlow, { Background, BackgroundVariant, MiniMap, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import FlowchartPipelineDatatypeNode from './FlowchartPipelineDatatypeNode';
import { useOnEdgesChange, useOnNodesChange } from './store/Flowchart.store.actions';
import { useGetFlowchartEdges, useGetFlowchartNodes, useGetInstancesTasksObj } from './store/Flowchart.store.getters';
import { useSetMeta } from './store/Flowchart.store.setters';

export const nodeTypes = {
    [FlowchartNodeType.AppNode]: FlowchartAppNode,
    [FlowchartNodeType.PipelineAppNode]: PipelineFlowchartAppNode,
    [FlowchartNodeType.DatatypeNode]: FlowchartDatatypeNode,
    [FlowchartNodeType.PipelineDatatypeNode]: FlowchartPipelineDatatypeNode,
};

function Flowchart({ mode, children = <></> }: PropsWithChildren<{ mode: 'playground' | 'pipeline' }>) {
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
        setTimeout(() => {
            fitView({
                maxZoom: 1,
                duration: 500,
                padding: 0.3,
            });
        }, 100);
    }, [fitView]);

    if (instancesTasksObj.length === 0 && mode === 'playground') {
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
                {<Box>{children}</Box>}
                <MiniMap position="bottom-right" pannable />
                <Background variant={BackgroundVariant.Dots} size={1} />
                <FlowChartSideMenu />
            </ReactFlow>
        </Box>
    );
}

const MemoizedFlowchart = React.memo(Flowchart);
export default MemoizedFlowchart;
