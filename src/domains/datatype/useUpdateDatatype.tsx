import axiosInstance from '@/app/axios.config';
import { IDataType } from '@/domains/app/App.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { datatypeQueries } from './datatypeQueries';

export type DatatypeUpdateBody = {
    name: string;
    desc: string;
    readme: string;
    admins: string[];
    files: {
        _id?: string;
        ext?: string;
        id: string;
        desc: string;
        required: boolean;
        filename?: string;
        dirname?: string;
    }[];
    datatype_tags: { datatype_tag: string; desc: string }[];
    validator: string;
    validator_branch: string;
    groupAnalysis: boolean;
    uis: string[];
    samples: string[];
    bids: IDataType['bids'] | null;
};

function useUpdateDatatype() {
    const queryClient = useQueryClient();

    return useMutation<IDataType, AxiosError, { id: string; datatype: DatatypeUpdateBody }>({
        mutationFn: async ({ id, datatype }) => {
            const res = await axiosInstance.put<IDataType>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype/${id}`,
                datatype
            );
            return res.data;
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: datatypeQueries.all() });
        },
    });
}

export default useUpdateDatatype;
