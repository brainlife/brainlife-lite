import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import axiosInstance from '@/app/axios.config';
import { IProtocolDetail } from './protocolQueries';

interface ICreateProtocol {
    organizationId: string;
    name: string;
    desc?: string;
}

/** A new protocol starts with no acquisitions; they are added in dicompare. */
const emptyProtocolSchema = (name: string, description: string) => ({
    name,
    description,
    version: '1.0',
    authors: [],
    acquisitions: {},
});

function useCreateProtocol() {
    const queryClient = useQueryClient();
    return useMutation<IProtocolDetail, AxiosError, ICreateProtocol>({
        mutationFn: async ({ organizationId, name, desc = '' }) => {
            const res = await axiosInstance.post<IProtocolDetail>(`${import.meta.env.VITE_WAREHOUSE_API_URL}protocol`, {
                owner: { kind: 'organization', id: organizationId },
                name,
                desc,
                schema: emptyProtocolSchema(name, desc),
            });
            return res.data;
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['protocol'] }),
    });
}

export default useCreateProtocol;
