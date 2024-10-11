import { IConfigureAppConfig } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.types';
import { appConfigsAsList } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.utils';
import { IApp } from '@/models/App.model';
import { composeOutputTag } from '@/utils/Rule.utils';
import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import { IRuleInputControl, IRuleModalConfigureState, IRuleOutputControl } from './AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponents from './AddRuleModalConfigureRuleFormComponents';

function AddRuleModalConfigureRuleForm({
    selectedApp,
    onBack,
}: {
    selectedApp: IApp;
    onBack: () => void;
    onClose: () => void;
}) {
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

    const handleSubmit = (values: IRuleModalConfigureState) => {
        console.log({ values });
    };

    return (
        <Formik
            initialValues={{
                appConfigs,
                ruleInputSettings,
                ruleOutputSettings,
                globalInputSubjectFilter,
                globalInputSessionFilter,
            }}
            enableReinitialize
            validateOnMount
            onSubmit={handleSubmit}
        >
            {(props) => (
                <AddRuleModalConfigureRuleFormComponents
                    {...props}
                    selectedApp={selectedApp}
                    onBack={onBack}
                    isLoading={false}
                />
            )}
        </Formik>
    );
}

export default AddRuleModalConfigureRuleForm;
