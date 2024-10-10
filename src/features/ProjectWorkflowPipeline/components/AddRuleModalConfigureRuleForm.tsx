import { IConfigureAppConfig } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.types';
import { IApp } from '@/models/App.model';
import { Box } from '@chakra-ui/react';
import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import AddRuleModalConfigureRuleFormComponents from './AddRuleModalConfigureRuleFormComponents';
import { appConfigsAsList } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.utils';
import { IRuleInputControl, IRuleOutputControl } from './AddRuleModal.types';
import { composeOutputTag } from '@/utils/Rule.utils';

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
                inputMulticount: input.multi ? 1 : null,
                inputProjectOverride: null,
                inputSubject: null,
                inputSession: null,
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

    return (
        <Box>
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
                onSubmit={() => {}}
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
        </Box>
    );
}

export default AddRuleModalConfigureRuleForm;
