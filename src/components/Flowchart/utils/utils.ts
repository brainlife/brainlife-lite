import { IRuleLogGroupWithId } from '@/features/ProjectPipeline/components/SidePanelContentsRuleSummary';
import { IRuleLog } from '@/hooks/useGetRuleLog';
import { ETaskStatus } from '@/models/Instance.model';

export const getLogStatusGroupsForRuleLog = (ruleLog: IRuleLog | null | undefined) => {
    const waitingGroups: IRuleLogGroupWithId[] = [];
    const completeGroups: IRuleLogGroupWithId[] = [];
    const ambiguousGroups: IRuleLogGroupWithId[] = [];
    const processingGroups: IRuleLogGroupWithId[] = [];
    const failedGroups: IRuleLogGroupWithId[] = [];

    Object.entries(ruleLog?.groups || {}).forEach(([groupId, group]) => {
        switch (group.state) {
            case 'waiting':
            case 'toomanytasks':
                waitingGroups.push({ groupId: groupId, ...group });
                break;
            case 'ambiguous':
                ambiguousGroups.push({ groupId: groupId, ...group });
                break;
            case 'submitted':
            case 'processing':
                if (
                    group.taskStatus === ETaskStatus.RUNNING ||
                    group.taskStatus === ETaskStatus.RUNNING_SYNC ||
                    group.taskStatus === ETaskStatus.REQUESTED
                ) {
                    processingGroups.push({ groupId: groupId, ...group });
                } else if (group.taskStatus === ETaskStatus.FAILED) {
                    failedGroups.push({ groupId: groupId, ...group });
                } else if (group.taskStatus === ETaskStatus.FINISHED) {
                    completeGroups.push({ groupId: groupId, ...group });
                }
                break;
            case 'archived':
                completeGroups.push({ groupId: groupId, ...group });
                break;
            default:
                break;
        }
    });

    return {
        waitingGroups,
        completeGroups,
        ambiguousGroups,
        processingGroups,
        failedGroups,
    };
};
