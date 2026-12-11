import { getLogStatusGroupsForRuleLog } from '@/components/Flowchart/Flowchart.helpers';
import useGetActiveRuleLogsForProject from '@/features/ProjectProcessingProcesses/hooks/useGetActiveRuleLogsForProject';
import { RuleWithApp } from '@/domains/rule/ruleQueries';
import { IDataType } from '@/domains/app/App.model';
import { useMemo } from 'react';

export type NeedsActionKind = 'ambiguous' | 'waiting';

export type NeedsActionMissingInput = {
    inputId: string;
    datatype?: IDataType | string;
    datatypeTags: string[];
};

export type NeedsActionItem = {
    kind: NeedsActionKind;
    rule?: RuleWithApp;
    taskId?: string;
    /** Present for waiting items (one row per unique missing-input set). */
    missingInputs?: NeedsActionMissingInput[];
    /** Present for ambiguous items (one row per rule input). */
    inputId?: string;
    inputLabel?: string;
    /** Subject/session groups affected by this condensed item. */
    affectedGroupCount?: number;
    affectedGroupIds?: string[];
};

// Extract ambiguous and waiting action items from the rule logs across all active rules in the project
function useProcessingSummaryNeedsAction(projectId: string | undefined) {
    const { data: ruleLogs, rules, isLoading, isError } = useGetActiveRuleLogsForProject(projectId);

    const ruleLogPairs = useMemo(() => {
        return (rules ?? []).map((rule, index) => ({
            rule,
            log: ruleLogs[index],
        }));
    }, [rules, ruleLogs]);

    const needsActionItems = useMemo((): NeedsActionItem[] => {
        const items: NeedsActionItem[] = [];
        for (const { rule, log } of ruleLogPairs) {
            if (!rule._id) continue;
            const { ambiguousGroups, waitingGroups } = getLogStatusGroupsForRuleLog(log);

            // Ambiguous: one Needs Action item per rule input as resolution is done per input
            const ambiguousByInput = new Map<string, string[]>();
            for (const subSes of ambiguousGroups) {
                for (const ambiguousCase of subSes.ambiguousCases ?? []) {
                    if (!ambiguousCase.inputId) continue;
                    const subsesIds = ambiguousByInput.get(ambiguousCase.inputId) ?? [];
                    if (!subSes.subSesId) continue;
                    subsesIds.push(subSes.subSesId);
                    ambiguousByInput.set(ambiguousCase.inputId, subsesIds);
                }
            }
            for (const [inputId, subSesIds] of ambiguousByInput) {
                items.push({
                    kind: 'ambiguous',
                    rule,
                    inputId,
                    affectedGroupCount: subSesIds.length,
                    affectedGroupIds: subSesIds,
                });
            }

            // Waiting: one Needs Action item per unique set of missing inputs.
            const waitingByMissingInputs = new Map<string, { missingInputIds: string[]; subSesIds: string[] }>();
            for (const group of waitingGroups) {
                const missingInputIds = [...(group.missingDataForInputIds ?? [])].sort();
                const key = missingInputIds.join('\0');
                const existing = waitingByMissingInputs.get(key) ?? { missingInputIds, subSesIds: [] };
                if (!group.subSesId) continue;
                existing.subSesIds.push(group.subSesId);
                waitingByMissingInputs.set(key, existing);
            }
            for (const { missingInputIds, subSesIds } of waitingByMissingInputs.values()) {
                const missingInputs = missingInputIds.map((inputId) => {
                    const foundInput = rule.app?.inputs?.find((input) => input.id === inputId);
                    const extraDatatypeTags = (rule.extra_datatype_tags?.[inputId] ?? []) as string[];
                    return {
                        inputId,
                        datatype: foundInput?.datatype,
                        datatypeTags: [...(foundInput?.datatype_tags || []), ...extraDatatypeTags],
                    };
                });
                items.push({
                    kind: 'waiting',
                    rule,
                    missingInputs,
                    affectedGroupCount: subSesIds.length,
                    affectedGroupIds: subSesIds,
                });
            }
        }
        return items;
    }, [ruleLogPairs]);

    return {
        needsActionItems,
        isLoading,
        isError,
    };
}

export default useProcessingSummaryNeedsAction;
