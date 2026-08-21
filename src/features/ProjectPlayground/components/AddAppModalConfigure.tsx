import DisplayAppSummary from '@/components/DisplayAppSummary';
import {
    useAddOrUpdateStoreTask,
    useCreateGraphFromState,
    useFocusNode,
} from '@/components/Flowchart/store/Flowchart.store.actions';
import { useGetInstanceTasksObj } from '@/components/Flowchart/store/Flowchart.store.getters';
import { projectQueries } from '@/hooks/projectQueries';
import useCreateTask from '@/hooks/useCreateTask';
import { IApp } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';
import { Box, Button, DialogActions, DialogContent } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Formik } from 'formik';
import { useSnackbar } from 'notistack';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import useGetPlaygroundData from '../hooks/useGetPlaygroundData';
import {
    IAddAppModalConfigureInput,
    IAddAppModalConfigureOutput,
    IConfigureAppConfig,
    TAppWizardStep,
} from './AddAppModal.types';
import {
    appConfigsAsList,
    buildConfigAndDepsConfigForAppSubmission,
    buildInputsAndMetaForAppSubmission,
    buildOutputConfigForAppSubmission,
    getAllCompatiblePlaygroundDataForAppInput,
} from './AddAppModal.utils';
import AddAppModalConfigureOutputs from './AddAppModalConfigureOutputs';
import AddAppModalConfigureSettings from './AddAppModalConfigureSettings';
import AddAppModalSelectInputs from './AddAppModalSelectInputs';
import { IPlaygroundData } from '../hooks/useGetPlaygroundData';

function getNextTID(tasks: ITask[]) {
    let nextTID = 0;
    tasks.forEach((task, index) => {
        const taskTID = task?.config?._tid || index;
        if (taskTID >= nextTID) nextTID = taskTID + 1;
    });
    return nextTID;
}

function AddAppModalConfigure({
    onBack,
    selectedApp,
    onClose,
    onNext,
    currentStep,
}: {
    onBack: () => void;
    selectedApp: IApp;
    onClose: () => void;
    onNext: () => void;
    currentStep: TAppWizardStep;
}) {
    const focusNode = useFocusNode();
    const { projectId } = useParams<{ projectId: string }>();
    const addOrUpdateStoreTask = useAddOrUpdateStoreTask();
    const createGraphFromState = useCreateGraphFromState();
    const { enqueueSnackbar } = useSnackbar();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const isInitialized = useRef(false);
    const instanceTasks = useGetInstanceTasksObj(); // as this is in the playground, we only expect to use the first one
    const processName = instanceTasks?.instance.name || instanceTasks?.instance.desc || 'Process';
    const processId = instanceTasks?.instance._id;
    const [initialInputsConfig, setInitialInputsConfig] = useState<IAddAppModalConfigureInput[]>([]);
    const [initialAppConfig, setInitialAppConfig] = useState<IConfigureAppConfig[]>([]);
    const [initialOutputsConfig] = useState<IAddAppModalConfigureOutput>({
        notes: '',
        archive: false,
        archiveDesc: processName,
        annotations: [],
    });
    const { mutate, isPending } = useCreateTask();
    const { data: playgroundData, isLoading: isLoadingPlaygroundData } = useGetPlaygroundData(processId);

    useEffect(() => {
        if (isLoadingPlaygroundData || !playgroundData || !instanceTasks?.tasks || !selectedApp) return;

        // we only want this to run once at the beginning
        if (isInitialized.current) return;
        isInitialized.current = true;

        const allSelectedPlaygroundData: IPlaygroundData[] = [];
        const initialInputsConfig: IAddAppModalConfigureInput[] = selectedApp.inputs.map((input) => {
            const selectedPlaygroundData: IPlaygroundData[] = [];
            const compatiblePlaygroundData: IPlaygroundData[] = getAllCompatiblePlaygroundDataForAppInput(
                input,
                playgroundData
            );

            // Autoselect the compatible playground data
            // For multi, dont select anything by default
            if (!input.multi && compatiblePlaygroundData.length === 1) {
                selectedPlaygroundData.push(compatiblePlaygroundData[0]);
                allSelectedPlaygroundData.push(compatiblePlaygroundData[0]);
            }

            return {
                input,
                selectedPlaygroundData,
            };
        });
        setInitialInputsConfig(initialInputsConfig);

        const configsList = appConfigsAsList(selectedApp);
        setInitialAppConfig(configsList);
    }, [instanceTasks?.tasks, isLoadingPlaygroundData, playgroundData, selectedApp]);

    const handleSubmit = ({
        inputsConfig,
        appConfig,
        outputsConfig,
    }: {
        inputsConfig: IAddAppModalConfigureInput[];
        appConfig: IConfigureAppConfig[];
        outputsConfig: IAddAppModalConfigureOutput;
    }) => {
        if (!project || !projectId || !instanceTasks) return;

        const { taskConfig, depsConfig } = buildConfigAndDepsConfigForAppSubmission(
            inputsConfig,
            appConfig,
            instanceTasks
        );

        const { meta, _inputs } = buildInputsAndMetaForAppSubmission(inputsConfig, appConfig, instanceTasks);

        const _outputs = buildOutputConfigForAppSubmission(
            inputsConfig,
            outputsConfig,
            meta,
            selectedApp,
            projectId,
            instanceTasks
        );

        const task: ITask = {
            config: {
                ...taskConfig,
                _inputs: _inputs,
                _outputs: _outputs,
                _app: selectedApp._id,
                _tid: getNextTID(instanceTasks?.tasks || []),
            },
            instance_id: instanceTasks?.instance._id,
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

        mutate(task, {
            onSuccess: (res) => {
                enqueueSnackbar({
                    message: `Adding ${selectedApp.name} to the playground`,
                    variant: 'success',
                });
                addOrUpdateStoreTask(res.task);
                createGraphFromState(new URLSearchParams());
                if (res.task?._id) {
                    focusNode(res.task?._id);
                }
                onClose();
            },
            onError: () => {
                enqueueSnackbar({
                    message: 'There was an error adding the app to the playground',
                    variant: 'error',
                });
            },
        });
    };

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
        } = {};

        if (currentStep === TAppWizardStep.CONFIGURE_SETTINGS) {
            errors.appConfig = appConfig.map(({ config, value }) => {
                if (config.optional) {
                    return undefined;
                } else {
                    const hasNoValue = value === undefined || value === null || value === '';

                    if (
                        (config.type === 'boolean' ||
                            config.type === 'number' ||
                            config.type === 'string' ||
                            config.type === 'enum') &&
                        hasNoValue
                    ) {
                        return 'This is required';
                    } else {
                        return undefined;
                    }
                }
            });
            if (errors.appConfig.every((x) => x === undefined)) delete errors.appConfig;
        } else if (currentStep === TAppWizardStep.SELECT_INPUTS) {
            errors.inputsConfig = inputsConfig.map(({ input, selectedPlaygroundData: selectedDatasetIds }) => {
                if (!input.optional && selectedDatasetIds.length === 0) {
                    return 'This is required';
                } else {
                    return undefined;
                }
            });
            if (errors.inputsConfig.every((x) => x === undefined)) delete errors.inputsConfig;
        }
        return errors;
    };

    return (
        <Formik
            initialValues={{
                appConfig: initialAppConfig,
                inputsConfig: initialInputsConfig, // app inputs along with their corresponding candidate data
                outputsConfig: initialOutputsConfig,
            }}
            enableReinitialize
            validateOnMount
            validate={validationFunction}
            onSubmit={handleSubmit}
        >
            {(props) => (
                <>
                    <DialogContent
                        sx={{
                            padding: '0 4rem',
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                        }}
                    >
                        <Box sx={{ overflow: 'auto', px: 2, mt: 2, mb: 4 }}>
                            <Box sx={{ my: 2 }}>
                                <DisplayAppSummary app={selectedApp} />
                            </Box>
                            {currentStep === TAppWizardStep.CONFIGURE_SETTINGS ? (
                                <AddAppModalConfigureSettings {...props} selectedApp={selectedApp} />
                            ) : currentStep === TAppWizardStep.SELECT_INPUTS ? (
                                <AddAppModalSelectInputs {...props} />
                            ) : currentStep === TAppWizardStep.CONFIGURE_OUTPUTS ? (
                                <AddAppModalConfigureOutputs {...props} selectedApp={selectedApp} />
                            ) : null}
                        </Box>
                    </DialogContent>
                    <DialogActions
                        sx={{
                            padding: '1rem 4rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            borderTop: '1px solid',
                            borderColor: 'divider',
                            backgroundColor: 'background.paper',
                        }}
                    >
                        <Button
                            variant="outlined"
                            color="error"
                            sx={{ width: '250px' }}
                            onClick={() => {
                                if (currentStep === TAppWizardStep.CONFIGURE_OUTPUTS) {
                                    const errors = props.errors;
                                    delete errors.inputsConfig;
                                    props.setErrors(errors);
                                } else if (currentStep === TAppWizardStep.SELECT_INPUTS) {
                                    props.setErrors({});
                                }

                                onBack();
                            }}
                        >
                            {currentStep === TAppWizardStep.CONFIGURE_SETTINGS ? 'Back to Select App' : 'Back'}
                        </Button>
                        <Button
                            variant="contained"
                            disableElevation
                            loading={isPending}
                            color="primary"
                            sx={{ width: '250px' }}
                            onClick={async () => {
                                const isValid = await props.validateForm();
                                if (Object.keys(isValid).length > 0) {
                                    enqueueSnackbar(
                                        'There are some errors in the form. Please check all steps and make sure that everything was inputted correctly',
                                        { variant: 'warning' }
                                    );
                                } else {
                                    if (currentStep === TAppWizardStep.CONFIGURE_OUTPUTS) {
                                        props.handleSubmit();
                                    } else {
                                        onNext();
                                    }
                                }
                            }}
                        >
                            {currentStep === TAppWizardStep.CONFIGURE_OUTPUTS ? 'Add App' : 'Next'}
                        </Button>
                    </DialogActions>
                </>
            )}
        </Formik>
    );
}

export default AddAppModalConfigure;
