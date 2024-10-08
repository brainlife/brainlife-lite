import axiosInstance from '@/axios.config';
import { ETaskStatus } from '@/models/Instance.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';

export interface ILog {
    type: 'debug' | 'info';
    message: string;
}

export interface IRuleLogGroup {
    state?: 'ambiguous' | 'processing' | 'waiting' | 'failed' | 'toomanytasks' | 'archived' | 'submitted';
    logs?: ILog[];
    unfulfilledOutputIds?: string[];
    skippedOutputIds?: string[];
    missingDataForInputIds?: string[];
    ambiguousCases?: {
        inputId: string;
        expectedMultiCount: string;
        datasetCandidateIds: string[];
    };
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
    return useQuery<AxiosResponse<IRuleLog>, AxiosError, IRuleLog, [string, string | undefined]>({
        queryKey: ['rulelog', ruleId],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}rule/log/${ruleId}`);
        },
        select: (data) => data.data,
        enabled: !!ruleId,
    });
}

export default useGetRuleLogByRuleId;
