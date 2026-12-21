import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';
import { retryUnlessRefused } from '@/lib/queryRetry';

export interface IParticipants {
    columns: {
        [key: string]: {
            LongName?: string;
            Units?: string;
            Description?: string;
            Levels?: {
                [key: string]: string | number;
            };
        };
    };
    project?: string; // project id
    subjects?: { [key: string]: number | string | boolean }[];
    __v?: number;
    _id?: string;
}

/** One participants.tsv row; the subject is in `participant_id` ("sub-01") or, in older records, `subject`. */
export type IParticipantRow = NonNullable<IParticipants['subjects']>[number];

function useGetParticipantsByProjectId(projectId: string | undefined, enabled: boolean) {
    return useQuery<IParticipants, AxiosError, IParticipants, [string, string | undefined]>({
        queryKey: ['participants', projectId],
        queryFn: async () => {
            const res = await axiosInstance.get<IParticipants>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}participant/${projectId}`
            );
            return res.data;
        },
        enabled: !!projectId && enabled,
        retry: retryUnlessRefused,
    });
}

export default useGetParticipantsByProjectId;
