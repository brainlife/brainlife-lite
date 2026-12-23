import axiosInstance from '@/app/axios.config';
import { ETaskStatus } from '@/domains/task/Task.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

interface ILog {
    type: 'debug' | 'info';
    message: string;
}

export interface IRuleLogGroup {
    subSesId?: string;
    state?: 'ambiguous' | 'processing' | 'waiting' | 'failed' | 'toomanytasks' | 'archived' | 'submitted';
    logs?: ILog[];
    unfulfilledOutputIds?: string[];
    skippedOutputIds?: string[];
    missingDataForInputIds?: string[];
    ambiguousCases?: {
        inputId: string;
        expectedMultiCount: string;
        datasetCandidateIds: string[];
    }[];
    taskStatus?: ETaskStatus;
    taskId: string;
}

export interface IRuleLog {
    stats?: {
        [key: string]: string | number;
    };
    root: {
        groupCount: number;
        logs?: ILog[];
        state?: 'ambiguous' | 'processing' | 'waiting' | 'failed' | 'toomanytasks' | 'archived' | 'submitted';
    };
    groups: {
        [key: string]: IRuleLogGroup;
    };
}

function useGetRuleLogByRuleId(ruleId?: string) {
    return useQuery<IRuleLog | null, AxiosError, IRuleLog | null, [string, string | undefined]>({
        queryKey: ['rulelog', ruleId],
        queryFn: async () => {
            try {
                const res = await axiosInstance.get<IRuleLog | null>(
                    `${import.meta.env.VITE_WAREHOUSE_API_URL}rule/log/${ruleId}`
                );
                return res.data ?? null;
            } catch {
                return null;
            }
        },
        enabled: !!ruleId,
    });
}

export default useGetRuleLogByRuleId;
