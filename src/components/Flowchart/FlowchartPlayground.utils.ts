import { IInstanceAndTasks } from '@/features/ProjectProcessingPipeline/hooks/useGetInstancesAndTasksFromGroupId';
import { ITaskConfig, ITaskInput, ITaskOutput, ETaskStatus } from '@/models/Instance.model';
import { IEdgeData, IFlowchartTask } from './Flowchart.types';
import hash from 'object-hash';
import { Edge, Node } from 'reactflow';
import {
    constructPlaygroundDatatypeNode,
    constructPlaygroundAppNode,
    constructInputEdgeNode,
    constructOutputEdgeNode,
} from './Flowchart.utils';
import * as dagre from '@dagrejs/dagre';

export const createPlaygroundAppNodes = (
    instancesTasks: IInstanceAndTasks[]
): {
    appId: string;
    taskConfig: ITaskConfig;
    taskInputs: ITaskInput[];
    taskOutputs: ITaskOutput[];
}[] => {
    const taskConfigMap = new Map<string, IFlowchartTask>();
    const validTasks = instancesTasks
        .reduce((acc, { tasks }) => [...acc, ...tasks], [] as IFlowchartTask[])
        .filter(
            (t) =>
                t.status !== ETaskStatus.REMOVED &&
                t.status !== ETaskStatus.REMOVE_REQUESTED &&
                !t.follow_task_id &&
                !t.service?.startsWith('brainlife/validator-') &&
                t.service !== 'brainlife/app-archive-secondary'
        );
    validTasks.forEach((task) => {
        if (!task?.config?._app) return;
        const appId = typeof task.config._app === 'string' ? task.config._app : task.config._app._id;
        const appRuleIdentifier = createAppRuleIdentifier(appId, task.config); // this is kinda like our ruleId
        taskConfigMap.set(appRuleIdentifier, task);
    });
    return Array.from(taskConfigMap).map(([, task]) => {
        return {
            appId: task.config?._app as string,
            taskConfig: task.config as ITaskConfig,
            taskInputs: task.config?._inputs || [],
            taskOutputs: task.config?._outputs || [],
        };
    });
};

// this combination of inputs ensures uniqueness across all app rules. Multiple tasks may have this same identifier
export function createAppRuleIdentifier(appId: string | undefined, taskConfigs: ITaskConfig | undefined = {}) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const newconfig: any = { ...taskConfigs };
    for (const key in newconfig) {
        if (newconfig[key] === '') delete newconfig[key];
        if (typeof newconfig[key] === 'string' && newconfig[key].startsWith('..')) delete newconfig[key];
    }
    if (newconfig._inputs) {
        newconfig._inputs = newconfig._inputs.map((input: ITaskInput) => {
            return {
                datatypeId: input.datatype,
                datatypeTags: input.datatype_tags || [],
            };
        });
    }

    return hash(
        {
            appId,
            appConfigs: newconfig,
        },
        {
            unorderedArrays: true,
            excludeKeys: (key) => ['_tid', '_outputs', '_rule', '_app', 'input'].includes(key),
        }
    );
}

export function constructPlaygroundNodes(
    dagreGraph: dagre.graphlib.Graph,
    uniqueAppNodes: {
        appId: string;
        taskConfig: ITaskConfig;
        taskInputs: ITaskInput[];
        taskOutputs: ITaskOutput[];
    }[],
    instancesTasks: IInstanceAndTasks[]
) {
    const nodes: Node[] = [];
    const nodesSet = new Set<string>();
    const edges: Edge<IEdgeData>[] = [];
    const edgesSet = new Set<string>();

    const allTasks = instancesTasks
        .reduce((acc, curr) => [...acc, ...curr.tasks], [] as IFlowchartTask[])
        .filter((t) => t.status !== ETaskStatus.REMOVED);

    // this iteration will generate all the datatype nodes including those added by the stager
    allTasks.forEach((task) => {
        (task.config?._outputs || []).forEach((output) => {
            const outputNode = constructPlaygroundDatatypeNode(
                {
                    datatype: output.datatype,
                    id: output.id,
                    datatype_tags: output.datatype_tags,
                    datatypeTagsPass: undefined,
                },
                nodesSet
            );
            if (!outputNode) return;
            nodes.push(outputNode);
            dagreGraph.setNode(outputNode.id, {
                ...outputNode,
            } as dagre.Label);
        });
        (task.config?._inputs || []).forEach((input) => {
            const inputNode = constructPlaygroundDatatypeNode(
                {
                    id: input.id,
                    datatype: input.datatype,
                    datatype_tags: input.datatype_tags,
                    datatypeTagsPass: undefined,
                },
                nodesSet
            );
            if (!inputNode) return;
            nodes.push(inputNode);
            dagreGraph.setNode(inputNode.id, {
                ...inputNode,
            } as dagre.Label);
        });
    });

    uniqueAppNodes.forEach(({ appId, taskConfig }) => {
        const appNode = constructPlaygroundAppNode(undefined, appId, taskConfig, nodesSet);
        if (!appNode) return;

        nodesSet.add(appNode.id);
        nodes.push(appNode);
        dagreGraph.setNode(appNode.id, {
            ...appNode,
        } as dagre.Label);

        // instead of iterating over appInpouts, we iterate over all tasks and their inputs for a specific app identififer.
        // this is because the taskinputs map to the specific data type and its tags while the app inputs just reference some generic data type
        const tasksForThisAppNode = allTasks.filter((task) => {
            return task.appRuleIdentifier === appNode.id;
        });

        tasksForThisAppNode.forEach((task) => {
            (task.config?._inputs || []).forEach((input) => {
                const edgeNode = constructInputEdgeNode(
                    appNode.id,
                    input.datatype as string,
                    input.datatype_tags || [],
                    edgesSet
                );
                if (!edgeNode) return;
                edges.push(edgeNode);
                edgesSet.add(edgeNode.id);
                dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
            });

            (task.config?._outputs || []).forEach((output) => {
                const edgeNode = constructOutputEdgeNode(
                    appNode.id,
                    output.datatype as string,
                    output.datatype_tags || [],
                    edgesSet
                );
                if (!edgeNode) return;
                edges.push(edgeNode);
                edgesSet.add(edgeNode.id);
                dagreGraph.setEdge(edgeNode.source as string, edgeNode.target as string);
            });
        });
    });

    dagre.layout(dagreGraph);

    return {
        nodes,
        edges,
    };
}
