import { IProjectPipelineGroup } from '@/models/Pipeline.model';
import { Box, Heading, Skeleton, Text } from '@chakra-ui/react';
import * as dagre from '@dagrejs/dagre';
import FlowchartAppNode from '@features/ProjectWorkflowPipeline/components/FlowchartAppNode';
import FlowchartCallbacks from '@features/ProjectWorkflowPipeline/components/FlowchartCallbacks';
import FLowchartDatatypeInputNode from '@features/ProjectWorkflowPipeline/components/FlowchartDatatypeInputNode';
import FlowchartDatatypeOutputNode from '@features/ProjectWorkflowPipeline/components/FlowchartDatatypeOutputNode';
import FlowChartSideMenu from '@features/ProjectWorkflowPipeline/components/FlowchartSideMenu';
import '@features/ProjectWorkflowPipeline/components/ProjectWorkflowAutomationFlowchart.styles.css';
import useGetInstancesFromIds from '@features/ProjectWorkflowPipeline/hooks/useGetInstancesFromIds';
import { constructAppNodesFromPipeline } from '@features/ProjectWorkflowPipeline/ProjectWorkflow.helpers';
import { DATATYPE_NODE_WIDTH, FlowchartNodeType } from '@features/ProjectWorkflowPipeline/ProjectWorkflow.types';
import {
    useGetEdges,
    useGetNodes,
    useSetEdges,
    useSetNodes,
    useSetTaskInstanceObjs,
} from '@features/ProjectWorkflowPipeline/store/Pipeline.store';
import { useCallback, useEffect, useMemo } from 'react';
import ReactFlow, { Background, BackgroundVariant, Edge, MiniMap, ReactFlowProvider } from 'reactflow';
import 'reactflow/dist/style.css';

const dagreGraph = new dagre.graphlib.Graph({ compound: true });
dagreGraph.setDefaultEdgeLabel(() => ({}));
dagreGraph.setGraph({ rankdir: 'LR', ranksep: DATATYPE_NODE_WIDTH + 80, align: 'UL' });

function ProjectWorkflowAutomationFlowchart(props: IProjectPipelineGroup) {
    const { items = [], name, instanceItems = [] } = props;
    const { data, isLoading, isError } = useGetInstancesFromIds(instanceItems.map((x) => x.instanceId || ''));
    const setNodes = useSetNodes();
    const setEdges = useSetEdges();
    const nodes = useGetNodes();
    const edges = useGetEdges();

    const setTaskInstanceObjs = useSetTaskInstanceObjs();
    const nodeTypes = useMemo(
        () => ({
            [FlowchartNodeType.AppNode]: FlowchartAppNode,
            [FlowchartNodeType.DatatypeOutputNode]: FlowchartDatatypeOutputNode,
            [FlowchartNodeType.DatatypeInputNode]: FLowchartDatatypeInputNode,
        }),
        []
    );

    useEffect(() => {
        if (!data) return;
        setTaskInstanceObjs(data || []);
    }, [data, setTaskInstanceObjs]);

    useEffect(() => {
        if (!data) return;
        // const { nodes, edges } = constructAppNodesFromPipeline(dagreGraph, pipeline);
        const { nodes, edges } = constructAppNodesFromPipeline(dagreGraph, props, data);
        // const appEdges = constructAppEdgesFromPipeline();
        setNodes(nodes);
        setEdges(edges);

        // const { layoutedNodes, layoutedEdges } = getLayoutedElements(dagreGraph, appNodes, appEdges);
    }, [setEdges, setNodes, data, props]);

    const handleZoom = useCallback(
        (isZoomedOut: boolean) => {
            if (isZoomedOut) {
                const newEdges = [];
                const edge1 = {
                    id: 'edge-1',
                    source: 'datatype-1-raw',
                    sourceHandle: 'datatype-1-raw',
                    target: 'app-1',
                    targetHandle: 'app-1-input',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                } as Edge;
                const edge2 = {
                    id: 'edge-2',
                    source: 'datatype-1-raw',
                    sourceHandle: 'datatype-1-raw',
                    target: 'app-2',
                    targetHandle: 'app-2-input',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                } as Edge;
                const edge3 = {
                    id: 'edge-3',
                    source: 'app-2',
                    sourceHandle: 'datatype-2-output',
                    target: 'app-3',
                    targetHandle: 'app-3-input',
                    style: {
                        stroke: 'red',
                        strokeWidth: '10px',
                    },
                } as Edge;
                const edge4 = {
                    id: 'edge-4',
                    source: 'app-2',
                    sourceHandle: 'app-2-output',
                    target: 'app-4',
                    targetHandle: 'app-4-input',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                } as Edge;
                const edge5 = {
                    id: 'edge-5',
                    source: 'app-3',
                    sourceHandle: 'app-3-output',
                    target: 'app-4',
                    targetHandle: 'app-4-input',
                    animated: false,
                    style: {
                        strokeWidth: '10px',
                    },
                } as Edge;
                const edge6 = {
                    id: 'edge-6',
                    source: 'app-1',
                    sourceHandle: 'app-1-output',
                    target: 'app-3',
                    targetHandle: 'app-3-input',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                } as Edge;
                const edge7 = {
                    id: 'edge-7',
                    source: 'datatype-3-anat/t1w',
                    sourceHandle: 'datatype-3-anat/t1w',
                    target: 'app-1',
                    targetHandle: 'app-1-input',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                } as Edge;
                const edge8 = {
                    id: 'edge-8',
                    source: 'datatype-2-dwi',
                    sourceHandle: 'app-2-dwi',
                    target: 'app-1',
                    targetHandle: 'app-1-input',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                } as Edge;
                newEdges.push(edge1);
                newEdges.push(edge2);
                newEdges.push(edge3);
                newEdges.push(edge4);
                newEdges.push(edge5);
                newEdges.push(edge6);
                newEdges.push(edge7);
                newEdges.push(edge8);
                setEdges(newEdges);
            } else {
                const newEdges = [];
                const edge1 = {
                    id: 'edge-1',
                    source: 'datatype-1-raw',
                    sourceHandle: 'datatype-1-raw',
                    target: 'app-1',
                    targetHandle: 'app-1-input-1',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                } as Edge;
                const edge1A = {
                    id: 'edge-1A',
                    source: 'datatype-1-raw',
                    sourceHandle: 'datatype-1-raw',
                    target: 'app-2',
                    targetHandle: 'app-2-input-1',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                } as Edge;
                const edge2 = {
                    id: 'edge-2',
                    source: 'datatype-2-dwi',
                    sourceHandle: 'datatype-2-dwi',
                    target: 'app-1',
                    targetHandle: 'app-1-input-3',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                };
                const edge3 = {
                    id: 'edge-3',
                    source: 'datatype-3-anat/t1w',
                    sourceHandle: 'datatype-3-anat/t1w',
                    target: 'app-1',
                    targetHandle: 'app-1-input-3',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                };
                const edge4 = {
                    id: 'edge-4',
                    source: 'app-1',
                    sourceHandle: 'app-1-output-2',
                    target: 'app-3',
                    targetHandle: 'app-3-input-1',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                };
                const edge5 = {
                    id: 'edge-5',
                    source: 'app-2',
                    sourceHandle: 'app-2-output-1',
                    target: 'app-3',
                    targetHandle: 'app-3-input-2',
                    animated: false,
                    style: {
                        strokeWidth: '10px',
                        stroke: '#ff3200',
                    },
                };
                const edge6 = {
                    id: 'edge-6',
                    source: 'app-3',
                    sourceHandle: 'app-3-output-1',
                    target: 'app-4',
                    targetHandle: 'app-4-input-1',
                    animated: false,
                    style: {
                        strokeWidth: '10px',
                    },
                };
                const edge7 = {
                    id: 'edge-7',
                    source: 'app-2',
                    sourceHandle: 'app-2-output-1',
                    target: 'app-4',
                    targetHandle: 'app-4-input-1',
                    animated: true,
                    style: {
                        strokeWidth: '10px',
                    },
                };

                newEdges.push(edge1);
                newEdges.push(edge1A);
                newEdges.push(edge2);
                newEdges.push(edge3);
                newEdges.push(edge4);
                newEdges.push(edge5);
                newEdges.push(edge6);
                newEdges.push(edge7);
                setEdges(newEdges);
            }
        },
        [setEdges]
    );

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
                    // onNodesChange={onNodesChange}
                    // onEdgesChange={onEdgesChange}
                    nodesDraggable={false}
                    selectionOnDrag={false}
                    className="react-flow-nodes"
                    defaultViewport={{ x: 25, y: 25, zoom: 0.5 }}
                    fitView
                    multiSelectionKeyCode={null}
                    nodeTypes={nodeTypes}
                    nodes={nodes}
                    edges={edges}
                >
                    <FlowchartCallbacks onZoom={handleZoom} />
                    <Box>
                        <Heading size="md">{name} [DRAFT]</Heading>
                        {items.length === 0 && (
                            <Text color="warning">
                                No apps! Use the button on the right to add apps to this automation
                            </Text>
                        )}
                    </Box>
                    <MiniMap position="bottom-left" pannable />
                    <Background variant={BackgroundVariant.Dots} size={1} />
                    <FlowChartSideMenu />
                </ReactFlow>
            </ReactFlowProvider>
        </div>
    );
}

export default ProjectWorkflowAutomationFlowchart;
