import DisplayAppSummary from '@/components/DisplayAppSummary';
import { useCreateGraphFromState, useFocusNode } from '@/components/Flowchart/store/Flowchart.store.actions';
import { useAddOrUpdateStoreRule } from '@/components/Flowchart/store/Flowchart.store.setters';
import { IConfigureAppConfig } from '@/features/ProjectPlayground/components/AddAppModal.types';
import { appConfigsAsList } from '@/features/ProjectPlayground/components/AddAppModal.utils';
import { buildRule } from '@/features/ProjectPlayground/components/ExportToPipelineModal.helpers';
import { ruleQueries } from '@/hooks/ruleQueries';
import useCreatePipelineRule from '@/hooks/useCreatePipelineRule';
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
import { IRuleInputControl, IRuleModalConfigureState, IRuleOutputControl } from './AddRuleModal.types';
import AddRuleModalConfigureInputs from './AddRuleModalConfigureInputs';
import AddRuleModalConfigureOutputs from './AddRuleModalConfigureOutputs';
import AddRuleModalConfigureSettings from './AddRuleModalConfigureSettings';

export const addRuleValidationFunction = ({ appConfigs }: IRuleModalConfigureState) => {
    const errors: {
        appConfigs?: (string | undefined)[];
    } = {
        appConfigs: [],
    };
    errors.appConfigs = appConfigs.map(({ config, value }) => {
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
    if (errors.appConfigs.every((x) => x === undefined)) delete errors.appConfigs;
    return errors;
};

enum TWizardStep {
    SELECT_APP = 'SELECT_APP',
    CONFIGURE_SETTINGS = 'CONFIGURE_SETTINGS',
    CONFIGURE_INPUTS = 'CONFIGURE_INPUTS',
    CONFIGURE_OUTPUTS = 'CONFIGURE_OUTPUTS',
}

function AddRuleModalConfigure({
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
    currentStep: TWizardStep;
}) {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const queryClient = useQueryClient();
    const [appConfigs, setAppConfigs] = useState<IConfigureAppConfig[]>([]);
    const [globalInputSubjectFilter, setGlobalInputSubjectFilter] = useState<string>();
    const [globalInputSessionFilter, setGlobalInputSessionFilter] = useState<string>();
    const [ruleInputSettings, setRuleInputSettingse] = useState<
        {
            value: IRuleInputControl;
            input: IApp['inputs'][0];
        }[]
    >([]);
    const [ruleOutputSettings, setRuleOutputSettings] = useState<
        {
            output: IApp['outputs'][0];
            value: IRuleOutputControl;
        }[]
    >([]);

    const { mutate, isPending } = useCreatePipelineRule();
    const addOrUpdateStoreRule = useAddOrUpdateStoreRule();
    const createGraphFromState = useCreateGraphFromState();
    const focusNode = useFocusNode();

    // initialize app settings, input and outputs
    useEffect(() => {
        const configsAsList = appConfigsAsList(selectedApp);
        setAppConfigs(configsAsList);

        const inputs: { value: IRuleInputControl; input: IApp['inputs'][0] }[] = selectedApp.inputs.map((input) => ({
            input: { ...input },
            value: {
                id: input.id as string,
                filterByExtraDatatypeTags: [],
                includeInput: !input.optional,
                inputMultiCount: input.multi ? 1 : undefined,
                inputProjectOverride: undefined,
                inputSubject: undefined,
                inputSession: undefined,
                filterByTags: [],
            },
        }));
        setRuleInputSettingse(inputs);

        const outputs: { output: IApp['outputs'][0]; value: IRuleOutputControl }[] = selectedApp.outputs.map(
            (output) => ({
                output: { ...output },
                value: {
                    outputTagsToAdd: [composeOutputTag('')],
                    description: '',
                    includeOutput: !!output.archive,
                },
            })
        );
        setRuleOutputSettings(outputs);
    }, []);

    const handleSubmit = ({
        appConfigs,
        ruleInputSettings,
        globalInputSubjectFilter,
        globalInputSessionFilter,
        ruleOutputSettings,
    }: IRuleModalConfigureState) => {
        if (!projectId) throw new Error('no project id!');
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
                        app: selectedApp, // we need the nested app object, but res.data.app gives us the appId so we replace it with the selected app which should be the same
                    };

                    addOrUpdateStoreRule(updatedRule);
                    const cachedRules = queryClient.getQueryData(ruleQueries.projects.id(projectId).queryKey);
                    if (cachedRules) {
                        queryClient.setQueryData(ruleQueries.projects.id(projectId).queryKey, [
                            ...cachedRules,
                            updatedRule,
                        ]);
                    }
                    // no need to select anything
                    createGraphFromState(new URLSearchParams());
                    focusNode(res?._id as string);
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
    };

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
                        <Box>
                            <DisplayAppSummary app={selectedApp} />
                        </Box>
                        <Box sx={{ overflow: 'auto', px: 2, mt: 2 }}>
                            {currentStep === TWizardStep.CONFIGURE_SETTINGS ? (
                                <AddRuleModalConfigureSettings {...props} selectedApp={selectedApp} />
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
                        <Button variant="outlined" color="error" sx={{ width: '250px' }} onClick={onBack}>
                            {currentStep === TWizardStep.CONFIGURE_SETTINGS ? 'Back to Select App' : 'Back'}
                        </Button>
                        <Button
                            variant="contained"
                            disableElevation
                            disabled={!props.isValid}
                            loading={isPending}
                            color="primary"
                            sx={{ width: '250px' }}
                            onClick={() => {
                                if (!props.isValid) {
                                    enqueueSnackbar(
                                        'There are some errors in the form. Please check all steps and make sure that everything was inputted correctly',
                                        { variant: 'warning' }
                                    );
                                } else {
                                    if (currentStep === TWizardStep.CONFIGURE_OUTPUTS) {
                                        props.handleSubmit();
                                    } else {
                                        onNext();
                                    }
                                }
                            }}
                        >
                            {currentStep === TWizardStep.CONFIGURE_OUTPUTS ? 'Add Automation' : 'Next'}
                        </Button>
                    </DialogActions>
                </>
            )}
        </Formik>
    );
}

export default AddRuleModalConfigure;
