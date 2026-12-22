import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';
import { IProtocolDetail } from './protocolQueries';

interface IUpdateProtocol {
    protocolId: string;
    name?: string;
    desc?: string;
}

/** Renames or re-describes a protocol; its schema and versions are unchanged. */
function useUpdateProtocol() {
    const queryClient = useQueryClient();
    return useMutation<IProtocolDetail, AxiosError, IUpdateProtocol>({
        mutationFn: async ({ protocolId, ...fields }) => {
            const res = await axiosInstance.put<IProtocolDetail>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}protocol/${encodeURIComponent(protocolId)}`,
                fields
            );
            return res.data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['protocol'] }),
    });
}

export default useUpdateProtocol;
