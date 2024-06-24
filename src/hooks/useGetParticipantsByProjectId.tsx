import { useQuery } from '@tanstack/react-query';
import { AxiosError, AxiosResponse } from 'axios';
import axiosInstance from '../axios.config';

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

function useGetParticipantsByProjectId(projectId: string | undefined, enabled: boolean) {
    return useQuery<AxiosResponse<IParticipants>, AxiosError, IParticipants, [string, string | undefined]>({
        queryKey: ['participants', projectId],
        queryFn: () => {
            return axiosInstance.get(`${import.meta.env.VITE_WAREHOUSE_API_URL}participant/${projectId}`);
        },
        select: (data) => data.data,
        enabled: !!projectId && enabled,
    });
}

export default useGetParticipantsByProjectId;
