import { IRuleModalConfigureState } from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import AddRuleModalConfigureRuleFormComponentsInput from '@/features/ProjectProcessingPipeline/components/AddRuleModalConfigureRuleFormComponentsInput';
import { updateRuleWithInputs } from '@/features/ProjectProcessingPlayground/components/ExportToPipelineModal.helpers';
import { appQueries } from '@/hooks/appQueries';
import useGetRuleLogByRuleId from '@/hooks/useGetRuleLog';
import useUpdateRuleById from '@/hooks/useUpdateRuleById';
import { IRule } from '@/models/Pipeline.model';
import { Box, Button, Heading, Text, useToast } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { Formik } from 'formik';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { RuleDisplayView } from './FlowchartSideMenuRuleDisplay';
import { useGetRuleByRuleId } from './store/Flowchart.store.getters';
import { useAddOrUpdateStoreRule } from './store/Flowchart.store.setters';

function FlowchartSideMenuRuleResolveAmbiguousCases({
    ruleId,
    appId,
    groupId,
    onChangeView,
}: {
    ruleId: string | undefined;
    appId: string | undefined;
    groupId: string | undefined | null;
    onChangeView: Dispatch<SetStateAction<RuleDisplayView>>;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const rule = useGetRuleByRuleId(ruleId);
    const { data: app, isLoading } = useQuery(appQueries.detail(appId));
    const { data: ruleLog, isLoading: ruleLogIsLoading } = useGetRuleLogByRuleId(ruleId);
    const [ruleInputSettings, setRuleInputSettings] = useState<IRuleModalConfigureState['ruleInputSettings']>([]);
    const { mutate, isPending } = useUpdateRuleById();
    const updateStoreRule = useAddOrUpdateStoreRule();
    const toast = useToast();

    useEffect(() => {
        if (!app || !groupId || !ruleLog?.groups[groupId]?.ambiguousCases) return;
        const ambigousInputIds = new Set(ruleLog.groups[groupId].ambiguousCases.map((x) => x.inputId));
        const inputs: IRuleModalConfigureState['ruleInputSettings'] = app.inputs
            .filter((input) => input.id && ambigousInputIds.has(input.id))
            .map((input) => {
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
    }, [app, groupId, rule, ruleLog]);

    const handleSave = ({
        ruleInputSettings,
    }: {
        ruleInputSettings: IRuleModalConfigureState['ruleInputSettings'];
    }) => {
        if (!projectId) throw new Error('no project id!');
        if (!app) throw new Error('no app!');

        const updatedRule: IRule = { ...rule };
        updateRuleWithInputs(
            updatedRule,
            app,
            ruleInputSettings.map(({ input, value }) => ({
                id: input.id,
                extra_datatype_tags: value.filterByExtraDatatypeTags,
                input_selection: value.includeInput,
                input_subject: value.inputSubject,
                input_multicount: value.inputMultiCount,
                input_project_override: value.inputProjectOverride,
                input_session: value.inputSession,
                input_tags: value.filterByTags,
            }))
        );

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
                    onChangeView(RuleDisplayView.ruleSummaryView);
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

    // we should not be able to reach an ambiguous case if there are no inputs so this should be safe
    if (isLoading || ruleLogIsLoading || ruleInputSettings.length === 0) return <></>;

    return (
        <Box>
            <Heading size="sm" color="primary">
                Resolve Ambiguous {ruleInputSettings.length > 1 ? 'Cases' : 'Case'}
            </Heading>
            <Text fontSize="sm" color="muted">
                Brainlife is trying to run the app on {groupId}, but found multiple valid inputs. To fix this issue, you
                can use the filters below to select the desired dataset.
            </Text>
            {(app?.inputs || []).length === 0 && <Text color="warning">This app has no inputs</Text>}
            <Formik
                initialValues={{
                    ruleInputSettings,
                }}
                enableReinitialize
                validateOnMount
                onSubmit={handleSave}
            >
                {(props) => (
                    <Box>
                        {props.values.ruleInputSettings.map(({ input, value }, index) => (
                            <AddRuleModalConfigureRuleFormComponentsInput
                                key={input.id}
                                input={input}
                                index={index}
                                value={value}
                                globalSessionFilter={rule?.session_match}
                                globalSubjectFilter={rule?.subject_match}
                                setFieldValue={props.setFieldValue}
                            />
                        ))}
                        <Box display="flex" mt="3" flexDirection="column" justifyContent="flex-end">
                            <Box display="flex" justifyContent="space-between">
                                <Button
                                    onClick={() => onChangeView(RuleDisplayView.ruleSummaryView)}
                                    w="49%"
                                    colorScheme="red"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    w="49%"
                                    colorScheme="primary"
                                    type="submit"
                                    isLoading={isPending}
                                    onClick={() => props.handleSubmit()}
                                >
                                    Save
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                )}
            </Formik>
        </Box>
    );
}

export default FlowchartSideMenuRuleResolveAmbiguousCases;
