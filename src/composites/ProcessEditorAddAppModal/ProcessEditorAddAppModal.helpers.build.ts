import type { IConfigureAppConfig } from '@/domains/app/App.model';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { IInstance, ITask, ITaskConfig, ITaskOutput } from '@/domains/instance/Instance.model';
import { IProject } from '@/domains/project/Project.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { ProcessEditorAddAppInputConfig, ProcessEditorAddAppOutputConfig } from './ProcessEditorAddAppModal.types';

function resolveSelectedSource(
    node: ProcessGraphDataNode,
    tasksById: Map<string, ITask>
): { taskId: string; output: ITaskOutput | undefined } {
    if (node.validatorTaskId) {
        const validator = tasksById.get(node.validatorTaskId);
        return {
            taskId: node.validatorTaskId,
            output: validator?.config?._outputs?.[0] ?? node.output,
        };
    }
    return { taskId: node.producerTaskId, output: node.output };
}

function buildPrimaryAndDependantPathsForAppSubmission(
    input: IApp['inputs'][0],
    inputAppConfig: IConfigureAppConfig['config'],
    taskId?: string,
    taskOutput?: ITaskOutput,
    dependantConfigSubdirs?: string[]
) {
    let path = '';
    const subdirs: string[] = [...(dependantConfigSubdirs ?? [])];

    const file = ((input.datatype as IDataType).files || []).find((file) => file.id === inputAppConfig.file_id);
    if (!file || !taskId) {
        return {
            path: `no such file_id: ${inputAppConfig.file_id}`,
            subdirs: [],
            isError: true,
        };
    }
    if (taskOutput?.source?.type === 'remote') {
        const mappedAccess = inputAppConfig.file_id ? taskOutput.source.files?.[inputAppConfig.file_id] : undefined;
        // Prefix-backed stores are passed as one s3:// URI so a Zarr-aware app
        // can fetch only the metadata/chunks it reads. Individual objects use
        // the freshly signed HTTPS URL.
        const mappedUrl = mappedAccess?.uri || mappedAccess?.url;
        // A per-file map is authoritative: falling back to the dataset URL
        // could silently give a multi-file app the wrong object.
        const remoteUrl =
            mappedUrl ||
            (taskOutput.source.files && Object.keys(taskOutput.source.files).length
                ? undefined
                : taskOutput.source.url);
        if (!remoteUrl) {
            return { path: `remote input is missing a URL for ${inputAppConfig.file_id}`, subdirs: [], isError: true };
        }
        return { path: remoteUrl, subdirs: [], isError: false };
    }
    const taskOutputSubdir = taskOutput?.subdir;
    let baseFilePath = `../${taskId}`;
    if (taskOutputSubdir) {
        baseFilePath = `${baseFilePath}/${taskOutputSubdir}`;
        if (!subdirs.includes(taskOutputSubdir)) {
            if (input.includes) {
                input.includes.split(`\n`).forEach((includeStr) => {
                    subdirs.push(`include:${taskOutputSubdir}/${includeStr}`);
                });
            } else {
                subdirs.push(taskOutputSubdir);
            }
        }
    }

    if (taskOutput?.files && inputAppConfig.file_id && taskOutput.files[inputAppConfig.file_id]) {
        path = `${baseFilePath}/${taskOutput.files[inputAppConfig.file_id]}`;
    } else {
        path = `${baseFilePath}/${file.filename || file.dirname}`;
    }

    return { path, subdirs, isError: false };
}

function getNextTID(tasks: Iterable<ITask>): number {
    let nextTID = 0;
    for (const task of tasks) {
        const taskTID = task.config?._tid ?? 0;
        if (taskTID >= nextTID) nextTID = taskTID + 1;
    }
    return nextTID;
}

function buildConfigAndDepsConfig(
    inputsConfig: ProcessEditorAddAppInputConfig[],
    appConfig: IConfigureAppConfig[],
    tasksById: Map<string, ITask>
): { taskConfig: ITaskConfig; depsConfig: ITask['deps_config'] } {
    const configToBuild: { [key: string]: string[] | string | number | boolean | undefined | null } = {};
    const dependantsConfigToBuild: {
        task: string;
        subdirs?: string[];
        mode?: 'filesystem' | 'reference';
    }[] = [];

    appConfig.forEach(({ config, configKey, value }) => {
        if (configKey === 'preferredResource' || configKey === 'githubBranch') return;

        const isInputType = config?.type === 'input';
        const isNumberText = config.type === 'number' && typeof value === 'string';
        const settingValue = isNumberText ? value.trim() : value;
        const hasNoValue =
            !config.optional && (settingValue === undefined || settingValue === null || settingValue === '');

        if (!isInputType) {
            if (hasNoValue) throw new Error('Missing required field: ' + configKey);
            if (isNumberText) {
                // number fields hand back the text typed in them; Apps expect a number
                configToBuild[configKey] = settingValue === '' ? undefined : Number(settingValue);
            } else {
                configToBuild[configKey] = value;
            }
        } else {
            const inputConfig = inputsConfig.find(({ input }) => input.id === config.input_id);
            if (!inputConfig) return;

            configToBuild[configKey] = inputConfig.input.multi ? [] : undefined;

            inputConfig.selectedData.forEach((node) => {
                const { taskId: selectedTaskId, output: selectedTaskOutput } = resolveSelectedSource(node, tasksById);
                if (!selectedTaskId) return;

                let dependantConfig = dependantsConfigToBuild.find((depConfig) => depConfig.task === selectedTaskId);
                if (!dependantConfig) {
                    dependantConfig = {
                        task: selectedTaskId,
                        mode: selectedTaskOutput?.source?.type === 'remote' ? 'reference' : 'filesystem',
                    };
                    dependantsConfigToBuild.push(dependantConfig);
                }
                if (selectedTaskOutput?.source?.type !== 'remote') dependantConfig.mode = 'filesystem';

                const { path, subdirs, isError } = buildPrimaryAndDependantPathsForAppSubmission(
                    inputConfig.input,
                    config,
                    selectedTaskId,
                    selectedTaskOutput,
                    dependantConfig.subdirs
                );
                if (subdirs.length > 0) dependantConfig.subdirs = subdirs;
                if (isError) throw new Error(path);
                if (!inputConfig.input.multi) {
                    configToBuild[configKey] = path;
                } else if (Array.isArray(configToBuild[configKey])) {
                    (configToBuild[configKey] as string[]).push(path);
                }
            });
        }
    });

    return {
        taskConfig: configToBuild,
        depsConfig: dependantsConfigToBuild,
    };
}

function buildInputsAndMeta(
    inputsConfig: ProcessEditorAddAppInputConfig[],
    appConfig: IConfigureAppConfig[],
    tasksById: Map<string, ITask>
) {
    const _inputsListToBuild: NonNullable<ITaskConfig['_inputs']> = [];
    const metaObjToBuild: {
        subject?: string | boolean | number;
        session?: string | boolean | number;
        run?: string | boolean | number;
    } = {};

    inputsConfig.forEach(({ input, selectedData }) => {
        selectedData.forEach((node) => {
            const { taskId: selectedTaskId, output: selectedTaskOutput } = resolveSelectedSource(node, tasksById);
            const inputDatatypeId = input.id;

            _inputsListToBuild.push({
                id: inputDatatypeId,
                task_id: selectedTaskId,
                subdir: selectedTaskOutput?.subdir || '',
                meta: selectedTaskOutput?.meta || {},
                tags: selectedTaskOutput?.tags || [],
                datatype: selectedTaskOutput?.datatype,
                datatype_tags: selectedTaskOutput?.datatype_tags,
                keys: appConfig
                    .filter((config) => config.config.input_id === inputDatatypeId)
                    .map((config) => config.configKey),
                project: selectedTaskOutput?.project,
                dataset_id: selectedTaskOutput?.dataset_id,
                source: selectedTaskOutput?.source,
            });

            if (!metaObjToBuild.subject) metaObjToBuild.subject = selectedTaskOutput?.meta?.subject as string;
            if (!metaObjToBuild.session) metaObjToBuild.session = selectedTaskOutput?.meta?.session as string | number;
            if (!metaObjToBuild.run) metaObjToBuild.run = selectedTaskOutput?.meta?.run as string | number;
        });
    });

    return {
        _inputs: _inputsListToBuild,
        meta: metaObjToBuild,
    };
}

function buildOutputConfig(
    inputsConfig: ProcessEditorAddAppInputConfig[],
    outputsConfig: ProcessEditorAddAppOutputConfig,
    globalMeta: {
        subject?: string | boolean | number;
        session?: string | boolean | number;
        run?: string | boolean | number;
    },
    selectedApp: IApp,
    projectId: string
): ITaskOutput[] {
    const _outputs: ITaskOutput[] = [];

    selectedApp.outputs.forEach((output) => {
        const outputItem: ITaskOutput = {
            id: output.id,
            datatype: (output.datatype as IDataType)?._id,
            desc: output.desc || selectedApp.name,
            meta: globalMeta,
            tags: outputsConfig.annotations,
        };

        if (outputsConfig.archive) {
            outputItem.archive = {
                project: projectId,
                desc: outputsConfig.archiveDesc,
            };
        }

        if (output.output_on_root) {
            outputItem.files = output.files;
        } else {
            outputItem.subdir = output.id;
        }

        const datatypeTagsSet = new Set<string>();
        (output.datatype_tags || []).forEach((datatypeTag) => datatypeTagsSet.add(datatypeTag));
        if (output.datatype_tags_pass) {
            inputsConfig
                .filter((inputConfig) => inputConfig.input.id === output.datatype_tags_pass)
                .forEach((inputConfig) => {
                    inputConfig.selectedData.forEach((node) => {
                        (node.datatypeTags || []).forEach((datatypeTag) => datatypeTagsSet.add(datatypeTag));
                        outputItem.meta = {
                            ...outputItem.meta,
                            ...(node.output.meta || {}),
                        };
                    });
                });
        }
        outputItem.datatype_tags = Array.from(datatypeTagsSet);
        _outputs.push(outputItem);
    });

    return _outputs;
}

export function buildCreateAppTask({
    selectedApp,
    inputsConfig,
    appConfig,
    outputsConfig,
    project,
    instance,
    tasksById,
}: {
    selectedApp: IApp;
    inputsConfig: ProcessEditorAddAppInputConfig[];
    appConfig: IConfigureAppConfig[];
    outputsConfig: ProcessEditorAddAppOutputConfig;
    project: IProject;
    instance: IInstance;
    tasksById: Map<string, ITask>;
}): ITask {
    const { taskConfig, depsConfig } = buildConfigAndDepsConfig(inputsConfig, appConfig, tasksById);
    const { meta, _inputs } = buildInputsAndMeta(inputsConfig, appConfig, tasksById);
    const _outputs = buildOutputConfig(inputsConfig, outputsConfig, meta, selectedApp, project._id);

    const task: ITask = {
        config: {
            ...taskConfig,
            _inputs,
            _outputs,
            _app: selectedApp._id,
            _tid: getNextTID(tasksById.values()),
        },
        instance_id: instance._id,
        name: selectedApp.name,
        desc: selectedApp.desc,
        service: selectedApp.github,
        deps_config: depsConfig,
        retry: selectedApp.retry,
        service_branch: selectedApp.github_branch,
    };

    const preferredResource = appConfig.find((config) => config.configKey === 'preferredResource')?.value;
    const githubBranch = appConfig.find((config) => config.configKey === 'githubBranch')?.value;
    if (preferredResource) task.preferred_resource_id = preferredResource as string;
    if (githubBranch) task.service_branch = githubBranch as string;

    const gids = [project.group_id as number];
    if (!project.noPublicResource) gids.push(1);
    task.gids = gids;

    return task;
}
