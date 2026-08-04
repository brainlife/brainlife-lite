import { useCreateGraphFromState } from '@/components/Flowchart/store/Flowchart.store.actions';
import { useAddOrUpdateStoreRule } from '@/components/Flowchart/store/Flowchart.store.setters';
import { IConfigureAppConfig } from '@/features/ProjectPlayground/components/AddAppModal.types';
import { appConfigsAsList } from '@/features/ProjectPlayground/components/AddAppModal.utils';
import { buildRule } from '@/features/ProjectPlayground/components/ExportToPipelineModal.helpers';
import { ruleQueries } from '@/hooks/ruleQueries';
import useUpdateRuleById from '@/hooks/useUpdateRuleById';
import { IApp } from '@/models/App.model';
import { ITaskConfig } from '@/models/Instance.model';
import { IRule } from '@/models/Pipeline.model';
import { composeOutputTag } from '@/utils/Rule.utils';
import { Box, Button, DialogActions, DialogContent } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { Formik } from 'formik';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { IRuleInputControl, IRuleModalConfigureState, IRuleOutputControl, TWizardStep } from './AddRuleModal.types';
import { addRuleValidationFunction } from '../hooks/useAddRuleForm';
import AddRuleModalConfigureInputs from './AddRuleModalConfigureInputs';
import AddRuleModalConfigureOutputs from './AddRuleModalConfigureOutputs';
import AddRuleModalConfigureSettings from './AddRuleModalConfigureSettings';

function EditRuleModalConfigure({
    rule,
    app,
    onClose,
    currentStep,
}: {
    rule: IRule;
    app: IApp;
    onClose: () => void;
    currentStep: TWizardStep;
}) {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const queryClient = useQueryClient();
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

    const { mutate, isPending } = useUpdateRuleById();
    const addOrUpdateStoreRule = useAddOrUpdateStoreRule();
    const createGraphFromState = useCreateGraphFromState();

    // Initialize form with existing rule data
    useEffect(() => {
        if (!rule || !app) return;

        // Initialize app configs with existing values
        const configsAsList = appConfigsAsList(app);
        const initializedConfigs = configsAsList.map((config) => ({
            ...config,
            value: rule.config?.[config.configKey] ?? config.value,
        }));
        setAppConfigs(initializedConfigs);

        // Initialize global filters
        setGlobalInputSubjectFilter(rule.subject_match);
        setGlobalInputSessionFilter(rule.session_match);

        // Initialize input settings with existing values
        const inputs: { value: IRuleInputControl; input: IApp['inputs'][0] }[] = app.inputs.map((input) => {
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
        });
        setRuleInputSettings(inputs);

        // Initialize output settings with existing values
        const outputs: { output: IApp['outputs'][0]; value: IRuleOutputControl }[] = app.outputs.map((output) => {
            const outputId = output.id as string;
            return {
                output: { ...output },
                value: {
                    outputTagsToAdd: rule.output_tags?.[outputId] || [composeOutputTag('')],
                    description: rule.archive?.[outputId]?.desc || '',
                    includeOutput: rule.archive?.[outputId]?.do ?? !!output.archive,
                },
            };
        });
        setRuleOutputSettings(outputs);
    }, [app, rule]);

    const handleSubmit = ({
        appConfigs,
        ruleInputSettings,
        globalInputSubjectFilter,
        globalInputSessionFilter,
        ruleOutputSettings,
    }: IRuleModalConfigureState) => {
        if (!projectId || !rule._id) throw new Error('no project id or rule id!');

        const taskConfig: ITaskConfig = {};
        appConfigs.forEach(({ configKey, value }) => {
            taskConfig[configKey] = value;
        });

        const updatedRule: IRule = buildRule(
            rule.name || '',
            projectId,
            app,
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

        // Preserve existing rule properties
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
                        app: app, // Preserve the app object
                    };

                    addOrUpdateStoreRule(updatedRuleWithApp);

                    // Update the cached rules
                    const cachedRules = queryClient.getQueryData(ruleQueries.projects.id(projectId).queryKey);
                    if (cachedRules) {
                        const updatedRules = (cachedRules as IRule[]).map((r) =>
                            r._id === updatedRuleWithApp._id ? updatedRuleWithApp : r
                        );
                        queryClient.setQueryData(ruleQueries.projects.id(projectId).queryKey, updatedRules);
                    }

                    createGraphFromState(new URLSearchParams());
                    onClose();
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

    if (!rule || !app) {
        return null;
    }

    return (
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
                        <Box sx={{ overflow: 'auto', px: 2, mt: 2 }}>
                            {currentStep === TWizardStep.CONFIGURE_SETTINGS ? (
                                <AddRuleModalConfigureSettings {...props} selectedApp={app} />
                            ) : currentStep === TWizardStep.CONFIGURE_INPUTS ? (
                                <AddRuleModalConfigureInputs {...props} />
                            ) : currentStep === TWizardStep.CONFIGURE_OUTPUTS ? (
                                <AddRuleModalConfigureOutputs {...props} />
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
                        <Button variant="outlined" color="error" sx={{ width: '250px' }} onClick={onClose}>
                            Close
                        </Button>
                        <Button
                            variant="contained"
                            disableElevation
                            loading={isPending}
                            color="primary"
                            sx={{ width: '250px' }}
                            onClick={async () => {
                                if (!props.isValid) {
                                    enqueueSnackbar(
                                        'There are some errors in the form. Please check all steps and make sure that everything was inputted correctly',
                                        { variant: 'warning' }
                                    );
                                    return;
                                }
                                props.handleSubmit();
                            }}
                        >
                            Save Automation
                        </Button>
                    </DialogActions>
                </>
            )}
        </Formik>
    );
}

export default EditRuleModalConfigure;
