import axiosInstance from '@/app/axios.config';
import { resourceQueries } from './resourceQueries';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export interface IResourceTestResponse {
    status?: string;
    status_msg?: string;
}

export type ResourceTestError = AxiosError<{ message?: string }>;

interface IUseTestResourceOptions {
    onSuccess?: (result: IResourceTestResponse) => void;
    onError?: (error: ResourceTestError) => void;
}

function useTestResource(resourceId: string | undefined, { onSuccess, onError }: IUseTestResourceOptions = {}) {
    const queryClient = useQueryClient();

    return useMutation<IResourceTestResponse, ResourceTestError, void>({
        mutationFn: async () => {
            const res = await axiosInstance.put<IResourceTestResponse>(
                `${import.meta.env.VITE_AMARETTI_API_URL}resource/test/${resourceId}`
            );
            return res.data;
        },
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: resourceQueries.resource.byId(resourceId).queryKey });
            onSuccess?.(result);
        },
        onError: (error) => onError?.(error),
    });
}

export default useTestResource;
