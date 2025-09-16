import { ITaskConfig } from '@/models/Instance.model';
import { IRule } from '@/models/Pipeline.model';
import { getId } from '@/utils/common';
import { datatypesAreCompatible } from '@/utils/Datatype.helpers';
import * as dagre from '@dagrejs/dagre';
import { Edge, Node } from 'reactflow';
import { ENodeType, IEdgeData, INodeAppData, INodeDatatypeData } from './Flowchart.types';
import {
    constructInputEdgeNode,
    constructOutputEdgeNode,
    constructPipelineAppNode,
    constructPipelineDatatypeNode,
    isOutputOfThisApp,
} from './Flowchart.utils';

export function constructPipelineNodes(
    dagreGraph: dagre.graphlib.Graph,
    rules: (IRule & { appRuleIdentifier: string })[]
) {
    const nodes: Node<INodeDatatypeData | INodeAppData>[] = [];
    const nodesSet = new Set<string>();
    const edges: Edge<IEdgeData>[] = [];
    const edgesSet = new Set<string>();

    // start by generating datatype nodes
    rules
        .filter((r) => !r.removed && r.active)
        .forEach(({ app, input_selection = {}, extra_datatype_tags = {}, archive = {} }) => {
            if (!app || typeof app === 'string') throw new Error('app is undefined');
            const { outputs, inputs } = app;
            outputs.forEach((output) => {
                if (!archive[output.id || '']?.do) return;

                const addDatatypeTags: string[] = output.datatype_tags_pass
                    ? [...extra_datatype_tags[output.datatype_tags_pass]]
                    : [];

                const datatypeNode = constructPipelineDatatypeNode(
                    {
                        id: output.id,
                        datatype: output.datatype,
                        datatype_tags: [...(output.datatype_tags || []), ...addDatatypeTags],
                        datatypeTagsPass: output.datatype_tags_pass ?? undefined,
                    },
                    nodesSet
                );
                if (!datatypeNode) return;
                nodes.push(datatypeNode);
                dagreGraph.setNode(datatypeNode.id, {
                    ...datatypeNode,
                } as dagre.Label);
            });

            inputs.forEach((input) => {
                if (!input.id) return;
                if (input_selection[input.id] === 'ignore') return;
                const datatypeNode = constructPipelineDatatypeNode(
                    {
                        id: input.id,
                        datatype: input.datatype,
                        datatype_tags: [...(extra_datatype_tags[input.id] || []), ...(input.datatype_tags || [])],
                        datatypeTagsPass: undefined,
                    },
                    nodesSet
                );
                if (!datatypeNode) return;
                nodes.push(datatypeNode);
                dagreGraph.setNode(datatypeNode.id, {
                    ...datatypeNode,
                } as dagre.Label);
            });
        });

    // generate app nodes and connect to all valid datatype nodes
    rules
        .filter((r) => !r.removed)
        .forEach(({ input_selection = {}, extra_datatype_tags = {}, app, _id: ruleId, config, active }) => {
            if (!app || typeof app === 'string') throw new Error('app is undefined');
            const { _id: appId, inputs, outputs } = app;
            const appNode = constructPipelineAppNode(
                ruleId as string,
                appId,
                {
                    ...config,
                    _inputs: inputs.map((input) => {
                        const extraDatatypeTags = (extra_datatype_tags[input.id || ''] ?? []) as string[];
                        return {
                            datatype: getId(input.datatype),
                            datatype_tags: [...(input.datatype_tags || []), ...extraDatatypeTags],
                        };
                    }),
                } as ITaskConfig,
                nodesSet
            );
            if (!appNode) return;
            nodesSet.add(appNode.id);
            nodes.push(appNode);
            dagreGraph.setNode(appNode.id, {
                ...appNode,
            } as dagre.Label);

            if (!active) return;

            inputs.forEach((input) => {
                if (!input.id) return;
                if (input_selection[input.id] === 'ignore') return;

                nodes.forEach((node) => {
                    if (node.data.nodeType !== ENodeType.DATATYPE) return;
                    const typedNode = node.data as INodeDatatypeData;
                    const ruleInputDatatypeTags = [
                        ...(extra_datatype_tags[input.id || ''] || []),
                        ...(input.datatype_tags || []),
                    ];

                    if (
                        datatypesAreCompatible(
                            { datatype: input.datatype, datatypeTags: ruleInputDatatypeTags },
                            { datatype: typedNode.datatypeId, datatypeTags: typedNode.datatypeTags },
                            false
                        ) &&
                        !isOutputOfThisApp(app, typedNode)
                    ) {
                        const edgeNode = constructInputEdgeNode(
                            ruleId as string,
                            typedNode.datatypeId,
                            typedNode.datatypeTags,
                            edgesSet
                        );
                        if (!edgeNode) return;
                        edges.push(edgeNode);
                        edgesSet.add(edgeNode.id);
                        dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
                    }
                });
            });

            outputs.forEach((output) => {
                const edgeNode = constructOutputEdgeNode(
                    ruleId as string,
                    output.datatype,
                    output.datatype_tags_pass
                        ? [...(extra_datatype_tags[output.datatype_tags_pass] || []), ...(output.datatype_tags || [])]
                        : output.datatype_tags || [],
                    edgesSet
                );
                if (!edgeNode) return;
                edges.push(edgeNode);
                edgesSet.add(edgeNode.id);
                dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
            });
        });

    dagre.layout(dagreGraph);

    return {
        nodes,
        edges,
    };
}
