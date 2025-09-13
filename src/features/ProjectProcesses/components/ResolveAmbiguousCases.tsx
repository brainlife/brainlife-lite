import LoadingButton from '@/components/LoadingButton';
import { IRuleInputControl } from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import { updateRuleWithInputs } from '@/features/ProjectProcessingPlayground/components/ExportToPipelineModal.helpers';
import { appQueries } from '@/hooks/appQueries';
import { ruleQueries } from '@/hooks/ruleQueries';
import useGetRuleLogByRuleId from '@/hooks/useGetRuleLog';
import useUpdateRuleById from '@/hooks/useUpdateRuleById';
import { IApp } from '@/models/App.model';
import { ITask } from '@/models/Instance.model';
import { IRule } from '@/models/Pipeline.model';
import { getId } from '@/utils/common';
import { Box, Button, Card, CardContent, CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import ResolveAmbiguousCasesInput from './ResolveAmbiguousCasesInput';
import ResolveAmbiguousCasesSubjectSessionGlobalFilter from './ResolveAmbiguousCasesSubjectSessionGlobalFilter';
import { getSubjectSessionInclusionStatus } from '@/components/FilteredSubjectSessionByInputDisplayTable';
import { datasetQueries } from '@/hooks/datasetQueries';

interface ResolveAmbiguousCasesProps {
    task: ITask;
    onClose: () => void;
}

function ResolveAmbiguousCases({ task, onClose }: ResolveAmbiguousCasesProps) {
    const ruleId = task?.config?._rule?.id;
    const appId = getId(task?.config?._app);
    const subjectId = task?.config?._rule?.subject;
    const sessionId = task?.config?._rule?.session;
    const groupId = `${subjectId}${sessionId ? `/${sessionId}` : ''}`;
    const [hasChanges, setHasChanges] = useState(false);
    const [subjectFilter, setSubjectFilter] = useState('');
    const [sessionFilter, setSessionFilter] = useState('');

    const { data: rule, isLoading: getRuleIsLoading } = useQuery(ruleQueries.detail(ruleId));
    const { projectId } = useParams<{ projectId: string }>();
    const { data: app, isLoading: appIsLoading } = useQuery(appQueries.detail(appId));
    const { data: ruleLog, isLoading: ruleLogIsLoading } = useGetRuleLogByRuleId(ruleId);
    const { data: datasets, isLoading: datasetsIsLoading } = useQuery(datasetQueries.project.id(projectId, undefined));

    const ambiguousCases = useMemo(() => {
        return ruleLog?.groups?.[groupId]?.ambiguousCases ?? [];
    }, [ruleLog, groupId]);

    const [ruleInputSettings, setRuleInputSettings] = useState<
        Array<{ input: IApp['inputs'][0]; value: IRuleInputControl }>
    >([]);
    const { mutate, isPending } = useUpdateRuleById();

    // Initialize filter values when rule data is loaded
    useEffect(() => {
        if (rule) {
            setSubjectFilter(rule.subject_match || '');
            setSessionFilter(rule.session_match || '');
        }
    }, [rule]);

    useEffect(() => {
        if (!app || !groupId || ambiguousCases.length === 0 || getRuleIsLoading) return;

        const ambiguousInputIds = new Set(ambiguousCases.map((x) => x.inputId));
        const inputs: Array<{ input: IApp['inputs'][0]; value: IRuleInputControl }> = app.inputs
            .filter((input) => input.id && ambiguousInputIds.has(input.id))
            .map((input) => {
                const inputId = input.id;
                if (!inputId) throw new Error('no input id!');
                return {
                    input: { ...input },
                    value: {
                        id: input.id as string,
                        filterByExtraDatatypeTags: rule?.extra_datatype_tags?.[inputId] ?? [],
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
    }, [app, groupId, rule, ruleLog, getRuleIsLoading, ambiguousCases]);

    const handleSave = () => {
        if (!projectId) throw new Error('no project id!');
        if (!app) throw new Error('no app!');

        const updatedRule: IRule = { ...rule };

        // Update global subject and session filters
        updatedRule.subject_match = subjectFilter;
        updatedRule.session_match = sessionFilter;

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
                    enqueueSnackbar(
                        'Rule updated successfully. Please allow a few minutes for your changes to be reflected.',
                        { variant: 'success' }
                    );
                    onClose();
                },
                onError: () => {
                    enqueueSnackbar('There was an error updating the rule', { variant: 'error' });
                },
            }
        );
    };

    const hasAmbiguousCases = useMemo(() => {
        for (const { input, value } of ruleInputSettings) {
            const cases = getSubjectSessionInclusionStatus(
                {
                    datatypeId: getId(input.datatype) ?? '',
                    datatypeTags: [...(input.datatype_tags ?? []), ...(value.filterByExtraDatatypeTags ?? [])],
                },
                datasets?.datasets ?? [],
                subjectFilter,
                sessionFilter,
                value.inputSubject,
                value.inputSession,
                value.filterByExtraDatatypeTags,
                value.filterByTags
            );
            if (cases.some((x) => x.candidates.numIncluded > 1) && !input.multi) {
                return true;
            }
        }
        return false;
    }, [datasets?.datasets, ruleInputSettings, sessionFilter, subjectFilter]);

    // Show loading state while data is being fetched
    if (appIsLoading || ruleLogIsLoading || getRuleIsLoading || datasetsIsLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress />
            </Box>
        );
    }

    // Don't render if no inputs to resolve
    if (ambiguousCases.length === 0) {
        return (
            <Card>
                <CardContent>
                    <Typography color="warning.dark">No ambiguous cases to resolve.</Typography>
                </CardContent>
            </Card>
        );
    }

    return (
        <Box>
            <Box sx={{ margin: '0 0.5rem 2rem 0.5rem' }}>
                <Typography variant="body2">
                    Brainlife is trying to run <b style={{ color: 'var(--mui-palette-warning-dark)' }}>{app?.name}</b>,
                    but found multiple valid inputs. To fix this issue, you can:
                </Typography>
                <ul style={{ marginTop: 0 }}>
                    <li>
                        <Typography variant="body2">
                            Use the global subject/session filters to filter out different subjects/sessions.
                        </Typography>
                    </li>
                    <li>
                        <Typography variant="body2">
                            Use the input specific filters to filter out different datasets by datatype tag and
                            annotation.
                        </Typography>
                    </li>
                </ul>

                {(app?.inputs || []).length === 0 && (
                    <Typography color="warning.main" sx={{ mb: 2 }}>
                        This app has no inputs
                    </Typography>
                )}
            </Box>

            <Box>
                <Box sx={{ margin: '0 0.5rem 2rem 0.5rem' }}>
                    <ResolveAmbiguousCasesSubjectSessionGlobalFilter
                        subjectFilter={subjectFilter}
                        sessionFilter={sessionFilter}
                        onSubjectFilterChange={setSubjectFilter}
                        onSessionFilterChange={setSessionFilter}
                    />
                </Box>
                <Box>
                    {ruleInputSettings.map(({ input, value }, index) => (
                        <Box key={input.id} sx={{ margin: '0 0.5rem 2rem 0.5rem' }}>
                            <ResolveAmbiguousCasesInput
                                input={input}
                                value={value}
                                onChange={(newValue) => {
                                    const updatedSettings = [...ruleInputSettings];
                                    updatedSettings[index] = { input, value: newValue };
                                    setHasChanges(true);
                                    setRuleInputSettings(updatedSettings);
                                }}
                                globalSessionFilter={sessionFilter}
                                globalSubjectFilter={subjectFilter}
                            />
                        </Box>
                    ))}
                </Box>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '1rem',
                        position: 'sticky',
                        bottom: 0,
                        backgroundColor: 'white',
                        padding: '0.5rem 0',
                    }}
                >
                    {hasAmbiguousCases && (
                        <Box sx={{ display: 'flex', width: '100%', justifyContent: 'flex-end' }}>
                            <Typography variant="body2" sx={{ fontSize: '12px' }} color="error" gutterBottom>
                                There are still some ambiguous cases that need to be resolved.
                            </Typography>
                        </Box>
                    )}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button
                            variant="outlined"
                            color="error"
                            onClick={onClose}
                            disabled={isPending}
                            sx={{ width: '40%', marginRight: '1rem' }}
                        >
                            Cancel
                        </Button>
                        <LoadingButton
                            sx={{ width: '40%' }}
                            variant="contained"
                            color="primary"
                            disabled={!hasChanges}
                            disableElevation
                            onClick={handleSave}
                            loadingColor="secondary"
                            isLoading={isPending}
                        >
                            Save
                        </LoadingButton>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ResolveAmbiguousCases;
