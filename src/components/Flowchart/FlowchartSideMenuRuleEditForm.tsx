import {
    IRuleInputControl,
    IRuleModalConfigureState,
    IRuleOutputControl,
} from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import { addRuleValidationFunction } from '@/features/ProjectProcessingPipeline/components/AddRuleModalConfigureRuleForm';
import { IConfigureAppConfig } from '@/features/ProjectProcessingPlayground/components/AddAppModal.types';
import { appConfigsAsList } from '@/features/ProjectProcessingPlayground/components/AddAppModal.utils';
import { IApp } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import FlowchartSideMenuRuleEditFormComponents from './FlowchartSideMenuRuleEditFormComponents';
import { useParams } from 'react-router-dom';
import { ITaskConfig } from '@/models/Instance.model';
import { buildRule } from '@/features/ProjectProcessingPlayground/components/ExportToPipelineModal.helpers';
import useUpdateRuleById from '@/hooks/useUpdateRuleById';
import { useToast } from '@chakra-ui/react';
import { useAddOrUpdateStoreRule } from './store/Flowchart.store.setters';

function FlowchartSideMenuRuleEditForm({
    selectedApp,
    rule,
    onCancelEdit,
}: {
    selectedApp: IApp;
    onCancelEdit: () => void;
    rule: (IRule & { appRuleIdentifier?: string }) | undefined;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const updateStoreRule = useAddOrUpdateStoreRule();
    const toast = useToast();
    const [appConfigs, setAppConfigs] = useState<IConfigureAppConfig[]>([]);
    const [globalInputSubjectFilter, setGlobalInputSubjectFilter] = useState<string>();
    const [globalInputSessionFilter, setGlobalInputSessionFilter] = useState<string>();
    const { mutate, isPending } = useUpdateRuleById();
    const [ruleInputSettings, setRuleInputSettings] = useState<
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

    useEffect(() => {
        if (!selectedApp || !rule) return;
        const configsAsList = appConfigsAsList(selectedApp);
        configsAsList.forEach((config) => {
            if (!rule.config) return;
            if (rule.config[config.configKey] !== null || rule.config[config.configKey] !== undefined) {
                config.value = rule.config[config.configKey];
            }
        });
        setAppConfigs(configsAsList);

        setGlobalInputSessionFilter(rule.session_match);
        setGlobalInputSubjectFilter(rule.subject_match);

        const inputs: { value: IRuleInputControl; input: IApp['inputs'][0] }[] = selectedApp.inputs.map((input) => {
            const inputId = input.id;
            if (!inputId) throw new Error('no input id!');
            return {
                input: { ...input },
                value: {
                    id: input.id as string,
                    filterByExtraDatatypeTags: rule?.extra_datatype_tags?.[inputId] || [],
                    includeInput: rule?.input_selection?.[inputId] === 'ignore' ? false : true,
                    inputMultiCount: rule?.input_multicount?.[inputId] ?? undefined,
                    inputProjectOverride: undefined,
                    inputSubject: rule?.input_subject?.[inputId] ?? undefined,
                    inputSession: rule?.input_session?.[inputId] ?? undefined,
                    filterByTags: rule?.input_tags?.[inputId] || [],
                },
            };
        });
        setRuleInputSettings(inputs);

        const outputs: { value: IRuleOutputControl; output: IApp['outputs'][0] }[] = selectedApp.outputs.map(
            (output) => {
                const outputId = output.id;
                if (!outputId) throw new Error('no output id!');
                return {
                    output: { ...output },
                    value: {
                        outputTagsToAdd: rule?.output_tags?.[outputId] || [],
                        includeOutput: rule?.archive?.[outputId]?.do ?? false,
                        description: rule?.archive?.[outputId]?.desc ?? '',
                    },
                };
            }
        );
        setRuleOutputSettings(outputs);
    }, []);

    const handleSave = ({
        appConfigs,
        globalInputSessionFilter,
        globalInputSubjectFilter,
        ruleInputSettings,
        ruleOutputSettings,
    }: IRuleModalConfigureState) => {
        if (!projectId) throw new Error('no project id!');
        const taskConfig: ITaskConfig = {};
        appConfigs.forEach(({ configKey, value }) => {
            taskConfig[configKey] = value;
        });

        const currentRule = rule;
        delete currentRule?.appRuleIdentifier;

        const updatedRule: IRule = {
            ...currentRule,
            ...buildRule(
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
            ),
        };

        mutate(
            { rule: updatedRule, projectId },
            {
                onSuccess: () => {
                    toast({
                        title: 'Rule updated',
                        status: 'success',
                        isClosable: true,
                        position: 'top-right',
                    });
                    updateStoreRule(updatedRule);
                    onCancelEdit();
                },
                onError: () => {
                    toast({
                        title: 'There was an error',
                        status: 'error',
                        isClosable: true,
                        position: 'top-right',
                    });
                },
            }
        );
    };

    return (
        <Formik
            initialValues={{
                appConfigs,
                globalInputSessionFilter,
                globalInputSubjectFilter,
                ruleInputSettings,
                ruleOutputSettings,
            }}
            enableReinitialize
            validateOnMount
            validate={addRuleValidationFunction}
            onSubmit={handleSave}
        >
            {(props) => (
                <FlowchartSideMenuRuleEditFormComponents
                    {...props}
                    selectedApp={selectedApp}
                    onCancelEdit={onCancelEdit}
                    isLoading={isPending}
                />
            )}
        </Formik>
    );
}

export default FlowchartSideMenuRuleEditForm;
