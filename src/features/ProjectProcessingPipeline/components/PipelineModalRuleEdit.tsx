import type { IConfigureAppConfig } from '@/domains/app/ModalFormControlComponent';
import { appConfigsAsList } from '@/features/ProjectProcessEditor/components/ProcessEditorAddAppModal.utils';
import { buildRule } from '@/features/ProjectProcessingPipeline/ProjectProcessingPipeline.helpers';
import { addRuleValidationFunction } from '@/features/ProjectProcessingPipeline/hooks/useAddRuleForm';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import useUpdateRuleById from '@/domains/rule/useUpdateRuleById';
import { IApp } from '@/domains/app/App.model';
import { ITaskConfig } from '@/domains/instance/Instance.model';
import { IRule } from '@/domains/rule/Pipeline.model';
import { composeOutputTag } from '@/domains/rule/Rule.utils';
import { Box, Button, Stack, Tab, Tabs, TextField } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { Formik } from 'formik';
import { ArrowLeft } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { IRuleInputControl, IRuleModalConfigureState, IRuleOutputControl, TWizardStep } from './AddRuleModal.types';
import AddRuleModalConfigureInputs from './AddRuleModalConfigureInputs';
import AddRuleModalConfigureOutputs from './AddRuleModalConfigureOutputs';
import AddRuleModalConfigureSettings from './AddRuleModalConfigureSettings';

const tabs = [
    { key: TWizardStep.CONFIGURE_SETTINGS, label: 'Settings' },
    { key: TWizardStep.CONFIGURE_INPUTS, label: 'Inputs' },
    { key: TWizardStep.CONFIGURE_OUTPUTS, label: 'Outputs' },
];

function PipelineModalRuleEdit({ rule, app, onBack }: { rule: IRule; app: IApp; onBack: () => void }) {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const queryClient = useQueryClient();
    const { mutate, isPending } = useUpdateRuleById();

    const [currentStep, setCurrentStep] = useState<TWizardStep>(TWizardStep.CONFIGURE_SETTINGS);
    const currentStepIndex = tabs.findIndex((tab) => tab.key === currentStep);
    const [ruleName, setRuleName] = useState(rule.name || '');

    const [appConfigs, setAppConfigs] = useState<IConfigureAppConfig[]>([]);
    const [globalInputSubjectFilter, setGlobalInputSubjectFilter] = useState<string>();
    const [globalInputSessionFilter, setGlobalInputSessionFilter] = useState<string>();
    const [ruleInputSettings, setRuleInputSettings] = useState<
        {
            value: IRuleInputControl;
            input: IApp['inputs'][0];
        }[]
    >([]);
    const [ruleOutputSettings, setRuleOutputSettings] = useState<
        {
            value: IRuleOutputControl;
            output: IApp['outputs'][0];
        }[]
    >([]);

    useEffect(() => {
        if (!rule || !app) return;

        setRuleName(rule.name || '');

        const configsAsList = appConfigsAsList(app);
        setAppConfigs(
            configsAsList.map((config) => ({
                ...config,
                value: rule.config?.[config.configKey] ?? config.value,
            }))
        );

        setGlobalInputSubjectFilter(rule.subject_match);
        setGlobalInputSessionFilter(rule.session_match);

        setRuleInputSettings(
            app.inputs.map((input) => {
                const inputId = input.id as string;
                return {
                    input: { ...input },
                    value: {
                        id: inputId,
                        filterByExtraDatatypeTags: rule.extra_datatype_tags?.[inputId] || [],
                        includeInput: rule.input_selection?.[inputId] !== 'ignore',
                        inputMultiCount: rule.input_multicount?.[inputId] ?? undefined,
                        inputProjectOverride: rule.input_project_override?.[inputId],
                        inputSubject: rule.input_subject?.[inputId] ?? undefined,
                        inputSession: rule.input_session?.[inputId] ?? undefined,
                        filterByTags: rule.input_tags?.[inputId] || [],
                    },
                };
            })
        );

        setRuleOutputSettings(
            app.outputs.map((output) => {
                const outputId = output.id as string;
                return {
                    output: { ...output },
                    value: {
                        outputTagsToAdd: rule.output_tags?.[outputId] || [composeOutputTag('')],
                        description: rule.archive?.[outputId]?.desc || '',
                        includeOutput: rule.archive?.[outputId]?.do ?? !!output.archive,
                    },
                };
            })
        );
    }, [app, rule]);

    const handleTabChange = useCallback((_event: React.SyntheticEvent, newValue: number) => {
        setCurrentStep(tabs[newValue].key);
    }, []);

    const handleSubmit = ({
        appConfigs: nextAppConfigs,
        ruleInputSettings: nextInputSettings,
        globalInputSubjectFilter: nextSubjectFilter,
        globalInputSessionFilter: nextSessionFilter,
        ruleOutputSettings: nextOutputSettings,
    }: IRuleModalConfigureState) => {
        if (!projectId || !rule._id) throw new Error('no project id or rule id!');

        const taskConfig: ITaskConfig = {};
        nextAppConfigs.forEach(({ configKey, value }) => {
            taskConfig[configKey] = value;
        });

        const updatedRule: IRule = buildRule(
            ruleName.trim() || rule.name || '',
            projectId,
            app,
            taskConfig,
            nextInputSettings.map(({ input, value }) => ({
                id: input.id,
                extra_datatype_tags: value.filterByExtraDatatypeTags,
                input_selection: value.includeInput,
                input_subject: value.inputSubject,
                input_multicount: value.inputMultiCount,
                input_project_override: value.inputProjectOverride,
                input_session: value.inputSession,
                input_tags: value.filterByTags,
            })),
            nextOutputSettings.map(({ output, value }) => ({
                id: output.id,
                output_tags: value.outputTagsToAdd,
                archive: value.includeOutput,
                desc: value.description,
            })),
            nextSubjectFilter,
            nextSessionFilter
        );

        updatedRule._id = rule._id;
        updatedRule.stats = rule.stats;
        updatedRule.active = rule.active;
        updatedRule.create_date = rule.create_date;

        mutate(
            {
                rule: updatedRule,
                projectId,
            },
            {
                onSuccess: (res) => {
                    enqueueSnackbar(`Automation updated successfully!`, {
                        variant: 'success',
                        anchorOrigin: { vertical: 'top', horizontal: 'right' },
                    });

                    const updatedRuleWithApp = {
                        ...res,
                        app,
                    };

                    const cachedRules = queryClient.getQueryData(ruleQueries.projects.id(projectId).queryKey);
                    if (cachedRules) {
                        const updatedRules = cachedRules.map((cachedRule) =>
                            cachedRule._id === updatedRuleWithApp._id ? updatedRuleWithApp : cachedRule
                        );
                        queryClient.setQueryData(ruleQueries.projects.id(projectId).queryKey, updatedRules);
                    }

                    onBack();
                },
                onError: (err) => {
                    console.log({ err });
                    enqueueSnackbar('There was an error updating the automation', {
                        variant: 'error',
                        anchorOrigin: { vertical: 'top', horizontal: 'right' },
                    });
                },
            }
        );
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, mx: 0 }}>
            <Stack direction="row" alignItems="center" gap={8} sx={{ mb: 0.5 }}>
                <Button size="small" startIcon={<ArrowLeft size={16} />} onClick={onBack} sx={{ flexShrink: 0 }}>
                    Back
                </Button>
                <TextField
                    size="small"
                    fullWidth
                    label="Automation name"
                    value={ruleName}
                    placeholder="Untitled automation"
                    onChange={(event) => setRuleName(event.target.value)}
                />
                {/* for spacing alignment */}
                <Box sx={{ width: '66px' }}></Box>
            </Stack>

            <Tabs
                value={currentStepIndex}
                onChange={handleTabChange}
                variant="fullWidth"
                sx={{ mt: 1, px: 1, borderBottom: 1, borderColor: 'divider' }}
            >
                {tabs.map((tab) => (
                    <Tab key={tab.key} label={tab.label} sx={{ textTransform: 'none', minHeight: 44 }} />
                ))}
            </Tabs>

            <Formik
                initialValues={{
                    appConfigs,
                    ruleInputSettings,
                    globalInputSubjectFilter,
                    globalInputSessionFilter,
                    ruleOutputSettings,
                }}
                enableReinitialize
                validateOnMount
                validate={addRuleValidationFunction}
                onSubmit={handleSubmit}
            >
                {(formikProps) => (
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            minHeight: 0,
                            flex: 1,
                            bgcolor: 'surfaceMuted',
                        }}
                    >
                        <Box sx={{ overflow: 'auto', px: 2, py: 4, maxHeight: '55vh' }}>
                            {currentStep === TWizardStep.CONFIGURE_SETTINGS ? (
                                <AddRuleModalConfigureSettings {...formikProps} selectedApp={app} />
                            ) : currentStep === TWizardStep.CONFIGURE_INPUTS ? (
                                <AddRuleModalConfigureInputs {...formikProps} />
                            ) : currentStep === TWizardStep.CONFIGURE_OUTPUTS ? (
                                <AddRuleModalConfigureOutputs {...formikProps} />
                            ) : null}
                        </Box>

                        <Stack
                            direction="row"
                            justifyContent="space-between"
                            gap={1}
                            sx={{
                                pt: 1.5,
                                px: 1,
                                borderTop: 1,
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                            }}
                        >
                            <Button variant="outlined" color="error" onClick={onBack} sx={{ flex: 1 }}>
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                loading={isPending}
                                color="primary"
                                sx={{ flex: 1 }}
                                onClick={() => {
                                    if (!formikProps.isValid) {
                                        enqueueSnackbar(
                                            'There are some errors in the form. Please check all steps and make sure that everything was inputted correctly',
                                            { variant: 'warning' }
                                        );
                                        return;
                                    }
                                    formikProps.handleSubmit();
                                }}
                            >
                                Save Automation
                            </Button>
                        </Stack>
                    </Box>
                )}
            </Formik>
        </Box>
    );
}

export default PipelineModalRuleEdit;
