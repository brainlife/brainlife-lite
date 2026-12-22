import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';
import { IProjectProtocolEntry } from '@/domains/project/Project.model';
import { projectQueries } from '@/domains/project/projectQueries';

/** Replaces the project's whole visit-type list; an empty list clears it. */
function useSetProjectProtocols(projectId: string) {
    const queryClient = useQueryClient();
    return useMutation<{ protocols: IProjectProtocolEntry[] }, AxiosError, IProjectProtocolEntry[]>({
        mutationFn: async (protocols) => {
            const res = await axiosInstance.put<{ protocols: IProjectProtocolEntry[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}project/${encodeURIComponent(projectId)}/protocols`,
                { protocols }
            );
            return res.data;
        },
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: projectQueries.detail(projectId).queryKey }),
                queryClient.invalidateQueries({ queryKey: ['protocol'] }),
                queryClient.invalidateQueries({ queryKey: ['compliance', projectId] }),
            ]);
        },
    });
}

export default useSetProjectProtocols;
