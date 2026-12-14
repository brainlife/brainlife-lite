import { legacyBrainlifeStringToColor } from '@/domains/datatype/Datatype.helpers';
import { IDatatypesMap } from '@/domains/datatype/datatypeQueries';
import { IDataset } from '@/domains/dataset/Dataset.model';
import { EBrainlifeServiceName, ITask, ITaskInput, ITaskOutput } from '@/domains/instance/Instance.model';
import { getId } from '@/lib/common';
import { isPrimaryService, isSecondaryService, isStagingTask, isValidatorService } from '@/domains/task/Task.helpers';
import type { ProcessGraph, ProcessGraphAppNode, ProcessGraphDataNode, ProcessGraphEdge } from '../processEditor.types';
import { getAppNodeId, getDataNodeId } from './useProcessEditorGraph.defs';

const FALLBACK_EDGE_COLOR = '#90caf9';

function subjectFrom(output: ITaskOutput, dataset: IDataset | undefined, task: ITask): string | undefined {
    const fromDataset = dataset?.meta?.subject;
    if (typeof fromDataset === 'string' && fromDataset) return fromDataset;
    const fromOutput = output.meta?.subject;
    if (typeof fromOutput === 'string' && fromOutput) return fromOutput;
    const fromRule = task.config?._rule?.subject;
    return fromRule ?? undefined;
}

function sessionFrom(output: ITaskOutput, dataset: IDataset | undefined, task: ITask): string | undefined {
    const fromDataset = dataset?.meta?.session;
    if (typeof fromDataset === 'string' && fromDataset) return fromDataset;
    const fromOutput = output.meta?.session;
    if (typeof fromOutput === 'string' && fromOutput) return fromOutput;
    const fromRule = task.config?._rule?.session;
    return fromRule ?? undefined;
}

function matchSourceOutput(sourceTask: ITask, input: ITaskInput): ITaskOutput | undefined {
    const outputs = sourceTask.config?._outputs ?? [];
    if (outputs.length === 0) return undefined;

    if (input.dataset_id) {
        const byDataset = outputs.find((output) => output.dataset_id === input.dataset_id);
        if (byDataset) return byDataset;
    }
    if (input.subdir) {
        const bySubdir = outputs.find((output) => output.subdir === input.subdir || output.id === input.subdir);
        if (bySubdir) return bySubdir;
    }
    const matchingDatatype = outputs.filter((output) => output.datatype && output.datatype === input.datatype);
    if (matchingDatatype.length === 1) return matchingDatatype[0];
    if (outputs.length === 1) return outputs[0];
    return matchingDatatype[0] ?? outputs[0];
}

/**
 * App inputs often point at a validator follow-task rather than the producing app.
 * Data nodes always belong to the producing app (or staging task), not the validator.
 */
function resolveInputProducer(
    input: ITaskInput,
    tasksById: Map<string, ITask>
): { producerTask: ITask; output: ITaskOutput } | undefined {
    if (!input.task_id) return undefined;
    const sourceTask = tasksById.get(input.task_id);
    if (!sourceTask) return undefined;

    if (isValidatorService(sourceTask.service ?? '')) {
        const producerTask = sourceTask.follow_task_id ? tasksById.get(sourceTask.follow_task_id) : undefined;
        if (!producerTask) return undefined;
        const validatorOutputId = sourceTask.config?._outputs?.[0]?.id;
        const output =
            producerTask.config?._outputs?.find((output) => output.id === validatorOutputId) ??
            matchSourceOutput(producerTask, input);
        if (!output?.id) return undefined;
        return { producerTask, output };
    }

    const output = matchSourceOutput(sourceTask, input);
    if (!output?.id) return undefined;
    return { producerTask: sourceTask, output };
}

// validator tasks only have one output
function findValidatorTask(secondaryTasks: ITask[], appTaskId: string, outputId: string): ITask | undefined {
    return secondaryTasks.find(
        (task) =>
            isValidatorService(task.service ?? '') &&
            task.follow_task_id === appTaskId &&
            task.config?._outputs?.[0]?.id === outputId
    );
}

// archive tasks only have a deps_config of size one.
function findArchiveTask(secondaryTasks: ITask[], sourceTaskId: string, outputId: string): ITask | undefined {
    return secondaryTasks.find(
        (task) =>
            task.service === EBrainlifeServiceName.BRAINLIFEAPPARCHIVE &&
            task.deps_config?.[0]?.task === sourceTaskId &&
            (task.deps_config[0].subdirs?.includes(outputId) ?? true)
    );
}

function findSecondaryArchiveTask(secondaryTasks: ITask[], outputId: string): ITask | undefined {
    return secondaryTasks.find(
        (task) =>
            task.service === EBrainlifeServiceName.BRAINLIFEAPPARCHIVESECONDARY &&
            task.config?.requests?.[0]?.output?.id === outputId
    );
}

function edgeColorForDatatype(datatypeName: string | undefined, datatypeId: string | undefined): string {
    const key = datatypeName || datatypeId;
    if (!key) return FALLBACK_EDGE_COLOR;
    return legacyBrainlifeStringToColor(key);
}

export function collectDatasetIdsFromTasks(tasks: ITask[]): string[] {
    const ids = new Set<string>();
    tasks.forEach((task) => {
        task.config?._inputs?.forEach((input) => {
            if (input.dataset_id) ids.add(input.dataset_id);
        });
        task.config?._outputs?.forEach((output) => {
            if (output.dataset_id) ids.add(output.dataset_id);
        });
        task.config?.datasets?.forEach((dataset) => {
            if (dataset.id) ids.add(dataset.id); // for staging tasks
            const archiveDatasetId = dataset.dataset_id; // for archive tasks
            if (archiveDatasetId) ids.add(archiveDatasetId);
        });
    });
    return [...ids].sort();
}

function buildDataNode(params: {
    producerTask: ITask;
    output: ITaskOutput;
    role: ProcessGraphDataNode['role'];
    datasetsById: Map<string, IDataset>;
    datatypesMap: IDatatypesMap | undefined;
    validatorTask?: ITask;
    archiveTask?: ITask;
    secondaryArchiveTask?: ITask;
}): ProcessGraphDataNode | undefined {
    const { producerTask, output, role, datasetsById, datatypesMap, validatorTask, archiveTask, secondaryArchiveTask } =
        params;
    if (!producerTask._id || !output.id) return undefined;

    // if output does not have a dataset_id, use the dataset_id from the archive task
    const datasetId = output.dataset_id ?? archiveTask?.config?.datasets?.[0]?.dataset_id;
    const dataset = datasetId ? datasetsById.get(datasetId) : undefined;
    const datatypeId = getId(output.datatype);
    const datatype = datatypeId ? datatypesMap?.get(datatypeId)?.datatype : undefined;
    const isArchived = !!dataset || !!datasetId;

    return {
        id: getDataNodeId(producerTask._id, output.id),
        kind: 'data',
        role,
        producerTaskId: producerTask._id,
        producerStatus: producerTask.status,
        output,
        outputId: output.id,
        datatype,
        datatypeId: datatypeId ?? getId(dataset?.datatype),
        datatypeTags: output.datatype_tags ?? dataset?.datatype_tags ?? [],
        annotations: output.tags ?? dataset?.tags ?? [],
        dataset,
        datasetId,
        subject: subjectFrom(output, dataset, producerTask),
        session: sessionFrom(output, dataset, producerTask),
        isArchived,
        shouldValidate: !!datatype?.validator && role !== 'staging', // only set to should validate if not staging task (if staging, it's already validated)
        shouldArchive: !!output.archive && !datasetId, // only set to should archive if not already archived
        validatorTaskId: validatorTask?._id,
        validatorStatus: validatorTask?.status,
        archiveTaskId: archiveTask?._id,
        archiveStatus: archiveTask?.status,
        secondaryArchiveTaskId: secondaryArchiveTask?._id,
        secondaryArchiveStatus: secondaryArchiveTask?.status,
    };
}

export function buildProcessGraph(
    tasks: ITask[] | undefined,
    datasets: IDataset[] | undefined,
    datatypesMap: IDatatypesMap | undefined
): ProcessGraph {
    if (!tasks) return { nodes: [], edges: [] };

    const tasksById = new Map<string, ITask>();
    tasks.forEach((task) => {
        if (task._id) tasksById.set(task._id, task);
    });

    const appTasks = tasks.filter((task) => isPrimaryService(task.service || ''));
    const stagingTasks = tasks.filter(isStagingTask);
    const secondaryTasks = tasks.filter((task) => isSecondaryService(task.service || ''));

    const datasetsById = new Map<string, IDataset>();
    (datasets ?? []).forEach((dataset) => {
        if (dataset._id) datasetsById.set(dataset._id, dataset);
    });

    const dataNodes = new Map<string, ProcessGraphDataNode>();
    const consumedStagingNodeIds = new Set<string>();

    const addDataNode = (node: ProcessGraphDataNode | undefined) => {
        if (!node || dataNodes.has(node.id)) return;
        dataNodes.set(node.id, node);
    };

    stagingTasks.forEach((stagingTask) => {
        (stagingTask.config?._outputs ?? []).forEach((output) => {
            addDataNode(
                buildDataNode({
                    producerTask: stagingTask,
                    output,
                    role: 'staging',
                    datasetsById,
                    datatypesMap,
                })
            );
        });
    });

    appTasks.forEach((appTask) => {
        if (!appTask._id) return;
        (appTask.config?._outputs ?? []).forEach((output) => {
            if (!output.id) return;
            const validatorTask = findValidatorTask(secondaryTasks, appTask._id as string, output.id);
            const archiveSourceId = validatorTask?._id ?? appTask._id;
            const archiveTask = archiveSourceId
                ? findArchiveTask(secondaryTasks, archiveSourceId, output.id)
                : undefined;
            const secondaryArchiveTask = findSecondaryArchiveTask(secondaryTasks, output.id);
            addDataNode(
                buildDataNode({
                    producerTask: appTask,
                    output,
                    role: 'output',
                    datasetsById,
                    datatypesMap,
                    validatorTask,
                    archiveTask,
                    secondaryArchiveTask,
                })
            );
        });
    });

    const edges: ProcessGraphEdge[] = [];
    const edgeIds = new Set<string>();

    const addEdge = (
        sourceNodeId: string,
        targetNodeId: string,
        datatypeId?: string,
        datatypeName?: string,
        datatypeTags?: string[],
        annotations?: string[]
    ) => {
        const id = `${sourceNodeId}->${targetNodeId}`;
        if (edgeIds.has(id)) return;
        edgeIds.add(id);
        edges.push({
            id,
            sourceNodeId,
            targetNodeId,
            datatypeId,
            datatypeTags: datatypeTags ?? [],
            annotations: annotations ?? [],
            datatypeName,
            color: edgeColorForDatatype(datatypeName, datatypeId),
        });
    };

    const appNodes: ProcessGraphAppNode[] = [];
    appTasks.forEach((appTask) => {
        if (!appTask._id) return;
        const appNodeId = getAppNodeId(appTask._id);
        appNodes.push({
            id: appNodeId,
            kind: 'app',
            taskId: appTask._id,
            appId: getId(appTask.config?._app) ?? '',
            status: appTask.status,
            status_msg: appTask.status_msg,
            service: appTask.service,
        });

        (appTask.config?._inputs ?? []).forEach((input) => {
            const resolved = resolveInputProducer(input, tasksById);
            if (!resolved?.producerTask._id || !resolved.output.id) return;
            const dataNodeId = getDataNodeId(resolved.producerTask._id, resolved.output.id);
            let dataNode = dataNodes.get(dataNodeId);
            if (!dataNode) {
                dataNode = buildDataNode({
                    producerTask: resolved.producerTask,
                    output: resolved.output,
                    role: isStagingTask(resolved.producerTask) ? 'input' : 'output',
                    datasetsById,
                    datatypesMap,
                });
                addDataNode(dataNode);
            }
            if (!dataNode) return;
            if (isStagingTask(resolved.producerTask)) {
                consumedStagingNodeIds.add(dataNode.id);
            }
            const datatypeId = dataNode.datatypeId ?? input.datatype;
            addEdge(
                dataNode.id,
                appNodeId,
                datatypeId,
                dataNode.datatype?.name,
                dataNode.datatypeTags ?? [],
                dataNode.output.tags ?? []
            );
        });

        (appTask.config?._outputs ?? []).forEach((output) => {
            if (!output.id) return;
            const dataNodeId = getDataNodeId(appTask._id as string, output.id);
            const dataNode = dataNodes.get(dataNodeId);
            const datatypeId = dataNode?.datatypeId ?? getId(output.datatype);
            addEdge(appNodeId, dataNodeId, datatypeId, dataNode?.datatype?.name);
        });
    });

    consumedStagingNodeIds.forEach((nodeId) => {
        const node = dataNodes.get(nodeId);
        if (!node || node.role === 'output') return;
        dataNodes.set(nodeId, { ...node, role: 'input' });
    });

    return {
        nodes: [...appNodes, ...dataNodes.values()],
        edges,
    };
}
