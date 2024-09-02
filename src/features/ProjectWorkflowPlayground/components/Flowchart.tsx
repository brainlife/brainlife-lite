import FlowchartAppNode from '@/features/ProjectWorkflowPlayground/components/FlowchartAppNode';
import FlowchartCallbacks from '@/features/ProjectWorkflowPlayground/components/FlowchartCallbacks';
import FlowchartDatatypeNode from '@/features/ProjectWorkflowPlayground/components/FlowchartDatatypeNode';
import FlowChartSideMenu from '@/features/ProjectWorkflowPlayground/components/FlowchartSideMenu';
import { IInstanceAndTasks } from '@/features/ProjectWorkflowPlayground/hooks/useGetInstanceAndTasksFromId';
import { DATATYPE_NODE_WIDTH, FlowchartNodeType } from '@/features/ProjectWorkflowPlayground/ProjectWorkflow.types';
import useWebSocket, { IWebSocketMessage } from '@/hooks/useWebSocket';
import { IProjectPipelinePlayground } from '@/models/Pipeline.model';
import { Box, Heading, Text } from '@chakra-ui/react';
import * as dagre from '@dagrejs/dagre';
import '@features/ProjectWorkflowPlayground/components/Flowchart.styles.css';
import { MutableRefObject, useCallback, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import ReactFlow, {
    Background,
    BackgroundVariant,
    MiniMap,
    useEdgesState,
    useNodesState,
    useReactFlow,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useSetInstanceTasksObj } from '../store/Playground.store';
import { constructAppNodesFromPipeline, getLayoutedElements } from './Flowchart.helpers';

const nodeTypes = {
    [FlowchartNodeType.AppNode]: FlowchartAppNode,
    [FlowchartNodeType.DatatypeNode]: FlowchartDatatypeNode,
};

function Flowchart({
    playground,
    instanceTasksObj,
}: {
    playground: IProjectPipelinePlayground;
    instanceTasksObj: IInstanceAndTasks | undefined | null;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const reactFlowInstance = useReactFlow();
    const setInstanceTasksObj = useSetInstanceTasksObj();
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    useMemo(() => {
        if (!instanceTasksObj || !playground) return { nodes: null, edges: null };

        const dagreGraph = new dagre.graphlib.Graph({ compound: true });
        dagreGraph.setDefaultEdgeLabel(() => ({}));
        dagreGraph.setGraph({ rankdir: 'LR', ranksep: DATATYPE_NODE_WIDTH * 3, align: 'DR' });

        const { nodes, edges } = constructAppNodesFromPipeline(dagreGraph, playground, instanceTasksObj, 'default');
        const { layoutedNodes, layoutedEdges } = getLayoutedElements(dagreGraph, nodes, edges);
        setNodes(layoutedNodes || []);
        setEdges(layoutedEdges || []);
    }, [playground, setEdges, setNodes, instanceTasksObj]);

    useEffect(() => {
        reactFlowInstance.fitView();
    }, [reactFlowInstance]);

    const handleOnOpen = useCallback(
        (e: Event, wsRef: MutableRefObject<{ ws: WebSocket | undefined }>) => {
            if (!instanceTasksObj?.instance._id) return;

            wsRef.current.ws?.send(
                JSON.stringify({
                    bind: {
                        ex: 'wf.task',
                        key: `${instanceTasksObj.instance._id}.#`,
                    },
                })
            );

            wsRef.current.ws?.send(
                JSON.stringify({
                    bind: {
                        ex: 'warehouse',
                        key: `dataset.*.*.${projectId}.#`,
                    },
                })
            );
        },
        [projectId, instanceTasksObj?.instance._id]
    );

    const handleOnMessage = useCallback(
        (e: IWebSocketMessage) => {
            if (!instanceTasksObj?.tasks) return;
            if (e.dinfo.exchange === 'wf.task') {
                console.log({ e });
                const websocketTask = e.msg;
                if (websocketTask.service?.startsWith('brainlife/validator-')) {
                    const foundTaskIndex = instanceTasksObj.tasks.findIndex((task) => task._id === websocketTask._id);
                    if (foundTaskIndex < 0) {
                        setInstanceTasksObj({
                            ...instanceTasksObj,
                            tasks: [...instanceTasksObj.tasks, websocketTask],
                        });
                        return;
                    }

                    const foundTask = instanceTasksObj.tasks[foundTaskIndex];
                    if (websocketTask.status !== foundTask.status && websocketTask.status === 'finished') {
                        // load products
                    }

                    const updatedTasks = [...instanceTasksObj.tasks];
                    delete websocketTask.config;
                    updatedTasks[foundTaskIndex] = {
                        ...updatedTasks[foundTaskIndex],
                        ...websocketTask,
                    };
                    setInstanceTasksObj({
                        ...instanceTasksObj,
                        tasks: updatedTasks,
                    });
                } else if (websocketTask.service === 'brainlife/app-archive-secondary') {
                    // set secondary task
                } else if (websocketTask.config?._tid) {
                    const foundTaskIndex = instanceTasksObj.tasks.findIndex((task) => task._id === websocketTask._id);
                    if (foundTaskIndex < 0) {
                        setInstanceTasksObj({
                            ...instanceTasksObj,
                            tasks: [...instanceTasksObj.tasks, websocketTask],
                        });
                        // load products
                        return;
                    }
                    const foundTask = instanceTasksObj.tasks[foundTaskIndex];
                    if (websocketTask.status !== foundTask.status) {
                        // notify
                    }
                    const updatedTasks = [...instanceTasksObj.tasks];
                    delete websocketTask.config;
                    updatedTasks[foundTaskIndex] = {
                        ...updatedTasks[foundTaskIndex],
                        ...websocketTask,
                    };
                    setInstanceTasksObj({
                        ...instanceTasksObj,
                        tasks: updatedTasks,
                    });
                }
            } else if (e.dinfo.exchange === 'warehouse') {
                console.log({ e });
            }
        },
        [instanceTasksObj, setInstanceTasksObj]
    );

    const handleOnClose = useCallback((e?: CloseEvent) => {
        console.log('ONECLOSE', e);
    }, []);

    const handleOnError = useCallback((e: Event) => {
        console.log('ONERROR', e);
    }, []);

    useWebSocket({
        onMessage: handleOnMessage,
        onClose: handleOnClose,
        onError: handleOnError,
        onOpen: handleOnOpen,
    });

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
