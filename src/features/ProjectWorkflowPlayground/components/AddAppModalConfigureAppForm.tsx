import useCreateTask from '@/hooks/useCreateNewTask';
import useGetProjectById from '@/hooks/useGetProjectById';
import { IApp, IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { ITask, ITaskInput, ITaskOutput } from '@/models/Instance.model';
import { useToast } from '@chakra-ui/react';
import { Formik } from 'formik';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useGetInstanceTasksObj, useGetPlaygroundDatasetsWithTask } from '../store/Playground.store';
import { getDatasetsForInstanceTasksInput } from '../store/Playground.store.helpers';
import { IAddAppModalConfigureInput, IAddAppModalConfigureOutput, IConfigureAppConfig } from './AddAppModal.types';
import AddAppModalConfigureAppFormComponents from './AddAppModalConfigureAppFormComponents';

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

    errors.inputsConfig = inputsConfig.map(({ input, selectedDatasetIds }) => {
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
                (config.type === 'boolean' || config.type === 'number' || config.type === 'string') &&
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

// This function exists as a convenience method as this logic is reused in multiple places.
function getDatasetAndTaskDatasetOutput(
    datasetId: string,
    playgroundDatasets: {
        dataset: IDataset;
        task: ITask;
    }[]
) {
    const foundDatasetTaskObj = playgroundDatasets.find(({ dataset }) => dataset._id === datasetId);
    if (!foundDatasetTaskObj)
        return {
            datasetTask: undefined,
            taskDatasetOutput: undefined,
        };
    const taskDatasetOutput = (foundDatasetTaskObj.task.config?._outputs || []).find(
        (output) => output.dataset_id === datasetId
    );
    return { datasetTask: foundDatasetTaskObj, taskDatasetOutput };
}

function getNextTID(tasks: ITask[]) {
    let nextTID = 0;
    tasks.forEach((task, index) => {
        const taskTID = task?.config?._tid || index;
        if (taskTID >= nextTID) nextTID = taskTID + 1;
    });
    return nextTID;
}

function AddAppModalConfigureAppForm({ selectedApp, onBack }: { selectedApp: IApp; onBack: () => void }) {
    const { projectId } = useParams<{ projectId: string }>();
    const toast = useToast();
    const { data: project } = useGetProjectById(projectId);
    const isInitialized = useRef(false);
    const instanceTasks = useGetInstanceTasksObj();
    const [inputsConfig, setInputsConfig] = useState<IAddAppModalConfigureInput[]>([]);
    const [appConfig, setAppConfig] = useState<IConfigureAppConfig[]>([]);
    const [outputsConfig, setOutputsConfig] = useState<IAddAppModalConfigureOutput>({
        notes: '',
        archive: false,
        archiveDesc: '',
        tags: [],
    });
    const { mutate, isPending } = useCreateTask();
    const datasetsForPlayground = useGetPlaygroundDatasetsWithTask();

    // we only want this to run once initially
    useEffect(() => {
        if (isInitialized.current) return;
        isInitialized.current = true;
        const allSelectedDatasetIds = new Set<string>();
        const initialInputsConfig = selectedApp.inputs.map((input) => {
            let selectedDatasetIds: string[] = [];
            getDatasetsForInstanceTasksInput(input, datasetsForPlayground).forEach(({ dataset }) => {
                if (!dataset?._id || allSelectedDatasetIds.has(dataset?._id)) return;
                allSelectedDatasetIds.add(dataset._id);
                selectedDatasetIds.push(dataset._id);
            });
            // if multi is true, we dont select anything by default. If multi is false,we only select one if there is only one datatype to select
            if (selectedDatasetIds.length > 1) {
                selectedDatasetIds = [];
            }

            return {
                input,
                selectedDatasetIds: selectedDatasetIds,
            };
        });
        setInputsConfig(initialInputsConfig);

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
        setAppConfig(appConfigs);
    }, [datasetsForPlayground, instanceTasks, selectedApp]);

    function getPrimaryAndDependantPaths(
        input: IApp['inputs'][0],
        inputAppConfig: IConfigureAppConfig['config'],
        selectedDataset: { dataset: IDataset; task: ITask },
        taskDatasetOutput: ITaskOutput | undefined,
        dependantConfigSubdirs?: string[]
    ) {
        let path = '';
        const subdirs: string[] = [...(dependantConfigSubdirs || [])];

        const file = ((input.datatype as IDataType).files || []).find((file) => file.id === inputAppConfig.file_id);
        const selectedDatasetTaskId = selectedDataset?.task?._id;
        if (!file || !selectedDatasetTaskId) {
            return {
                path: `no such file_id: ${inputAppConfig.file_id}`,
                subdirs: [],
                isError: true,
            };
        }
        const taskOutputSubdir = taskDatasetOutput?.subdir;
        let baseFilePath = `../${selectedDatasetTaskId}`;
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

        if (
            taskDatasetOutput &&
            taskDatasetOutput.files &&
            inputAppConfig.file_id &&
            taskDatasetOutput.files[inputAppConfig.file_id]
        ) {
            path = `${baseFilePath}/${taskDatasetOutput.files[inputAppConfig.file_id]}`;
        } else {
            path = `${baseFilePath}/${file.filename || file.dirname}`;
        }

        return { path, subdirs, isError: false };
    }

    function buildInputConfigForAppSubmission(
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

                configToBuild[configKey] = inputConfig.input.multi ? [] : '';

                inputConfig.selectedDatasetIds.forEach((selectedDatasetId) => {
                    const { datasetTask: selectedDatasetTask, taskDatasetOutput: selectedDatasetTaskOutput } =
                        getDatasetAndTaskDatasetOutput(selectedDatasetId, datasetsForPlayground);
                    const selectedDatasetTaskId = selectedDatasetTask?.task?._id;
                    if (!selectedDatasetTask || !selectedDatasetTaskId) return;

                    // find existing dependant or initialize new list
                    let dependantConfig = dependantsConfigToBuild.find(
                        (existingConfig) => existingConfig.task === selectedDatasetTaskId
                    );
                    if (!dependantConfig) {
                        dependantConfig = { task: selectedDatasetTaskId };
                        dependantsConfigToBuild.push(dependantConfig);
                    }

                    const { path, subdirs, isError } = getPrimaryAndDependantPaths(
                        inputConfig.input,
                        config,
                        selectedDatasetTask,
                        selectedDatasetTaskOutput,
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

        const _inputsListToBuild: ITaskInput[] = [];
        const metaObjToBuild: {
            subject?: string | boolean | number;
            session?: string | boolean | number;
            run?: string | boolean | number;
        } = {};
        inputsConfig.forEach(({ input, selectedDatasetIds }) => {
            selectedDatasetIds.forEach((selectedDatasetId) => {
                const inputDatatypeId = input.id;
                const { datasetTask: selectedDatasetTask, taskDatasetOutput: selectedDatasetTaskOutput } =
                    getDatasetAndTaskDatasetOutput(selectedDatasetId, datasetsForPlayground);
                if (!selectedDatasetTask || !selectedDatasetTask.dataset._id) return;
                const { dataset, task } = selectedDatasetTask;

                _inputsListToBuild.push({
                    id: inputDatatypeId,
                    task_id: task._id,
                    subdir: selectedDatasetTaskOutput?.subdir,
                    meta: dataset.meta || {},
                    tags: dataset.tags || [],
                    datatype: dataset.datatype?._id,
                    datatype_tags: dataset.datatype_tags,
                    keys: appConfig
                        .filter((config) => config.config.input_id === inputDatatypeId)
                        .map((config) => config.configKey),
                    project: dataset.project as string,
                    dataset_id: dataset._id,
                });

                if (!metaObjToBuild.subject) metaObjToBuild.subject = dataset?.meta?.subject;
                if (!metaObjToBuild.session) metaObjToBuild.session = dataset?.meta?.session;
                if (!metaObjToBuild.run) metaObjToBuild.run = dataset?.meta?.run;
            });
        });

        return {
            inputConfig: configToBuild,
            inputDependantsConfig: dependantsConfigToBuild,
            _inputs: _inputsListToBuild,
            meta: metaObjToBuild,
        };
    }

    function buildOutputConfigForAppSubmission(
        inputsConfig: IAddAppModalConfigureInput[],
        outputsConfig: IAddAppModalConfigureOutput,
        metaGeneratedFromInputConfig: {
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
                meta: metaGeneratedFromInputConfig,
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
                        inputConfig.selectedDatasetIds.forEach((selectedDatasetId) => {
                            const { datasetTask: selectedDatasetTask } = getDatasetAndTaskDatasetOutput(
                                selectedDatasetId,
                                datasetsForPlayground
                            );
                            if (!selectedDatasetTask) return;
                            (selectedDatasetTask.dataset.datatype_tags || []).forEach((datatypeTag) => {
                                datatypeTagsSet.add(datatypeTag);
                            });
                            outputItem.meta = {
                                ...outputItem.meta,
                                ...(selectedDatasetTask.dataset.meta || {}),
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

        const { inputConfig, inputDependantsConfig, meta, _inputs } = buildInputConfigForAppSubmission(
            inputsConfig,
            appConfig
        );
        const _outputs = buildOutputConfigForAppSubmission(inputsConfig, outputsConfig, meta);
        const task: ITask = {
            config: {
                ...inputConfig,
                _inputs: _inputs,
                _outputs: _outputs,
                _app: selectedApp._id,
                _tid: getNextTID(instanceTasks.tasks),
            },
            instance_id: instanceTasks.instance._id,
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
            onSuccess: () => {
                toast({
                    title: `Adding ${selectedApp.name} to pipeline`,
                    position: 'top-right',
                    status: 'success',
                    isClosable: true,
                });
            },
            onError: () => {
                toast({
                    title: 'There was an error adding the app to the pipeline',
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
                inputsConfig,
                appConfig,
                outputsConfig,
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
