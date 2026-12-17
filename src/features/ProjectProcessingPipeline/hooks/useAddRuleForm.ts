import { appConfigsAsList } from '@/domains/app/App.helpers';
import { buildRule } from '@/domains/rule/Rule.helpers';
import { projectQueries } from '@/domains/project/projectQueries';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import useCreatePipelineRule from '@/domains/rule/useCreatePipelineRule';
import type { IConfigureAppConfig } from '@/domains/app/App.model';
import { IApp } from '@/domains/app/App.model';
import type { IRuleInputControl } from '@/domains/rule/Rule.model';
import { ITaskConfig } from '@/domains/instance/Instance.model';
import { IRule } from '@/domains/rule/Rule.model';
import { composeOutputTag } from '@/domains/rule/Rule.utils';
import { useQueryClient } from '@tanstack/react-query';
import { FormikErrors, useFormik } from 'formik';
import { useSnackbar } from 'notistack';
import { useCallback, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';

export interface IRuleOutputControl {
    includeOutput: boolean;
    outputTagsToAdd: string[]; // automatically adds these tags to output objects
    description: string;
}

export interface IRuleModalConfigureState {
    appConfigs: IConfigureAppConfig[];
    ruleInputSettings: { value: IRuleInputControl; input: IApp['inputs'][0] }[];
    ruleOutputSettings: { value: IRuleOutputControl; output: IApp['outputs'][0] }[];
    globalInputSubjectFilter: string | undefined;
    globalInputSessionFilter: string | undefined;
}

export enum TWizardStep {
    SELECT_APP = 'SELECT_APP',
    CONFIGURE_SETTINGS = 'CONFIGURE_SETTINGS',
    CONFIGURE_INPUTS = 'CONFIGURE_INPUTS',
    CONFIGURE_OUTPUTS = 'CONFIGURE_OUTPUTS',
}

export const steps = [
    { key: TWizardStep.SELECT_APP, label: 'Select App' },
    { key: TWizardStep.CONFIGURE_SETTINGS, label: 'Configure App Settings' },
    { key: TWizardStep.CONFIGURE_INPUTS, label: 'Configure Inputs' },
    { key: TWizardStep.CONFIGURE_OUTPUTS, label: 'Configure Outputs' },
];

export const emptyRuleFormValues: IRuleModalConfigureState = {
    appConfigs: [],
    ruleInputSettings: [],
    ruleOutputSettings: [],
    globalInputSubjectFilter: undefined,
    globalInputSessionFilter: undefined,
};

export function buildRuleFormValuesFromApp(app: IApp): IRuleModalConfigureState {
    return {
        appConfigs: appConfigsAsList(app),
        globalInputSubjectFilter: undefined,
        globalInputSessionFilter: undefined,
        ruleInputSettings: app.inputs.map((input) => ({
            input: { ...input },
            value: {
                filterByExtraDatatypeTags: [],
                includeInput: !input.optional,
                inputMultiCount: input.multi ? 1 : undefined,
                inputProjectOverride: undefined,
                inputSubject: undefined,
                inputSession: undefined,
                filterByTags: [],
            },
        })),
        ruleOutputSettings: app.outputs.map((output) => ({
            output: { ...output },
            value: {
                outputTagsToAdd: [composeOutputTag('')],
                description: '',
                includeOutput: !!output.archive,
            },
        })),
    };
}

export const addRuleValidationFunction = ({
    appConfigs,
}: IRuleModalConfigureState): FormikErrors<IRuleModalConfigureState> => {
    const appConfigErrors = appConfigs.map(({ config, value }) => {
        if (config.optional) {
            return undefined;
        }

        if (
            (config.type === 'boolean' ||
                config.type === 'number' ||
                config.type === 'string' ||
                config.type === 'enum') &&
            (value === undefined || value === null || value === '')
        ) {
            return 'This is required';
        }

        return undefined;
    });

    if (appConfigErrors.every((error) => error === undefined)) {
        return {};
    }

    return { appConfigs: appConfigErrors as string[] };
};

function useAddRuleForm({ onClose }: { onClose: () => void }) {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const queryClient = useQueryClient();

    const [currentStep, setCurrentStep] = useState<TWizardStep>(TWizardStep.SELECT_APP);
    const [selectedApp, setSelectedApp] = useState<IApp>();
    const [initialValues, setInitialValues] = useState<IRuleModalConfigureState>(emptyRuleFormValues);

    const { mutate, isPending } = useCreatePipelineRule();
    const { openPipelineModal } = useProjectProcessingNavigation();

    const currentStepIndex = steps.findIndex((step) => step.key === currentStep);

    const resetFormState = useCallback(() => {
        setCurrentStep(TWizardStep.SELECT_APP);
        setSelectedApp(undefined);
        setInitialValues(emptyRuleFormValues);
    }, []);

    const formik = useFormik<IRuleModalConfigureState>({
        initialValues,
        enableReinitialize: true,
        validateOnMount: true,
        validate: addRuleValidationFunction,
        onSubmit: ({
            appConfigs,
            ruleInputSettings,
            globalInputSubjectFilter,
            globalInputSessionFilter,
            ruleOutputSettings,
        }) => {
            if (!projectId) throw new Error('no project id!');
            if (!selectedApp) throw new Error('no app selected!');

            const taskConfig: ITaskConfig = {};
            appConfigs.forEach(({ configKey, value }) => {
                taskConfig[configKey] = value;
            });

            const rule: IRule = buildRule(
                '',
                projectId,
                selectedApp,
                taskConfig,
                ruleInputSettings.map(({ input, value }) => ({
                    id: input.id,
                    extra_datatype_tags: value.filterByExtraDatatypeTags,
                    input_selection: value.includeInput,
                    input_subject: value.inputSubject,
                    input_multicount: value.inputMultiCount,
                    input_project_override: value.inputProjectOverride,
                    input_session: value.inputSession,
                    input_tags: value.filterByTags,
                })),
                ruleOutputSettings.map(({ output, value }) => ({
                    id: output.id,
                    output_tags: value.outputTagsToAdd,
                    archive: value.includeOutput,
                    desc: value.description,
                })),
                globalInputSubjectFilter,
                globalInputSessionFilter
            );

            rule.stats = {};
            rule.active = false;

            mutate(
                {
                    rule,
                    projectId,
                },
                {
                    onSuccess: (res) => {
                        enqueueSnackbar(`New automation created (${selectedApp.name})!`, {
                            variant: 'success',
                            anchorOrigin: { vertical: 'top', horizontal: 'right' },
                        });

                        const updatedRule = {
                            ...res,
                            app: selectedApp,
                        };

                        const cachedRules = queryClient.getQueryData(ruleQueries.projects.id(projectId).queryKey);
                        if (cachedRules) {
                            queryClient.setQueryData(ruleQueries.projects.id(projectId).queryKey, [
                                ...cachedRules,
                                updatedRule,
                            ]);
                        }
                        queryClient.invalidateQueries({ queryKey: projectQueries.detail(projectId).queryKey });
                        if (res?._id) {
                            openPipelineModal(res._id, 'summary');
                        }
                        resetFormState();
                        onClose();
                    },
                    onError: (err) => {
                        console.log({ err });
                        enqueueSnackbar('There was an error', {
                            variant: 'error',
                            anchorOrigin: { vertical: 'top', horizontal: 'right' },
                        });
                    },
                }
            );
        },
    });

    const handleClose = useCallback(() => {
        resetFormState();
        onClose();
    }, [onClose, resetFormState]);

    const handleNext = useCallback(() => {
        const nextIndex = currentStepIndex + 1;
        if (nextIndex < steps.length) {
            setCurrentStep(steps[nextIndex].key);
        }
    }, [currentStepIndex]);

    const handleBack = useCallback(() => {
        const prevIndex = currentStepIndex - 1;
        if (prevIndex >= 0) {
            setCurrentStep(steps[prevIndex].key);
        }
    }, [currentStepIndex]);

    const handleAppSelected = useCallback((app: IApp) => {
        setSelectedApp(app);
        setInitialValues(buildRuleFormValuesFromApp(app));
        setCurrentStep(TWizardStep.CONFIGURE_SETTINGS);
    }, []);

    return {
        currentStep,
        currentStepIndex,
        selectedApp,
        formik,
        isPending,
        handleClose,
        handleNext,
        handleBack,
        handleAppSelected,
    };
}

export default useAddRuleForm;
