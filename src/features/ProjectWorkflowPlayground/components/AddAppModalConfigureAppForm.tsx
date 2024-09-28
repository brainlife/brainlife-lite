import { createAppRuleIdentifier } from '@/features/ProjectWorkflowPipeline/components/PipelineFlowchart.helpers';
import useCreateTask from '@/hooks/useCreateNewTask';
import useGetProjectById from '@/hooks/useGetProjectById';
import { IApp, IDataType } from '@/models/App.model';
import { ITask, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { useToast } from '@chakra-ui/react';
import { Formik } from 'formik';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ITaskData } from '../ProjectWorkflow.types';
import { IAddAppModalConfigureInput, IAddAppModalConfigureOutput, IConfigureAppConfig } from './AddAppModal.types';
import AddAppModalConfigureAppFormComponents from './AddAppModalConfigureAppFormComponents';
import {
    useFocusNode,
    useAddOrUpdateStoreTask,
    useCreateGraphFromState,
} from '@/components/Flowchart/store/Flowchart.store.actions';
import {
    useGetPlayground,
    useGetInstancesTasksObj,
    useGetTaskData,
} from '@/components/Flowchart/store/Flowchart.store.getters';
import {
    getCompatibleTaskDataForAppInput,
    getTaskOutput,
    getStoreTaskById,
} from '@/components/Flowchart/store/Flowchart.store.utils';

const validationFunction = ({
    inputsConfig,
    appConfig,
}: {
    inputsConfig: IAddAppModalConfigureInput[];
    appConfig: IConfigureAppConfig[];
    outputsConfig: IAddAppModalConfigureOutput;
}) => {
    const errors: {
        inputsConfig?: (string | undefined)[];
        appConfig?: (string | undefined)[];
    } = {
        inputsConfig: [],
        appConfig: [],
    };

    errors.inputsConfig = inputsConfig.map(({ input, selectedTaskData: selectedDatasetIds }) => {
        if (!input.optional && selectedDatasetIds.length === 0) {
            return 'This is required';
        } else {
            return undefined;
        }
    });
    if (errors.inputsConfig.every((x) => x === undefined)) delete errors.inputsConfig;

    errors.appConfig = appConfig.map(({ config, value }) => {
        if (config.optional) {
            return undefined;
        } else {
            if (
                (config.type === 'boolean' ||
                    config.type === 'number' ||
                    config.type === 'string' ||
                    config.type === 'enum') &&
                (value === undefined || value === null || value === '')
            ) {
                return 'This is required';
            } else {
                return undefined;
            }
        }
    });
    if (errors.appConfig.every((x) => x === undefined)) delete errors.appConfig;
    return errors;
};

function getNextTID(tasks: ITask[]) {
    let nextTID = 0;
    tasks.forEach((task, index) => {
        const taskTID = task?.config?._tid || index;
        if (taskTID >= nextTID) nextTID = taskTID + 1;
    });
    return nextTID;
}

function AddAppModalConfigureAppForm({
    selectedApp,
    onBack,
    onClose,
}: {
    selectedApp: IApp;
    onBack: () => void;
    onClose: () => void;
}) {
    const focusNode = useFocusNode();
    const playground = useGetPlayground();
    const { projectId } = useParams<{ projectId: string }>();
    const addOrUpdateStoreTask = useAddOrUpdateStoreTask();
    const createGraphFromState = useCreateGraphFromState();
    const toast = useToast();
    const { data: project } = useGetProjectById(projectId);
    const isInitialized = useRef(false);
    const instancesTasks = useGetInstancesTasksObj(); // as this is in the playground, we only expect to use the first one
    const [initialInputsConfig, setInitialInputsConfig] = useState<IAddAppModalConfigureInput[]>([]);
    const [initialAppConfig, setInitialAppConfig] = useState<IConfigureAppConfig[]>([]);
    const [initialOutputsConfig] = useState<IAddAppModalConfigureOutput>({
        notes: '',
        archive: false,
        archiveDesc: `${playground?.name} - (Playground ID: ${playground?._id})`,
        tags: [],
    });
    const { mutate, isPending } = useCreateTask();
    const playgroundTaskData = useGetTaskData();

    // we only want this to run once initially
    useEffect(() => {
        if (isInitialized.current) return;
        isInitialized.current = true;
        const allSelectedTaskData: ITaskData[] = [];
        const initialInputsConfig = selectedApp.inputs.map((input) => {
            let selectedTaskData: ITaskData[] = [];

            getCompatibleTaskDataForAppInput(input, playgroundTaskData).forEach((taskData) => {
                if (allSelectedTaskData.find((x) => x.taskDataId === taskData.taskDataId)) return;
                allSelectedTaskData.push(taskData);
                selectedTaskData.push(taskData);
            });
            // if multi is true, we dont select anything by default. If multi is false,we only select one if there is only one datatype to select
            if (selectedTaskData.length > 1) {
                selectedTaskData = [];
            }

            return {
                input,
                selectedTaskData,
            };
        });
        setInitialInputsConfig(initialInputsConfig);

        const configsAsList = Object.entries(selectedApp.config || {});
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
                    default: selectedApp.github_branch,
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
        setInitialAppConfig(appConfigs);
    }, [playgroundTaskData, selectedApp]);

    function getPrimaryAndDependantPaths(
        input: IApp['inputs'][0],
        inputAppConfig: IConfigureAppConfig['config'],
        taskId?: string,
        taskOutput?: ITaskOutput,
        dependantConfigSubdirs?: string[]
    ) {
        let path = '';
        const subdirs: string[] = [...(dependantConfigSubdirs || [])];

        const file = ((input.datatype as IDataType).files || []).find((file) => file.id === inputAppConfig.file_id);
        if (!file || !taskId) {
            return {
                path: `no such file_id: ${inputAppConfig.file_id}`,
                subdirs: [],
                isError: true,
            };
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

    function buildConfigAndDepsConfigForAppSubmission(
        inputsConfig: IAddAppModalConfigureInput[],
        appConfig: IConfigureAppConfig[]
    ) {
        const configToBuild: { [key: string]: string[] | string | number | boolean | undefined | null } = {};
        const dependantsConfigToBuild: { task: string; subdirs?: string[] }[] = []; // list of dependent task Ids and their subdirectories
        appConfig.forEach(({ config, configKey, value }) => {
            if (configKey === 'preferredResource' || configKey === 'githubBranch') return;

            if (!config.type || config.type !== 'input') {
                if (!config.optional && (value === undefined || value === null || value === '')) {
                    toast({
                        title: 'Error',
                        description: 'Missing required field: ' + configKey,
                        status: 'error',
                        position: 'top-right',
                        isClosable: true,
                    });
                    throw new Error('Missing required field: ' + configKey);
                }
                configToBuild[configKey] = value;
            } else {
                const inputConfig = inputsConfig.find(({ input }) => input.id === config.input_id);
                if (!inputConfig) return;

                configToBuild[configKey] = inputConfig.input.multi ? [] : undefined;

                inputConfig.selectedTaskData.forEach(({ taskId, dtvTaskId, id }) => {
                    let selectedTaskId = taskId;
                    let selectedTaskOutput = getTaskOutput(taskId as string, id as string, instancesTasks);
                    if (dtvTaskId) {
                        const dtvTask = getStoreTaskById(dtvTaskId, instancesTasks);
                        selectedTaskId = dtvTaskId;
                        selectedTaskOutput = (dtvTask?.config?._outputs || [])[0];
                    }
                    if (!selectedTaskId) return;

                    // find existing dependent config or initialize new list
                    let dependantConfig = dependantsConfigToBuild.find(
                        (existingConfig) => existingConfig.task === selectedTaskId
                    );
                    if (!dependantConfig) {
                        dependantConfig = { task: selectedTaskId };
                        dependantsConfigToBuild.push(dependantConfig);
                    }

                    const { path, subdirs, isError } = getPrimaryAndDependantPaths(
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
                    } else {
                        (configToBuild[configKey] as string[]).push(path);
                    }
                });
            }
        });

        return {
            inputConfig: configToBuild,
            inputDependantsConfig: dependantsConfigToBuild,
        };
    }

    function buildInputsAndMetaForAppSubmission(
        inputsConfig: IAddAppModalConfigureInput[],
        appConfig: IConfigureAppConfig[]
    ) {
        const _inputsListToBuild: ITaskInput[] = [];
        const metaObjToBuild: {
            subject?: string | boolean | number;
            session?: string | boolean | number;
            run?: string | boolean | number;
        } = {};
        inputsConfig.forEach(({ input, selectedTaskData }) => {
            selectedTaskData.forEach(({ taskId, dtvTaskId, id }) => {
                let selectedTaskId = taskId;
                let selectedTaskOutput = getTaskOutput(taskId as string, id as string, instancesTasks);
                if (dtvTaskId) {
                    const dtvTask = getStoreTaskById(dtvTaskId, instancesTasks);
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
                });

                if (!metaObjToBuild.subject) metaObjToBuild.subject = selectedTaskOutput?.meta?.subject as string;
                if (!metaObjToBuild.session)
                    metaObjToBuild.session = selectedTaskOutput?.meta?.session as string | number;
                if (!metaObjToBuild.run) metaObjToBuild.run = selectedTaskOutput?.meta?.run as string | number;
            });
        });

        return {
            _inputs: _inputsListToBuild,
            meta: metaObjToBuild,
        };
    }

    function buildOutputConfigForAppSubmission(
        inputsConfig: IAddAppModalConfigureInput[],
        outputsConfig: IAddAppModalConfigureOutput,
        globalMeta: {
            subject?: string | boolean | number;
            session?: string | boolean | number;
            run?: string | boolean | number;
        }
    ) {
        const _outputs: ITaskOutput[] = [];

        selectedApp.outputs.forEach((output) => {
            const outputItem: ITaskOutput = {
                id: output.id,
                datatype: (output.datatype as IDataType)?._id,
                desc: output.desc || selectedApp.name,
                meta: globalMeta,
                tags: outputsConfig.tags,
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
                        inputConfig.selectedTaskData.forEach(({ datatypeTags, taskId, id }) => {
                            (datatypeTags || []).forEach((datatypeTag) => {
                                datatypeTagsSet.add(datatypeTag);
                            });

                            const taskOutput = getTaskOutput(taskId as string, id as string, instancesTasks);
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

    const handleSubmit = ({
        inputsConfig,
        appConfig,
        outputsConfig,
    }: {
        inputsConfig: IAddAppModalConfigureInput[];
        appConfig: IConfigureAppConfig[];
        outputsConfig: IAddAppModalConfigureOutput;
    }) => {
        if (!project || !projectId) return;
        let meta = {};
        const { inputConfig, inputDependantsConfig } = buildConfigAndDepsConfigForAppSubmission(
            inputsConfig,
            appConfig
        );

        const { meta: metaFromFunction, _inputs } = buildInputsAndMetaForAppSubmission(inputsConfig, appConfig);

        meta = {
            ...meta,
            ...metaFromFunction,
        };
        const _outputs = buildOutputConfigForAppSubmission(inputsConfig, outputsConfig, meta);
        const task: ITask = {
            config: {
                ...inputConfig,
                _inputs: _inputs,
                _outputs: _outputs,
                _app: selectedApp._id,
                _tid: getNextTID(instancesTasks[0].tasks),
            },
            instance_id: instancesTasks[0].instance._id,
            name: selectedApp.name,
            desc: selectedApp.desc,
            service: selectedApp.github,
            deps_config: inputDependantsConfig,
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

        mutate(task, {
            onSuccess: (res) => {
                toast({
                    title: `Adding ${selectedApp.name} to the playground`,
                    position: 'top-right',
                    status: 'success',
                    isClosable: true,
                });
                addOrUpdateStoreTask(res.data.task);
                createGraphFromState();
                const appId = createAppRuleIdentifier(res.data.task.config?._app as string, res.data.task.config);
                focusNode(appId);
                onClose();
            },
            onError: () => {
                toast({
                    title: 'There was an error adding the app to the playground',
                    position: 'top-right',
                    status: 'error',
                    isClosable: true,
                });
            },
        });
    };

    return (
        <Formik
            initialValues={{
                inputsConfig: initialInputsConfig,
                appConfig: initialAppConfig,
                outputsConfig: initialOutputsConfig,
            }}
            enableReinitialize
            validate={validationFunction}
            onSubmit={handleSubmit}
            validateOnMount
        >
            {(props) => (
                <AddAppModalConfigureAppFormComponents
                    {...props}
                    selectedApp={selectedApp}
                    onBack={onBack}
                    isLoading={isPending}
                />
            )}
        </Formik>
    );
}

export default AddAppModalConfigureAppForm;
