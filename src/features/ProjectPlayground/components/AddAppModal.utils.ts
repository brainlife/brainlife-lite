import { IInstanceAndTasks } from '@/hooks/instanceTasksCompositeQueries';
import { IApp, IAppConfig, IDataType } from '@/models/App.model';
import { ITask, ITaskConfig, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { IPlaygroundData } from '../hooks/useGetPlaygroundData';
import { getId } from '@/utils/common';
import { tagsMatch } from '@/utils/Datatype.helpers';
import { IAddAppModalConfigureInput, IAddAppModalConfigureOutput, IConfigureAppConfig } from './AddAppModal.types';

export const appConfigsAsList = (app: IApp) => {
    const configsAsList = Object.entries(app.config || {});
    configsAsList.push(
        [
            'preferredResource',
            {
                type: 'preferred-resource',
                default: '',
                optional: true,
                _order: configsAsList.length + 1,
                advanced: true,
            },
        ],
        [
            'githubBranch',
            {
                type: 'github-branch',
                default: app.github_branch || '',
                optional: true,
                _order: configsAsList.length + 2,
                advanced: true,
            },
        ]
    );

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const appConfigs = configsAsList
        .map(([key, value]) => {
            return {
                configKey: key,
                config: value,
                value: value.default,
            };
        })
        .sort((a, b) => ((a.config._order || 0) > (b.config._order || 0) ? 1 : -1));
    return appConfigs;
};

export const getTaskFromInstanceTasksHelper = (
    taskId: string | undefined,
    instanceTasks: IInstanceAndTasks | undefined
) => {
    if (!instanceTasks || !taskId) return undefined;
    return instanceTasks.tasks.find((task) => task._id === taskId);
};

export const getTaskOutputFromInstanceTasksHelper = (
    taskId: string | undefined,
    outputId: string | undefined,
    instanceTasks: IInstanceAndTasks | undefined
) => {
    if (!instanceTasks || !taskId || !outputId) return undefined;
    const task = getTaskFromInstanceTasksHelper(taskId, instanceTasks);
    return task?.config?._outputs?.find((output) => output.id === outputId);
};

export const getTaskInputFromInstanceTasksHelper = (
    taskId: string | undefined,
    inputId: string | undefined,
    instanceTasks: IInstanceAndTasks | undefined
) => {
    if (!instanceTasks || !taskId || !inputId) return undefined;
    const task = getTaskFromInstanceTasksHelper(taskId, instanceTasks);
    return task?.config?._inputs?.find((input) => input.id === inputId);
};

export const getAllCompatiblePlaygroundDataForAppInput = (
    appInput: IApp['inputs'][0],
    playgroundData: IPlaygroundData[]
) => {
    return playgroundData.filter(({ datatype, datatypeTags }) => {
        return (
            getId(appInput.datatype) === getId(datatype) &&
            tagsMatch(appInput.datatype_tags || [], datatypeTags || [], false)
        );
    });
};

function buildPrimaryAndDependantPathsForAppSubmission(
    input: IApp['inputs'][0],
    inputAppConfig: IAppConfig,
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
        if (!taskOutput.source.url) {
            return { path: 'remote input is missing a resolved URL', subdirs: [], isError: true };
        }
        return { path: taskOutput.source.url, subdirs: [], isError: false };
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

    if (taskOutput?.files && inputAppConfig.file_id && taskOutput?.files[inputAppConfig.file_id]) {
        path = `${baseFilePath}/${taskOutput.files[inputAppConfig.file_id]}`;
    } else {
        path = `${baseFilePath}/${file.filename || file.dirname}`;
    }

    return { path, subdirs, isError: false };
}

export function buildConfigAndDepsConfigForAppSubmission(
    inputsConfig: IAddAppModalConfigureInput[],
    appConfig: IConfigureAppConfig[],
    instanceTasks: IInstanceAndTasks | undefined
): { taskConfig: ITaskConfig; depsConfig: ITask['deps_config'] } {
    const configToBuild: { [key: string]: string[] | string | number | boolean | undefined | null } = {};
    const dependantsConfigToBuild: { task: string; subdirs?: string[]; mode?: 'filesystem' | 'reference' }[] = [];

    appConfig.forEach(({ config, configKey, value }) => {
        if (configKey === 'preferredResource' || configKey === 'githubBranch') return;

        const isInputType = config?.type === 'input';
        const hasNoValue = !config.optional && (value === undefined || value === null || value === '');

        if (!isInputType) {
            if (hasNoValue) throw new Error('Missing required field: ' + configKey);

            configToBuild[configKey] = value;
        } else {
            const inputConfig = inputsConfig.find(({ input }) => input.id === config.input_id);
            if (!inputConfig) return;

            configToBuild[configKey] = inputConfig.input.multi ? [] : undefined;

            inputConfig.selectedPlaygroundData.forEach(({ taskId, dtvTaskId, inputOrOutputId }) => {
                let selectedTaskId = taskId;
                let selectedTaskOutput = getTaskOutputFromInstanceTasksHelper(
                    taskId as string,
                    inputOrOutputId as string,
                    instanceTasks
                );
                if (dtvTaskId) {
                    const dtvTask = getTaskFromInstanceTasksHelper(dtvTaskId, instanceTasks);
                    selectedTaskId = dtvTaskId;
                    selectedTaskOutput = (dtvTask?.config?._outputs ?? [])[0];
                }
                if (!selectedTaskId) return;

                // find existing dependent config or initialize new list
                let dependantConfig = dependantsConfigToBuild.find((depConfig) => depConfig.task === selectedTaskId);
                if (!dependantConfig) {
                    dependantConfig = {
                        task: selectedTaskId,
                        mode: selectedTaskOutput?.source?.type === 'remote' ? 'reference' : 'filesystem',
                    };
                    dependantsConfigToBuild.push(dependantConfig);
                }

                const { path, subdirs, isError } = buildPrimaryAndDependantPathsForAppSubmission(
                    inputConfig.input,
                    config,
                    selectedTaskId,
                    selectedTaskOutput,
                    dependantConfig.subdirs
                );
                // we want dependantConfig.subdirs to remain undefined if there are no subdirs. Not sure if this is necessary, but this is how the old code works
                if (subdirs.length > 0) dependantConfig.subdirs = subdirs;
                if (isError || !inputConfig.input.multi) {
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

export function buildInputsAndMetaForAppSubmission(
    inputsConfig: IAddAppModalConfigureInput[],
    appConfig: IConfigureAppConfig[],
    instanceTasks: IInstanceAndTasks | undefined
) {
    const _inputsListToBuild: ITaskInput[] = [];
    const metaObjToBuild: {
        subject?: string | boolean | number;
        session?: string | boolean | number;
        run?: string | boolean | number;
    } = {};
    inputsConfig.forEach(({ input, selectedPlaygroundData }) => {
        selectedPlaygroundData.forEach(({ taskId, dtvTaskId, inputOrOutputId: id }) => {
            let selectedTaskId = taskId;
            let selectedTaskOutput = getTaskOutputFromInstanceTasksHelper(
                taskId as string,
                id as string,
                instanceTasks
            );
            if (dtvTaskId) {
                const dtvTask = getTaskFromInstanceTasksHelper(dtvTaskId, instanceTasks);
                selectedTaskId = dtvTaskId;
                selectedTaskOutput = (dtvTask?.config?._outputs || [])[0];
            }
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

export function buildOutputConfigForAppSubmission(
    inputsConfig: IAddAppModalConfigureInput[],
    outputsConfig: IAddAppModalConfigureOutput,
    globalMeta: {
        subject?: string | boolean | number;
        session?: string | boolean | number;
        run?: string | boolean | number;
    },
    selectedApp: IApp,
    projectId: string,
    instanceTasks: IInstanceAndTasks | undefined
) {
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
                    inputConfig.selectedPlaygroundData.forEach(({ datatypeTags, taskId, inputOrOutputId: id }) => {
                        (datatypeTags || []).forEach((datatypeTag) => {
                            datatypeTagsSet.add(datatypeTag);
                        });

                        const taskOutput = getTaskOutputFromInstanceTasksHelper(
                            taskId as string,
                            id as string,
                            instanceTasks
                        );
                        outputItem.meta = {
                            ...outputItem.meta,
                            ...(taskOutput?.meta || {}),
                        };
                    });
                });
        }
        outputItem.datatype_tags = Array.from(datatypeTagsSet);
        _outputs.push(outputItem);
    });

    return _outputs;
}
