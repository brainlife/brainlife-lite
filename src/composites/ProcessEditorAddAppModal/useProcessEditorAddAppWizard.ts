import { appConfigsAsList } from '@/domains/app/App.helpers';
import { IApp } from '@/domains/app/App.model';
import { IInstance, ITask } from '@/domains/instance/Instance.model';
import type { ProcessGraphDataNode } from '@/domains/instance/ProcessGraph.model';
import { getAppNodeId } from '@/domains/instance/useProcessEditorGraph.defs';
import { projectQueries } from '@/domains/project/projectQueries';
import useCreateTask from '@/domains/task/useCreateTask';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { buildCreateAppTask } from './ProcessEditorAddAppModal.helpers.build';
import { getApiErrorMessage } from './ProcessEditorAddAppModal.helpers.error';
import { validateConfigureSettings, validateSelectInputs } from './ProcessEditorAddAppModal.helpers.validate';
import {
    ProcessEditorAddAppFieldErrors,
    ProcessEditorAddAppInputConfig,
    ProcessEditorAddAppOutputConfig,
    ProcessEditorAddAppStep,
    processEditorAddAppSteps,
} from './ProcessEditorAddAppModal.types';
import { getCompatibleDataNodesForAppInput } from './ProcessEditorAddAppModal.utils';

type UseProcessEditorAddAppWizardOptions = {
    onClose: () => void;
    instance: IInstance;
    dataNodes: ProcessGraphDataNode[];
    tasksById: Map<string, ITask>;
    onAdded: (instanceId: string, node: { id: string }) => void;
};

function buildInitialOutputsConfig(instance: Pick<IInstance, 'desc' | 'name'>): ProcessEditorAddAppOutputConfig {
    return {
        archive: false,
        archiveDesc: instance.desc || instance.name || 'Process',
        annotations: [],
    };
}

function useProcessEditorAddAppWizard({
    onClose,
    instance,
    dataNodes,
    tasksById,
    onAdded,
}: UseProcessEditorAddAppWizardOptions) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { enqueueSnackbar } = useSnackbar();
    const { mutate, isPending } = useCreateTask();

    const [currentStep, setCurrentStep] = useState(ProcessEditorAddAppStep.SELECT_APP);
    const [selectedApp, setSelectedApp] = useState<IApp>();
    const [appConfig, setAppConfig] = useState<ReturnType<typeof appConfigsAsList>>([]);
    const [inputsConfig, setInputsConfig] = useState<ProcessEditorAddAppInputConfig[]>([]);
    const [outputsConfig, setOutputsConfig] = useState(() => buildInitialOutputsConfig(instance));
    const [errors, setErrors] = useState<ProcessEditorAddAppFieldErrors>({});

    const currentStepIndex = processEditorAddAppSteps.findIndex((step) => step.key === currentStep);

    const resetWizard = useCallback(() => {
        setCurrentStep(ProcessEditorAddAppStep.SELECT_APP);
        setSelectedApp(undefined);
        setAppConfig([]);
        setInputsConfig([]);
        setOutputsConfig(buildInitialOutputsConfig({ desc: instance.desc, name: instance.name }));
        setErrors({});
    }, [instance.desc, instance.name]);

    const handleClose = useCallback(() => {
        resetWizard();
        onClose();
    }, [onClose, resetWizard]);

    const handleAppSelected = useCallback(
        (app: IApp) => {
            setSelectedApp(app);
            setAppConfig(appConfigsAsList(app));
            setInputsConfig(
                app.inputs.map((input) => {
                    const compatible = getCompatibleDataNodesForAppInput(input, dataNodes);
                    return {
                        input,
                        selectedData: !input.multi && compatible.length === 1 ? compatible : [],
                    };
                })
            );
            setErrors({});
            setCurrentStep(ProcessEditorAddAppStep.CONFIGURE_SETTINGS);
        },
        [dataNodes]
    );

    const handleAppConfigChange = (nextAppConfig: typeof appConfig) => {
        setAppConfig(nextAppConfig);
        setErrors(validateConfigureSettings(nextAppConfig));
    };

    const handleInputsConfigChange = (nextInputsConfig: ProcessEditorAddAppInputConfig[]) => {
        setInputsConfig(nextInputsConfig);
        setErrors(validateSelectInputs(nextInputsConfig));
    };

    const handleBack = () => {
        setErrors({});
        const prevIndex = currentStepIndex - 1;
        if (prevIndex >= 0) {
            setCurrentStep(processEditorAddAppSteps[prevIndex].key);
        }
    };

    const handleSubmit = () => {
        if (!project || !projectId || !selectedApp || !instance._id) return;

        try {
            const task = buildCreateAppTask({
                selectedApp,
                inputsConfig,
                appConfig,
                outputsConfig,
                project,
                instance,
                tasksById,
            });

            mutate(task, {
                onSuccess: (res) => {
                    enqueueSnackbar({
                        message: `Adding ${selectedApp.name} to the process`,
                        variant: 'success',
                    });
                    handleClose();
                    if (res.task?._id) {
                        onAdded(instance._id as string, { id: getAppNodeId(res.task._id) });
                    }
                },
                onError: (error) => {
                    enqueueSnackbar({
                        message: getApiErrorMessage(error, 'There was an error adding the app to the process'),
                        variant: 'error',
                    });
                },
            });
        } catch (error) {
            enqueueSnackbar({
                message: error instanceof Error ? error.message : 'There was an error adding the app to the process',
                variant: 'error',
            });
        }
    };

    const handleNext = () => {
        let stepErrors: ProcessEditorAddAppFieldErrors = {};
        if (currentStep === ProcessEditorAddAppStep.CONFIGURE_SETTINGS) {
            stepErrors = validateConfigureSettings(appConfig);
        } else if (currentStep === ProcessEditorAddAppStep.SELECT_INPUTS) {
            stepErrors = validateSelectInputs(inputsConfig);
        }
        if (Object.keys(stepErrors).length > 0) {
            setErrors(stepErrors);
            enqueueSnackbar(
                'There are some errors in the form. Please check all steps and make sure that everything was inputted correctly',
                { variant: 'warning' }
            );
            return;
        }

        setErrors({});
        if (currentStep === ProcessEditorAddAppStep.CONFIGURE_OUTPUTS) {
            handleSubmit();
            return;
        }

        const nextIndex = currentStepIndex + 1;
        if (nextIndex < processEditorAddAppSteps.length) {
            setCurrentStep(processEditorAddAppSteps[nextIndex].key);
        }
    };

    return {
        currentStep,
        currentStepIndex,
        selectedApp,
        appConfig,
        inputsConfig,
        outputsConfig,
        errors,
        isPending,
        handleClose,
        handleAppSelected,
        handleAppConfigChange,
        handleInputsConfigChange,
        handleOutputsConfigChange: setOutputsConfig,
        handleBack,
        handleNext,
    };
}

export default useProcessEditorAddAppWizard;
