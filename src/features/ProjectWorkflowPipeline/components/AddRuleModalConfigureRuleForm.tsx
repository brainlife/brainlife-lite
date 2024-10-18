import { useAddOrUpdateStoreRule } from '@/components/Flowchart/store/Flowchart.store.setters';
import { IConfigureAppConfig } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.types';
import { appConfigsAsList } from '@/features/ProjectWorkflowPlayground/components/AddAppModal.utils';
import { buildRule } from '@/features/ProjectWorkflowPlayground/components/ExportToPipelineModal.helpers';
import useCreatePipelineRule from '@/hooks/useCreatePipelineRule';
import { IApp } from '@/models/App.model';
import { ITaskConfig } from '@/models/Instance.model';
import { IRule } from '@/models/Pipeline.model';
import { composeOutputTag } from '@/utils/Rule.utils';
import { useToast } from '@chakra-ui/react';
import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { IRuleInputControl, IRuleModalConfigureState, IRuleOutputControl } from './AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponents from './AddRuleModalConfigureRuleFormComponents';
import { useCreateGraphFromState, useFocusNode } from '@/components/Flowchart/store/Flowchart.store.actions';

function AddRuleModalConfigureRuleForm({
    selectedApp,
    onBack,
    onClose,
}: {
    selectedApp: IApp;
    onBack: () => void;
    onClose: () => void;
}) {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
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

    const { mutate } = useCreatePipelineRule();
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

        taskConfig._inputs = ruleInputSettings.map((input) => ({
            id: input.input.id,
            datatype_tags: [...(input.input.datatype_tags || []), ...(input.value?.filterByExtraDatatypeTags || [])],
        }));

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
                input_multicount: value.inputMultiCount?.toString(),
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

        mutate(rule, {
            onSuccess: (res) => {
                toast({
                    title: `New rule created (${selectedApp.name})!`,
                    status: 'success',
                    isClosable: true,
                    position: 'top-right',
                });
                addOrUpdateStoreRule({
                    ...res.data,
                    app: selectedApp, // we need the nested app object, but res.data.app gives us the appId so we replace it with the selected app which should be the same
                });
                createGraphFromState();
                focusNode(res?.data?._id as string);
                onClose();
            },
            onError: (err) => {
                console.log({ err });
                toast({
                    title: 'There was an error',
                    status: 'error',
                    isClosable: true,
                    position: 'top-right',
                });
            },
        });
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
