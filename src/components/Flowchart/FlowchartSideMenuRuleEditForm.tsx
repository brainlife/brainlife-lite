import {
    IRuleInputControl,
    IRuleOutputControl,
} from '@/features/ProjectWorkflowPipeline/components/AddRuleModal.types';
import { addRuleValidationFunction } from '@/features/ProjectWorkflowPipeline/components/AddRuleModalConfigureRuleForm';
import { IConfigureAppConfig } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.types';
import { appConfigsAsList } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.utils';
import { IApp } from '@/models/App.model';
import { IRule } from '@/models/Pipeline.model';
import { Box, Button } from '@chakra-ui/react';
import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import FlowchartSideMenuRuleEditFormComponents from './FlowchartSideMenuRuleEditFormComponents';

function FlowchartSideMenuRuleEditForm({
    selectedApp,
    rule,
}: {
    selectedApp: IApp;
    rule: (IRule & { appRuleIdentifier: string }) | undefined;
}) {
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
            onSubmit={() => {}}
        >
            {(props) => (
                <FlowchartSideMenuRuleEditFormComponents {...props} selectedApp={selectedApp} isLoading={false} />
            )}
        </Formik>
    );
}

export default FlowchartSideMenuRuleEditForm;
