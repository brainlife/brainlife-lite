import {
    getSubjectSessionInclusionStatus,
    selectSubjectSessionCases,
} from '@/features/ProjectProcessingSummary/components/FilteredSubjectSessionByInputDisplayTable';
import { IRuleInputControl } from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import { updateRuleWithInputs } from '@/features/ProjectProcessingPipeline/ProjectProcessingPipeline.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import useGetRuleLogByRuleId from '@/domains/rule/useGetRuleLog';
import useUpdateRuleById from '@/domains/rule/useUpdateRuleById';
import { IApp } from '@/domains/app/App.model';
import { IRule } from '@/domains/rule/Pipeline.model';
import { getId } from '@/lib/common';
import { useQuery } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

type RuleInputSetting = {
    input: IApp['inputs'][0];
    value: IRuleInputControl;
};

function useResolveAmbiguousCases({
    open,
    ruleId,
    inputId,
    onClose,
}: {
    open: boolean;
    ruleId: string;
    inputId: string;
    onClose: () => void;
}) {
    const [hasChanges, setHasChanges] = useState(false);
    const [ruleInputSetting, setRuleInputSetting] = useState<RuleInputSetting | null>(null);

    const activeRuleId = open ? ruleId : undefined;
    const { data: rule, isLoading: getRuleIsLoading } = useQuery(ruleQueries.detail(activeRuleId));
    const { projectId } = useParams<{ projectId: string }>();
    const appId = getId(rule?.app);
    const { data: app, isLoading: appIsLoading } = useQuery(appQueries.detail(appId));
    const { data: ruleLog, isLoading: ruleLogIsLoading } = useGetRuleLogByRuleId(activeRuleId);
    const { mutate, isPending } = useUpdateRuleById();

    const affectedSubjectSessionIds = useMemo(() => {
        const ids: string[] = [];
        for (const [groupId, group] of Object.entries(ruleLog?.groups ?? {})) {
            if (group.state !== 'ambiguous') continue;
            if ((group.ambiguousCases ?? []).some((ambiguousCase) => ambiguousCase.inputId === inputId)) {
                ids.push(groupId);
            }
        }
        return ids;
    }, [ruleLog, inputId]);

    const candidateDatasetIds = useMemo(() => {
        const ids = new Set<string>();
        for (const group of Object.values(ruleLog?.groups ?? {})) {
            if (group.state !== 'ambiguous') continue;
            for (const ambiguousCase of group.ambiguousCases ?? []) {
                if (ambiguousCase.inputId !== inputId) continue;
                for (const datasetId of ambiguousCase.datasetCandidateIds ?? []) {
                    ids.add(datasetId);
                }
            }
        }
        return Array.from(ids).sort();
    }, [ruleLog, inputId]);

    const { data: datasets, isLoading: datasetsIsLoading } = useQuery(datasetQueries.byIds.ids(candidateDatasetIds));
    const affectedGroupCount = affectedSubjectSessionIds.length;
    const subjectFilter = rule?.subject_match || '';
    const sessionFilter = rule?.session_match || '';

    useEffect(() => {
        if (!open) {
            setHasChanges(false);
            setRuleInputSetting(null);
        }
    }, [open]);

    useEffect(() => {
        if (!open || !app || getRuleIsLoading) return;

        const input = app.inputs.find((appInput) => appInput.id === inputId);
        if (!input?.id) {
            setRuleInputSetting(null);
            return;
        }

        setRuleInputSetting({
            input: { ...input },
            value: {
                filterByExtraDatatypeTags: rule?.extra_datatype_tags?.[input.id] ?? [],
                includeInput: rule?.input_selection?.[input.id] === 'ignore' ? false : true,
                inputMultiCount: rule?.input_multicount?.[input.id] ?? undefined,
                inputProjectOverride: undefined,
                inputSubject: rule?.input_subject?.[input.id] ?? undefined,
                inputSession: rule?.input_session?.[input.id] ?? undefined,
                filterByTags: rule?.input_tags?.[input.id] || [],
            },
        });
    }, [open, app, rule, getRuleIsLoading, inputId]);

    const handleClose = () => {
        if (isPending) return;
        onClose();
    };

    const handleSave = () => {
        if (!projectId) throw new Error('no project id!');
        if (!app) throw new Error('no app!');
        if (!ruleInputSetting) throw new Error('no input setting!');

        const updatedRule: IRule = { ...rule };
        const { input, value } = ruleInputSetting;
        updateRuleWithInputs(updatedRule, app, [
            {
                id: input.id,
                extra_datatype_tags: value.filterByExtraDatatypeTags,
                input_selection: value.includeInput,
                input_subject: value.inputSubject,
                input_multicount: value.inputMultiCount,
                input_project_override: value.inputProjectOverride,
                input_session: value.inputSession,
                input_tags: value.filterByTags,
            },
        ]);

        mutate(
            { rule: updatedRule, projectId },
            {
                onSuccess: () => {
                    enqueueSnackbar('Automation updated. Allow a few minutes for logs and task state to refresh.', {
                        variant: 'success',
                    });
                    onClose();
                },
                onError: () => {
                    enqueueSnackbar('Failed to update automation', { variant: 'error' });
                },
            }
        );
    };

    const handleInputChange = (newValue: IRuleInputControl) => {
        if (!ruleInputSetting) return;
        setHasChanges(true);
        setRuleInputSetting({
            input: ruleInputSetting.input,
            value: newValue,
        });
    };

    const stillAmbiguous = useMemo(() => {
        if (!ruleInputSetting) return false;
        const { input, value } = ruleInputSetting;
        const cases = selectSubjectSessionCases(
            getSubjectSessionInclusionStatus(
                {
                    datatypeId: getId(input.datatype) ?? '',
                    datatypeTags: [...(input.datatype_tags ?? []), ...(value.filterByExtraDatatypeTags ?? [])],
                },
                datasets ?? [],
                subjectFilter,
                sessionFilter,
                value.inputSubject,
                value.inputSession,
                value.filterByExtraDatatypeTags,
                value.filterByTags
            ),
            { subjectSessionIds: affectedSubjectSessionIds }
        );
        return cases.some((x) => x.candidates.numIncluded > 1) && !input.multi;
    }, [affectedSubjectSessionIds, datasets, ruleInputSetting, sessionFilter, subjectFilter]);

    const isLoading = appIsLoading || ruleLogIsLoading || getRuleIsLoading || datasetsIsLoading;
    const canSave = !isLoading && !!ruleInputSetting && hasChanges;

    return {
        app,
        affectedGroupCount,
        affectedSubjectSessionIds,
        canSave,
        datasets: datasets ?? [],
        handleClose,
        handleInputChange,
        handleSave,
        isLoading,
        isPending,
        ruleInputSetting,
        sessionFilter,
        stillAmbiguous,
        subjectFilter,
    };
}

export default useResolveAmbiguousCases;
