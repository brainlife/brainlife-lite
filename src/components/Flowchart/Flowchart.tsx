import { FlowchartNodeType } from '@/components/Flowchart/Flowchart.types';
import PipelineFlowchartAppNode from '@/components/Flowchart/FlowchartPipelineAppNode';
import FlowchartPlaygroundTaskNode from '@/components/Flowchart/FlowchartPlaygroundTaskNode';
import FlowchartPlaygroundDatatypeNode from '@/components/Flowchart/FlowchartPlaygroundDatatypeNode';
import '@components/Flowchart/Flowchart.styles.css';
import { Box } from '@mui/material';
import React, { PropsWithChildren, useEffect } from 'react';
import ReactFlow, { Background, BackgroundVariant, MiniMap, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import FlowchartPipelineDatatypeNode from './FlowchartPipelineDatatypeNode';
import useFlowchartSelection from './hooks/useFlowchartSelection';
import { useOnEdgesChange, useOnNodesChange } from './store/Flowchart.store.actions';
import { useGetFlowchartEdges, useGetFlowchartNodes } from './store/Flowchart.store.getters';
import { useSetMeta } from './store/Flowchart.store.setters';
import XEdge from './XEdge';

export const nodeTypes = {
    [FlowchartNodeType.PlaygroundTaskNode]: FlowchartPlaygroundTaskNode,
    [FlowchartNodeType.PipelineAppNode]: PipelineFlowchartAppNode,
    [FlowchartNodeType.PlaygroundDatatypeNode]: FlowchartPlaygroundDatatypeNode,
    [FlowchartNodeType.PipelineDatatypeNode]: FlowchartPipelineDatatypeNode,
};

export const edgeTypes = {
    XEdge: XEdge,
};

function Flowchart({ children = <></> }: PropsWithChildren) {
    useFlowchartSelection();

    const { fitView, setCenter } = useReactFlow();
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

    return (
        <Box width="100%" height="100%">
            <ReactFlow
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                nodesDraggable={true}
                selectionOnDrag={false}
                selectNodesOnDrag={false}
                className="react-flow-nodes"
                fitView
                minZoom={0.05}
                maxZoom={4}
                multiSelectionKeyCode={null}
                selectionKeyCode={null}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                nodes={nodes}
                edges={edges}
                onError={() => {}}
                panOnDrag={[0]}
            >
                <Box>{children}</Box>
                <MiniMap position="bottom-right" pannable />
                <Background variant={BackgroundVariant.Dots} size={1} />
            </ReactFlow>
        </Box>
    );
}

const MemoizedFlowchart = React.memo(Flowchart);
export default MemoizedFlowchart;
