import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';
import { IProtocolDetail } from './protocolQueries';

interface ICopyProtocol {
    protocolId: string;
    owner: { kind: 'organization' | 'project'; id: string };
    /** the new protocol's name; the warehouse keeps the source's name when left out */
    name?: string;
}

function useCopyProtocol() {
    const queryClient = useQueryClient();
    return useMutation<IProtocolDetail, AxiosError, ICopyProtocol>({
        mutationFn: async ({ protocolId, owner, name }) => {
            const res = await axiosInstance.post<IProtocolDetail>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}protocol/${encodeURIComponent(protocolId)}/copy`,
                name === undefined ? { owner } : { owner, name }
            );
            return res.data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['protocol'] }),
    });
}

export default useCopyProtocol;
