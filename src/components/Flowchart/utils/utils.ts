import { IRuleLogGroupWithId } from '@/features/ProjectProcessingPipeline/components/SidePanelContentsRuleSummary';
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
                waitingGroups.push({ subSesId: groupId, ...group });
                break;
            case 'ambiguous':
                ambiguousGroups.push({ subSesId: groupId, ...group });
                break;
            case 'submitted':
            case 'processing':
                if (
                    group.taskStatus === ETaskStatus.RUNNING ||
                    group.taskStatus === ETaskStatus.RUNNING_SYNC ||
                    group.taskStatus === ETaskStatus.REQUESTED
                ) {
                    processingGroups.push({ subSesId: groupId, ...group });
                } else if (group.taskStatus === ETaskStatus.FAILED) {
                    failedGroups.push({ subSesId: groupId, ...group });
                } else if (group.taskStatus === ETaskStatus.FINISHED) {
                    completeGroups.push({ subSesId: groupId, ...group });
                }
                break;
            case 'archived':
                completeGroups.push({ subSesId: groupId, ...group });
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
