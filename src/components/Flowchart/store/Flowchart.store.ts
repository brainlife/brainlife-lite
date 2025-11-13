import { IInstanceAndTasks } from '@/hooks/instanceTasksCompositeQueries';
import { IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ITask } from '@/models/Instance.model';
import { IProjectPipelinePlayground, IRule } from '@/models/Pipeline.model';
import * as dagre from '@dagrejs/dagre';
import {
    applyEdgeChanges,
    applyNodeChanges,
    Edge,
    EdgeChange,
    Node,
    NodeChange,
    OnEdgesChange,
    OnNodesChange,
    SetCenter,
} from 'reactflow';
import { create } from 'zustand';
import { DATATYPE_NODE_WIDTH, IEdgeData, INodeData } from '../Flowchart.types';
import { getHeight, getLayoutedElements, getWidth } from '../Flowchart.utils';
import { constructPipelineNodes } from '../FlowchartPipeline.utils';
import { constructPlaygroundNodesAndEdges } from '../FlowchartPlayground.utils';

export interface IFlowchartStore {
    playgroundInstanceTasks: IInstanceAndTasks | undefined;
    rules: IRule[];
    projectDatasets: IDataset[];
    flowchartNodes: Node<INodeData>[];
    flowchartEdges: Edge<IEdgeData>[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    dagreGraph: dagre.graphlib.Graph<any> | undefined;
    datatypes: Map<string, IDataType>;
    meta: {
        setCenter: SetCenter | undefined;
    };
    playground: IProjectPipelinePlayground | undefined;
}

export interface IFlowchartStoreActions {
    setPlaygroundInstanceTasks: (instanceTasks: IInstanceAndTasks) => void;
    setProjectDatasets: (datasets: IDataset[]) => void;
    setFlowchartNodes: (nodes: Node<INodeData>[]) => void;
    setFlowchartEdges: (edges: Edge<IEdgeData>[]) => void;
    setDatatypes: (datatypes: IDataType[]) => void;
    onNodesChange: OnNodesChange;
    onEdgesChange: OnEdgesChange;
    setRules: (rule: IRule[]) => void;
    addOrUpdateStoreRule: (rule: IRule) => void;
    // removeNode: (task: ITask) => void;
    removeStoreTaskByTaskId: (taskId: string) => void;
    addOrUpdateStoreTask: (task: ITask) => void;
    // initFlowchartNodesAndEdges: () => void;
    createGraphFromState: (searchParams: URLSearchParams) => void;
    clearStore: () => void;
    setMeta: (setCenter: SetCenter) => void;
    focusNode: (nodeId: string) => void;
    setPlayground: (playground: IProjectPipelinePlayground) => void;
}

export const useFlowchartStore = create<IFlowchartStore & IFlowchartStoreActions>()((set, get) => {
    return {
        dagreGraph: undefined,
        playgroundInstanceTasks: undefined,
        rules: [],
        projectDatasets: [],
        flowchartNodes: [],
        flowchartEdges: [],
        datatypes: new Map<string, IDataType>(),
        meta: {
            setCenter: undefined,
            fitView: undefined,
        },
        playground: undefined,
        clearStore: () => {
            set({
                dagreGraph: undefined,
                playgroundInstanceTasks: undefined,
                rules: [],
                projectDatasets: [],
                flowchartNodes: [],
                flowchartEdges: [],
                datatypes: new Map<string, IDataType>(),
                playground: undefined,
            });
        },
        setPlayground(playground) {
            set((state) => ({
                ...state,
                playground,
            }));
        },
        setMeta: (setCenter: SetCenter) => {
            set((state) => ({
                ...state,
                meta: {
                    ...state.meta,
                    setCenter: setCenter,
                },
            }));
        },
        setPlaygroundInstanceTasks: (instanceTasks) => {
            set((state) => ({
                ...state,
                playgroundInstanceTasks: instanceTasks,
            }));
        },
        setFlowchartNodes: (nodes) => {
            set((state) => ({
                ...state,
                flowchartNodes: nodes,
            }));
        },
        setFlowchartEdges: (edges) => {
            set((state) => ({
                ...state,
                flowchartEdges: edges,
            }));
        },
        onNodesChange: (changes: NodeChange[]) => {
            set((state) => ({
                ...state,
                flowchartNodes: applyNodeChanges(changes, state.flowchartNodes),
            }));
        },
        onEdgesChange: (changes: EdgeChange[]) => {
            set((state) => ({
                ...state,
                flowchartEdges: applyEdgeChanges(changes, state.flowchartEdges),
            }));
        },
        focusNode: (nodeId: string) => {
            const setCenter = get().meta.setCenter;
            const nodes = get().flowchartNodes;
            const node = nodes.find((n) => n.id === nodeId);
            if (!node) return;

            const x = node.position.x + getWidth(node.data.nodeType) / 2;
            const y = node.position.y + getHeight(node.data.nodeType) / 2;

            if (setCenter) setCenter(x, y, { zoom: 0.5, duration: 1000 });
        },
        setProjectDatasets: (datasets) => {
            set((state) => ({
                ...state,
                projectDatasets: datasets,
            }));
        },
        setRules: (rules) => {
            set((state) => ({
                ...state,
                rules: [...rules],
            }));
        },
        addOrUpdateStoreRule: (rule) => {
            set((state) => {
                const newRules = [...state.rules];
                const ruleIndex = newRules.findIndex((r) => r._id === rule._id);
                if (ruleIndex < 0) {
                    newRules.push({
                        ...rule,
                    });
                } else {
                    newRules[ruleIndex] = {
                        ...newRules[ruleIndex],
                        ...rule,
                    };
                }
                return {
                    ...state,
                    rules: newRules,
                };
            });
        },
        setDatatypes: (datatypes) => {
            const map = get().datatypes;
            for (const datatype of datatypes) {
                if (!datatype._id) return;
                map.set(datatype._id, datatype);
            }

            set((state) => ({
                ...state,
                datatypes: map,
            }));
        },
        addOrUpdateStoreTask: (task) => {
            set((state) => {
                if (!state.playgroundInstanceTasks) return state;

                const newTasks = [...state.playgroundInstanceTasks.tasks];
                const foundIndex = newTasks.findIndex((t) => t._id === task?._id);
                if (foundIndex < 0) {
                    newTasks.push({
                        ...task,
                    });
                } else {
                    const taskCopy = { ...task };
                    delete taskCopy.config;
                    newTasks[foundIndex] = {
                        ...newTasks[foundIndex],
                        ...taskCopy,
                    };
                }

                return {
                    ...state,
                    playgroundInstanceTasks: {
                        ...state.playgroundInstanceTasks,
                        tasks: newTasks,
                    },
                };
            });
        },
        removeStoreTaskByTaskId: (taskId) => {
            set((state) => {
                if (!state.playgroundInstanceTasks) return state;

                return {
                    ...state,
                    playgroundInstanceTasks: {
                        ...state.playgroundInstanceTasks,
                        tasks: [...state.playgroundInstanceTasks.tasks.filter((t) => t._id !== taskId)],
                    },
                };
            });
        },
        relayoutGraph: () => {
            const dagreGraph = get().dagreGraph;
            if (!dagreGraph) return;

            dagre.layout(dagreGraph);
        },
        createGraphFromState: (searchParams) => {
            set((state) => {
                const dagreGraph = new dagre.graphlib.Graph();
                dagreGraph.setDefaultEdgeLabel(() => ({}));
                dagreGraph.setGraph({
                    rankdir: 'LR',
                    ranksep: DATATYPE_NODE_WIDTH * 4, // spaces out nodes on the horizontal axis
                    nodesep: 200, // spaces out nodes on the vertical axis
                    align: 'DR',
                });

                let nodes: Node[] = [];
                let edges: Edge<IEdgeData>[] = [];
                if (state.playground) {
                    if (!state.playgroundInstanceTasks) throw new Error('playgroundInstanceTasks is undefined');
                    // With the playground, we want to create the nodes based on the TASKS, not the apps.
                    const { nodes: playgroundNodes, edges: playgroundEdges } = constructPlaygroundNodesAndEdges(
                        dagreGraph,
                        state.playgroundInstanceTasks
                    );
                    nodes = playgroundNodes;
                    edges = playgroundEdges;
                } else {
                    // With the pipeline, we want to build the nodes based on the APPS, as we do not know
                    // ahead of time what tasks exist or what data is being selected.
                    // We also may need to deal with the ambiguous case of multiple valid datatype candidates for a rule
                    const { nodes: pipelineNodes, edges: pipelineEdges } = constructPipelineNodes(
                        dagreGraph,
                        state.rules
                    );
                    nodes = pipelineNodes;
                    edges = pipelineEdges;
                }

                // createGraphFromState is called repeatedly which can remove the visual selection state of the node.
                // we therefore need to restore it by looking at the search params
                const selectedNodeId = searchParams.get('nodeId');

                const { layoutedNodes, layoutedEdges } = getLayoutedElements(dagreGraph, nodes, edges, 'LR');
                return {
                    ...state,
                    flowchartEdges: layoutedEdges,
                    flowchartNodes: layoutedNodes.map((node) => {
                        if (node.id === selectedNodeId) {
                            return { ...node, selected: true };
                        }
                        return node;
                    }),
                };
            });
        },
    };
});
