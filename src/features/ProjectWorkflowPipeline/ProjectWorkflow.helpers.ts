/* eslint-disable no-case-declarations */

import { IProjectPipelineGroup } from '@/models/Pipeline.model';
import * as dagre from '@dagrejs/dagre';
import {
    DATATYPE_NODE_HEIGHT,
    DATATYPE_NODE_PADDING,
    DATATYPE_NODE_WIDTH,
    EDefaultBrainlifeServices,
    ENodeType,
    FlowchartNodeType,
    IEdgeData,
    INodeAppData,
    INodeData,
    INodeDatatypeData,
} from '@features/ProjectWorkflowPipeline/ProjectWorkflow.types';
import { IInstance, ITask } from '@models/Instance.model';
import { Edge, Node, Position } from 'reactflow';

export const getWidth = (type: FlowchartNodeType) => {
    switch (type) {
        case FlowchartNodeType.AppNode:
            return DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING;
        case FlowchartNodeType.DatatypeNode:
        default:
            return DATATYPE_NODE_WIDTH;
    }
};

export const getHeight = (type: FlowchartNodeType, numInputs?: number, numOutputs?: number) => {
    switch (type) {
        case FlowchartNodeType.AppNode:
            if (!numInputs || !numOutputs) return DATATYPE_NODE_HEIGHT * 5;
            const minItems = 1;
            const maxOfInputsAndOutputs = numInputs > numOutputs ? numInputs : numOutputs;
            const calculateNumItems = maxOfInputsAndOutputs < minItems ? minItems : maxOfInputsAndOutputs;
            return (calculateNumItems + 1) * (DATATYPE_NODE_HEIGHT + DATATYPE_NODE_PADDING);
        case FlowchartNodeType.DatatypeNode:
        default:
            return DATATYPE_NODE_HEIGHT;
    }
};

export const generateDatatypeId = (datatypeId: string, datatypeTypeTags: string[]) => {
    const tagsAsString = datatypeTypeTags.sort().join(',');
    return `${datatypeId}|${tagsAsString}`;
};

export function constructAppNodesFromPipeline(
    dagreGraph: dagre.graphlib.Graph,
    pipelineGroup: IProjectPipelineGroup,
    instanceTasksList: { instance: IInstance; tasks: ITask[] }[]
) {
    console.log({ instanceTasksList });
    const nodes: Node[] = [];
    const nodeIdsSet = new Set<string>();
    instanceTasksList.forEach(({ tasks }) => {
        tasks.forEach((task) => {
            // set data types as nodes
            (task.config?._outputs || []).forEach((output) => {
                const datatypeId = output.datatype;
                if (!datatypeId || typeof datatypeId !== 'string') return;
                // we want to use a datatype id that is unique based on the datatype and datatype tags
                const generatedDatatypeId = generateDatatypeId(datatypeId, output.datatype_tags || []);
                if (nodeIdsSet.has(generatedDatatypeId)) return;
                const node: Node<INodeDatatypeData> = {
                    id: generatedDatatypeId,
                    type: FlowchartNodeType.DatatypeNode,
                    data: {
                        nodeType: ENodeType.DATATYPE,
                        id: generatedDatatypeId,
                        datatypeTags: output.datatype_tags,
                        datatypeId: output.datatype || '',
                    },
                    position: { x: 0, y: 0 },
                    width: DATATYPE_NODE_WIDTH,
                    height: getHeight(FlowchartNodeType.DatatypeNode),
                };
                nodes.push(node);
                nodeIdsSet.add(generatedDatatypeId);
                dagreGraph.setNode(generatedDatatypeId, {
                    ...node,
                } as dagre.Label);
            });

            if (task.service === EDefaultBrainlifeServices.APPSTAGE) return;
            // set app as node
            const appId = task?.config?._app;
            if (!appId || typeof appId !== 'string') return;
            if (nodeIdsSet.has(appId)) return;

            const node: Node<INodeAppData> = {
                id: appId,
                type: FlowchartNodeType.AppNode,
                data: {
                    nodeType: ENodeType.APP,
                    id: appId,
                    inputs: (task.config?._inputs || []).map((input) => ({
                        isInputOrOutput: 'input',
                        datatypeId: input.datatype || '',
                        datatypeTags: input.datatype_tags || [],
                    })),
                    outputs: (task.config?._outputs || []).map((output) => ({
                        isInputOrOutput: 'output',
                        datatypeId: output.datatype || '',
                        datatypeTags: output.datatype_tags || [],
                    })),
                },
                position: { x: 0, y: 0 },
                width: DATATYPE_NODE_WIDTH * 2 + DATATYPE_NODE_PADDING,
                height: getHeight(
                    FlowchartNodeType.AppNode,
                    (task.config?._inputs || []).length,
                    (task.config?._outputs || []).length
                ),
            };

            // nodes.push(
            //     ...(task.config?._inputs || []).map((input) => {
            //         const node = {
            //             id: `${appId}:${input.datatype}`,
            //             zIndex: 1,
            //             type: FlowchartNodeType.AppDatatypeNode,
            //             data: {
            //                 id: `${appId}:${input.datatype}`,
            //                 ignoreLayout: true,
            //                 nodeType: ENodeType.DATATYPE,
            //                 isInputOrOutput: 'input',
            //                 datatypeId: input.datatype,
            //             },
            //             position: { x: 0, y: DATATYPE_NODE_HEIGHT },
            //             width: DATATYPE_NODE_WIDTH,
            //             height: getHeight(FlowchartNodeType.DatatypeNode),
            //             parentId: appId,
            //             extent: 'parent',
            //         } as Node<INodeAppDatatypeData>;
            //         dagreGraph.setNode(`${appId}:${input.datatype}`, {
            //             ...node,
            //         } as dagre.Label);
            //         return node;
            //     })
            // );
            // nodes.push(
            //     ...(task.config?._outputs || []).map((output) => {
            //         const node = {
            //             id: `${appId}:${output.datatype}`,
            //             zIndex: 1,
            //             type: FlowchartNodeType.AppDatatypeNode,
            //             data: {
            //                 id: `${appId}:${output.datatype}`,
            //                 ignoreLayout: true,
            //                 nodeType: ENodeType.DATATYPE,
            //                 isInputOrOutput: 'output',
            //                 datatypeId: output.datatype,
            //             },
            //             position: { x: DATATYPE_NODE_WIDTH + DATATYPE_NODE_PADDING, y: DATATYPE_NODE_HEIGHT },
            //             width: DATATYPE_NODE_WIDTH,
            //             height: getHeight(FlowchartNodeType.DatatypeNode),
            //             parentId: appId,
            //             extent: 'parent',
            //         } as Node<INodeAppDatatypeData>;
            //         dagreGraph.setNode(`${appId}:${output.datatype}`, {
            //             ...node,
            //         } as dagre.Label);
            //         return node;
            //     })
            // );

            nodes.push(node);
            nodeIdsSet.add(appId);
            dagreGraph.setNode(appId, {
                ...node,
            } as dagre.Label);
        });
    });

    const edges: Edge<IEdgeData>[] = [];
    instanceTasksList.forEach(({ tasks }) => {
        tasks.forEach((task) => {
            if (task.service === EDefaultBrainlifeServices.APPSTAGE) return;

            const appId = task?.config?._app;
            if (typeof appId !== 'string') return;

            (task.config?._inputs || []).forEach((input) => {
                const datatypeId = input.datatype;
                if (!datatypeId) return;

                const generatedId = generateDatatypeId(datatypeId, input.datatype_tags || []);

                const edge: Edge<IEdgeData> = {
                    id: `${generatedId}->${appId}:${generatedId}`,
                    source: generatedId,
                    sourceHandle: `${generatedId}-output`,
                    target: appId,
                    targetHandle: `${appId}:${generatedId}-input`,
                    data: {
                        sourceId: datatypeId,
                        sourceNodeType: ENodeType.DATATYPE,
                        targetId: appId,
                        targetNodeType: ENodeType.APP,
                    },
                };
                edges.push(edge);
                dagreGraph.setEdge(edge.source as string, edge.target as string);
            });

            (task.config?._outputs || []).forEach((output) => {
                const datatypeId = output.datatype;
                if (!datatypeId) return;

                const generatedId = generateDatatypeId(datatypeId, output.datatype_tags || []);

                const edge: Edge<IEdgeData> = {
                    id: `${appId}:${generatedId}->${generatedId}`,
                    source: appId,
                    sourceHandle: `${appId}:${generatedId}-output`,
                    target: generatedId,
                    targetHandle: `${generatedId}-input`,
                    data: {
                        sourceId: appId,
                        sourceNodeType: ENodeType.APP,
                        targetId: datatypeId,
                        targetNodeType: ENodeType.DATATYPE,
                    },
                };
                edges.push(edge);
                dagreGraph.setEdge(edge.source as string, edge.target as string);
            });
        });
    });

    dagre.layout(dagreGraph);

    return {
        nodes,
        edges,
    };
}

// export const constructAppNodesFromPipelineLEGACY = (dagreGraph: dagre.graphlib.Graph, pipeline: IPipeline) => {
//     const nodes: Node<IApp | IDataType>[] = [];
//     const edges: Edge[] = [];

//     const datatype1Node = {
//         id: 'datatype-1-raw',
//         type: FlowchartNodeType.DatatypeOutputNode,
//         data: {
//             _id: 'datatype-1-raw',
//             name: 'Datatype 1 Raw',
//             datatype_tags: [] as string[],
//         },
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH * 2,
//         height: DATATYPE_NODE_HEIGHT * 5,
//     } as Node<IDataType>;

//     const datatype2Node = {
//         id: 'datatype-2-dwi',
//         type: FlowchartNodeType.DatatypeOutputNode,
//         data: {
//             _id: 'datatype-2-dwi',
//             name: 'Datatype 2 DWI',
//             datatype_tags: ['preprocessed'] as string[],
//         },
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH * 2,
//         height: DATATYPE_NODE_HEIGHT * 5,
//     };

//     const datatype3Node = {
//         id: 'datatype-3-anat/t1w',
//         type: FlowchartNodeType.DatatypeOutputNode,
//         data: {
//             _id: 'datatype-3-anat/t1w',
//             name: 'Datatype 3 Anat/t1w',
//             datatype_tags: ['good__run', 'preprocessed', 'noddi'] as string[],
//         },
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH * 2,
//         height: DATATYPE_NODE_HEIGHT * 5,
//     };

//     const datatype4Node = {
//         id: 'datatype-4-tractmeasures',
//         type: FlowchartNodeType.DatatypeOutputNode,
//         data: {
//             _id: 'datatype-4-tractmeasures',
//             name: 'tractmeasures',
//             datatype_tags: [] as string[],
//         },
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH * 2,
//         height: DATATYPE_NODE_HEIGHT * 5,
//     };

//     const app1Node = {
//         id: 'app-1',
//         type: FlowchartNodeType.AppNode,
//         data: {
//             _id: 'app-1',
//             name: 'App 1',
//             desc: '',
//             stats: {
//                 serviceinfo: {
//                     counts: {
//                         _id: 'app-1-service-count',
//                         failed: 3,
//                         requested: 3,
//                         finished: 2,
//                         stop_requested: 21,
//                         removed: 0,
//                         running: 3,
//                     },
//                 },
//             },
//             inputs: [
//                 {
//                     _id: 'app-1-input-1',
//                     datatype: {
//                         _id: 'anat/t1w',
//                         name: 'anat/t1w',
//                     },
//                 },
//                 {
//                     _id: 'app-1-input-2',
//                     datatype: {
//                         _id: 'anat/t2w',
//                         name: 'anat/t2w',
//                     },
//                 },
//                 {
//                     _id: 'app-1-input-3',
//                     datatype: {
//                         _id: 'raw',
//                         name: 'raw',
//                     },
//                 },
//                 {
//                     _id: 'app-1-input-4',
//                     datatype: {
//                         _id: 'dwi',
//                         name: 'dwi',
//                     },
//                 },
//             ],
//             outputs: [
//                 {
//                     _id: 'app-1-output-1',
//                     datatype: {
//                         _id: 'anat/t1w_processed',
//                         name: 'anat/t1w_processed',
//                     },
//                 },
//                 {
//                     _id: 'app-1-output-2',
//                     datatype: {
//                         _id: 'dwi_processed',
//                         name: 'dwi_processed',
//                     },
//                 },
//             ],
//         } as IApp,
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH * 2,
//         height: DATATYPE_NODE_HEIGHT * 2,
//     } as Node<IApp>;
//     const app2Node = {
//         id: 'app-2',
//         type: FlowchartNodeType.AppNode,
//         data: {
//             _id: 'app-2',
//             name: 'App 2',
//             desc: '',
//             stats: {
//                 serviceinfo: {
//                     counts: {
//                         requested: 3,
//                         finished: 2,
//                         removed: 3,
//                         failed: 9,
//                         stop_requested: 14,
//                         running: 3,
//                     },
//                 },
//             },
//             inputs: [
//                 {
//                     _id: 'app-2-input-1',
//                     datatype: {
//                         _id: 'app-2-raw',
//                         name: 'app-2-raw',
//                     },
//                 },
//                 {
//                     _id: 'app-2-input-2',
//                     datatype: {
//                         _id: 'app-2-anat/t1w',
//                         name: 'app-2-anat/t1w',
//                     },
//                 },
//             ],
//             outputs: [
//                 {
//                     _id: 'app-2-output-1',
//                     datatype: {
//                         _id: 'app-2-anat/t1w_processed',
//                         name: 'app-2-anat/t1w_processed',
//                     },
//                 },
//             ],
//         } as IApp,
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH * 2,
//         height: DATATYPE_NODE_HEIGHT * 12,
//     };
//     const app3Node = {
//         id: 'app-3',
//         type: FlowchartNodeType.AppNode,
//         data: {
//             _id: 'app-3',
//             name: 'App 3',
//             desc: '',
//             stats: {
//                 serviceinfo: {
//                     counts: {
//                         requested: 21,
//                         finished: 923,
//                         failed: 14,
//                     },
//                 },
//             },
//             inputs: [
//                 {
//                     _id: 'app-3-input-1',
//                     datatype: {
//                         _id: 'app-3-raw',
//                         name: 'app-3-raw',
//                     },
//                 },
//                 {
//                     _id: 'app-3-input-2',
//                     datatype: {
//                         _id: 'app-3-anat/t1w',
//                         name: 'app-3-anat/t1w',
//                     },
//                 },
//             ],
//             outputs: [
//                 {
//                     _id: 'app-3-output-1',
//                     datatype: {
//                         _id: 'app-3-anat/t1w_processed',
//                         name: 'app-3-anat/t1w_processed',
//                     },
//                 },
//             ],
//         } as IApp,
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH * 2,
//         height: DATATYPE_NODE_HEIGHT * 4,
//     };
//     const app4Node = {
//         id: 'app-4',
//         type: FlowchartNodeType.AppNode,
//         data: {
//             _id: 'app-4',
//             name: 'App 4',
//             desc: '',
//             stats: {
//                 serviceinfo: {
//                     counts: {
//                         requested: 92,
//                         running: 2,
//                         finished: 83,
//                         failed: 2378,
//                     },
//                 },
//             },
//             inputs: [
//                 {
//                     _id: 'app-4-input-1',
//                     datatype: {
//                         _id: 'app-4-raw',
//                         name: 'app-4-raw',
//                     },
//                 },
//                 {
//                     _id: 'app-4-input-2',
//                     datatype: {
//                         _id: 'app-4-anat/t1w',
//                         name: 'app-4-anat/t1w',
//                     },
//                 },
//             ],
//             outputs: [
//                 {
//                     _id: 'app-4-output-1',
//                     datatype: {
//                         _id: 'app-4-anat/t1w_processed',
//                         name: 'app-4-anat/t1w_processed',
//                     },
//                 },
//             ],
//         } as IApp,
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH * 2,
//         height: DATATYPE_NODE_HEIGHT * 8,
//     };

//     // DATATYPES
//     nodes.push(datatype1Node);
//     dagreGraph.setNode('datatype-1-raw', datatype1Node);
//     nodes.push(datatype2Node);
//     dagreGraph.setNode('datatype-2-dwi', datatype2Node);
//     nodes.push(datatype3Node);
//     dagreGraph.setNode('datatype-3-anat/t1w', datatype3Node);

//     // APPS
//     nodes.push(app1Node);
//     dagreGraph.setNode('app-1', app1Node);
//     app1Node.data.inputs.forEach((input) => {
//         const childInputNode = {
//             id: input._id as string,
//             data: input.datatype as IDataType,
//             type: FlowchartNodeType.DatatypeOutputNode,
//             position: { x: 0, y: 0 },
//             width: DATATYPE_NODE_WIDTH,
//             height: DATATYPE_NODE_HEIGHT,
//         };
//         dagreGraph.setParent(input._id as string, 'app-1');
//         dagreGraph.setNode(input._id as string, childInputNode);
//     });
//     app1Node.data.outputs.forEach((output) => {
//         const childOutputNode = {
//             id: output._id as string,
//             data: output.datatype as IDataType,
//             type: FlowchartNodeType.DatatypeOutputNode,
//             position: { x: 0, y: 0 },
//             width: DATATYPE_NODE_WIDTH,
//             height: DATATYPE_NODE_HEIGHT,
//         };
//         dagreGraph.setParent(output._id as string, 'app-1');
//         dagreGraph.setNode(output._id as string, childOutputNode);
//     });

//     nodes.push(app2Node);
//     dagreGraph.setNode('app-2', app2Node);
//     app2Node.data.inputs.forEach((input) => {
//         const childInputNode = {
//             id: input._id as string,
//             data: input.datatype as IDataType,
//             type: FlowchartNodeType.DatatypeOutputNode,
//             position: { x: 0, y: 0 },
//             width: DATATYPE_NODE_WIDTH,
//             height: DATATYPE_NODE_HEIGHT,
//         };
//         dagreGraph.setParent(input._id as string, 'app-2');
//         dagreGraph.setNode(input._id as string, childInputNode);
//     });
//     app2Node.data.outputs.forEach((output) => {
//         const childOutputNode = {
//             id: output._id as string,
//             data: output.datatype as IDataType,
//             type: FlowchartNodeType.DatatypeOutputNode,
//             position: { x: 0, y: 0 },
//             width: DATATYPE_NODE_WIDTH,
//             height: DATATYPE_NODE_HEIGHT,
//         };
//         dagreGraph.setParent(output._id as string, 'app-2');
//         dagreGraph.setNode(output._id as string, childOutputNode);
//     });
//     nodes.push(app3Node);
//     dagreGraph.setNode('app-3', app3Node);
//     app3Node.data.inputs.forEach((input) => {
//         const childInputNode = {
//             id: input._id as string,
//             data: input.datatype as IDataType,
//             type: FlowchartNodeType.DatatypeOutputNode,
//             position: { x: 0, y: 0 },
//             width: DATATYPE_NODE_WIDTH,
//             height: DATATYPE_NODE_HEIGHT,
//         };
//         dagreGraph.setParent(input._id as string, 'app-3');
//         dagreGraph.setNode(input._id as string, childInputNode);
//     });
//     app3Node.data.outputs.forEach((output) => {
//         const childOutputNode = {
//             id: output._id as string,
//             data: output.datatype as IDataType,
//             type: FlowchartNodeType.DatatypeOutputNode,
//             position: { x: 0, y: 0 },
//             width: DATATYPE_NODE_WIDTH,
//             height: DATATYPE_NODE_HEIGHT,
//         };
//         dagreGraph.setParent(output._id as string, 'app-3');
//         dagreGraph.setNode(output._id as string, childOutputNode);
//     });
//     nodes.push(app4Node);
//     dagreGraph.setNode('app-4', app4Node);
//     app4Node.data.inputs.forEach((input) => {
//         const childInputNode = {
//             id: input._id as string,
//             data: input.datatype as IDataType,
//             type: FlowchartNodeType.DatatypeOutputNode,
//             position: { x: 0, y: 0 },
//             width: DATATYPE_NODE_WIDTH,
//             height: DATATYPE_NODE_HEIGHT,
//         };
//         dagreGraph.setParent(input._id as string, 'app-4');
//         dagreGraph.setNode(input._id as string, childInputNode);
//     });
//     app4Node.data.outputs.forEach((output) => {
//         const childOutputNode = {
//             id: output._id as string,
//             data: output.datatype as IDataType,
//             type: FlowchartNodeType.DatatypeOutputNode,
//             position: { x: 0, y: 0 },
//             width: DATATYPE_NODE_WIDTH,
//             height: DATATYPE_NODE_HEIGHT,
//         };
//         dagreGraph.setParent(output._id as string, 'app-4');
//         dagreGraph.setNode(output._id as string, childOutputNode);
//     });

//     const edge1 = {
//         id: 'edge-1',
//         source: 'datatype-1-raw',
//         sourceHandle: 'datatype-1-raw',
//         target: 'app-1',
//         targetHandle: 'app-1-input-1',
//         animated: true,
//         style: {
//             strokeWidth: '10px',
//         },
//     } as Edge;
//     const edge1A = {
//         id: 'edge-1A',
//         source: 'datatype-1-raw',
//         sourceHandle: 'datatype-1-raw',
//         target: 'app-2',
//         targetHandle: 'app-2-input-1',
//         animated: true,
//         style: {
//             strokeWidth: '10px',
//         },
//     } as Edge;

//     const edge2 = {
//         id: 'edge-2',
//         source: 'datatype-2-dwi',
//         sourceHandle: 'datatype-2-dwi',
//         target: 'app-1',
//         targetHandle: 'app-1-input-3',
//         animated: true,
//         style: {
//             strokeWidth: '10px',
//         },
//     };

//     const edge3 = {
//         id: 'edge-3',
//         source: 'datatype-3-anat/t1w',
//         sourceHandle: 'datatype-3-anat/t1w',
//         target: 'app-1',
//         targetHandle: 'app-1-input-3',
//         animated: true,
//         style: {
//             strokeWidth: '10px',
//         },
//     };

//     const edge4 = {
//         id: 'edge-4',
//         source: 'app-1',
//         sourceHandle: 'app-1-output-2',
//         target: 'app-3',
//         targetHandle: 'app-3-input-1',
//         animated: true,
//         style: {
//             strokeWidth: '10px',
//         },
//     };

//     const edge5 = {
//         id: 'edge-5',
//         source: 'app-2',
//         sourceHandle: 'app-2-output-1',
//         target: 'app-3',
//         targetHandle: 'app-3-input-2',
//         animated: false,
//         style: {
//             strokeWidth: '10px',
//             stroke: '#ff3200',
//         },
//     };

//     const edge6 = {
//         id: 'edge-6',
//         source: 'app-3',
//         sourceHandle: 'app-3-output-1',
//         target: 'app-4',
//         targetHandle: 'app-4-input-1',
//         animated: false,
//         style: {
//             strokeWidth: '10px',
//         },
//     };
//     const edge7 = {
//         id: 'edge-7',
//         source: 'app-2',
//         sourceHandle: 'app-2-output-1',
//         target: 'app-4',
//         targetHandle: 'app-4-input-1',
//         animated: true,
//         style: {
//             strokeWidth: '10px',
//         },
//     };

//     edges.push(edge1);
//     edges.push(edge1A);
//     edges.push(edge2);
//     edges.push(edge3);
//     edges.push(edge4);
//     edges.push(edge5);
//     edges.push(edge6);
//     edges.push(edge7);
//     dagreGraph.setEdge(edge1.sourceHandle as string, edge1.targetHandle as string);
//     dagreGraph.setEdge(edge1A.sourceHandle as string, edge1A.targetHandle as string);
//     dagreGraph.setEdge(edge2.sourceHandle as string, edge2.targetHandle as string);
//     dagreGraph.setEdge(edge3.sourceHandle as string, edge3.targetHandle as string);
//     dagreGraph.setEdge(edge4.sourceHandle as string, edge4.targetHandle as string);
//     dagreGraph.setEdge(edge5.sourceHandle as string, edge5.targetHandle as string);
//     dagreGraph.setEdge(edge6.sourceHandle as string, edge6.targetHandle as string);
//     dagreGraph.setEdge(edge7.sourceHandle as string, edge7.targetHandle as string);

//     dagre.layout(dagreGraph);

//     // pipeline.apps.forEach((app, index) => {
//     //     nodes.push({
//     //         id: app._id as string,
//     //         type: FlowchartNodeType.AppNode,
//     //         data: app,
//     //         position: mockLayout(app, index),
//     //         width: getWidth(),
//     //         height: getHeight({ data: app, type: FlowchartNodeType.AppNode }),
//     //         style: {
//     //             zIndex: -1,
//     //         },
//     //     });
//     // });

//     const dagreNodes = nodes.map((node) => {
//         const { x, y, width, height } = dagreGraph.node(node.id);
//         return {
//             ...node,
//             position: {
//                 // x,
//                 // y,
//                 x: x - width / 2,
//                 y: y - height / 2,
//             },
//         };
//     });

//     return {
//         nodes: dagreNodes,
//         edges,
//     };
// };

// export const constructDatatypeNodes = (pipeline: IPipeline): Node<IDataType>[] => {
//     return [];
// };

// export const constructAppNodesFromPipeline = (pipeline: IPipeline): Node<IApp | IDataType>[] => {
//     const nodes: Node<IApp | IDataType>[] = [];

//     console.log({ pipeline });

//     nodes.push({
//         id: 'neuro/anat/t1w',
//         type: FlowchartNodeType.DatatypeOutputNode,
//         data: {
//             _id: 'neuro/anat/t1w',
//             name: 'neuro/anat/t1w',
//             datatype_tags: [] as string[],
//         },
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH,
//         height: DATATYPE_NODE_HEIGHT,
//         style: {
//             zIndex: -1,
//         },
//     });
//     nodes.push({
//         id: 'neuro/dwi',
//         type: FlowchartNodeType.DatatypeOutputNode,
//         data: {
//             _id: 'neuro/dwi',
//             name: 'neuro/dwi',
//             datatype_tags: [] as string[],
//         },
//         position: { x: 0, y: 0 },
//         width: DATATYPE_NODE_WIDTH,
//         height: DATATYPE_NODE_HEIGHT,
//         style: {
//             zIndex: -1,
//         },
//     });

//     pipeline.apps.slice(0, 2).forEach((app, index) => {
//         nodes.push({
//             id: app._id,
//             type: FlowchartNodeType.AppNode,
//             data: app,
//             position: { x: 0, y: 0 },
//             width: getWidth(),
//             height: getHeight({ data: app, type: FlowchartNodeType.AppNode }),
//             style: {
//                 zIndex: -1,
//             },
//         });

//         app.inputs.forEach((input, index) => {
//             nodes.push({
//                 id: input._id as string,
//                 type: FlowchartNodeType.DatatypeOutputNode,
//                 data: input.datatype as IDataType,
//                 position: { x: 0, y: 0 },
//                 width: DATATYPE_NODE_WIDTH,
//                 height: DATATYPE_NODE_HEIGHT,
//             });
//         });
//         app.outputs.forEach((output, index) => {
//             nodes.push({
//                 id: output._id as string,
//                 type: FlowchartNodeType.DatatypeOutputNode,
//                 data: output.datatype as IDataType,
//                 position: { x: 0, y: 0 },
//                 width: DATATYPE_NODE_WIDTH,
//                 height: DATATYPE_NODE_HEIGHT,
//             });
//         });
//         // app.inputs.forEach((input, index) => {
//         //     nodes.push({
//         //         id: input._id || '',
//         //         type: FlowchartNodeType.DatatypeInputNode,
//         //         data: input.datatype as IDataType,
//         //         position: {
//         //             x: APP_INPUT_OUTPUT_HORIZONTAL_MARGIN,
//         //             y:
//         //                 index * (DATATYPE_NODE_HEIGHT + APP_INPUT_OUTPUT_MARGIN_BOTTOM) +
//         //                 APP_NODE_TITLE +
//         //                 APP_NODE_INPUT_OUTPUT_TITLE,
//         //         },
//         //         parentId: app._id,
//         //     });
//         // });

//         // app.outputs.forEach((output, index) => {
//         //     nodes.push({
//         //         id: output._id || '',
//         //         type: FlowchartNodeType.DatatypeOutputNode,
//         //         data: output.datatype as IDataType,
//         //         position: {
//         //             x: DATATYPE_NODE_WIDTH + APP_NODE_GAP + APP_INPUT_OUTPUT_HORIZONTAL_MARGIN,
//         //             y:
//         //                 index * (DATATYPE_NODE_HEIGHT + APP_INPUT_OUTPUT_MARGIN_BOTTOM) +
//         //                 APP_NODE_TITLE +
//         //                 APP_NODE_INPUT_OUTPUT_TITLE,
//         //         },
//         //         parentId: app._id,
//         //         style: {
//         //             borderRadius: '6px',
//         //         },
//         //     });
//         // });
//     });

//     return nodes;
// };

// export const constructAppEdgesFromPipeline = (): Edge[] => {
//     return [
//         // {
//         //     id: 'edge-1',
//         //     source: '5dc1c2e57f55b85a93bd3021',
//         //     target: '5ed02b780a8ed88a57482c92',
//         //     sourceHandle: '5dc1c2e57f55b84540bd3028',
//         //     targetHandle: '5cc210f84ed9df00317f61d9',
//         //     type: 'step',
//         //     style: {
//         //         zIndex: 999,
//         //         width: '10px',
//         //         stroke: 'green',
//         //         strokeWidth: '8px',
//         //     },
//         // },
//         {
//             id: 'edge-2',
//             source: 'neuro/anat/t1w',
//             target: '5dc1c2e57f55b85a93bd3021',
//             sourceHandle: 'neuro/anat/t1w',
//             targetHandle: '5dc1c2e57f55b8d0b9bd3023',
//             type: 'step',
//             style: {
//                 zIndex: 999,
//                 width: '10px',
//                 stroke: 'green',
//                 strokeWidth: '8px',
//             },
//         },
//         {
//             id: 'edge-3',
//             source: 'neuro/dwi',
//             target: '5e9dced9f1745d6994f692c0',
//             sourceHandle: 'neuro/dwi',
//             targetHandle: '5aac2437f0b5260027e24ae5',
//             type: 'step',
//             style: {
//                 zIndex: 999,
//                 width: '10px',
//                 stroke: 'green',
//                 strokeWidth: '8px',
//             },
//         },
//     ];
// };

export const getLayoutedElements = (
    dagreGraph: dagre.graphlib.Graph,
    nodes: Node<INodeData>[],
    edges: Edge<IEdgeData>[]
) => {
    const layoutedNodes = nodes.map((node) => {
        if (node.data?.ignoreLayout) return node;
        const nodeWithPosition = dagreGraph.node(node.id);
        const newNode = {
            ...node,
            targetPosition: Position.Left,
            sourcePosition: Position.Right,
            position: {
                // We are shifting the dagre node position (anchor=center center) to the top left
                // so it matches the React Flow node anchor point (top left).
                x: nodeWithPosition.x - (node.width as number) / 2,
                y: nodeWithPosition.y - (node.height as number) / 2,
            },
        };
        return newNode;
    });

    const layoutedEdges = edges.map((edge) => {
        dagreGraph.setEdge(edge.source as string, edge.target as string);
        return edge;
    });

    return {
        layoutedNodes,
        layoutedEdges: layoutedEdges,
    };
};
