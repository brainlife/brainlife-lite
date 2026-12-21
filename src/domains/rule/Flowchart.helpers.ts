import { IRuleLog, IRuleLogGroup } from '@/domains/rule/useGetRuleLog';
import { ETaskStatus } from '@/domains/task/Task.model';

export const getLogStatusGroupsForRuleLog = (ruleLog: IRuleLog | null | undefined) => {
    const waitingGroups: IRuleLogGroup[] = [];
    const completeGroups: IRuleLogGroup[] = [];
    const ambiguousGroups: IRuleLogGroup[] = [];
    const processingGroups: IRuleLogGroup[] = [];
    const failedGroups: IRuleLogGroup[] = [];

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
            case 'failed':
            case undefined:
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
