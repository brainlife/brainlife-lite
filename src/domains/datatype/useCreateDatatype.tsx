import axiosInstance from '@/app/axios.config';
import { DatatypeUpdateBody } from '@/features/Datatypes/DatatypeSettings.helpers';
import { IDataType } from '@/domains/app/App.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { datatypeQueries } from './datatypeQueries';

export type DatatypeCreateBody = {
    name: string;
    desc: string;
    admins: string[];
    files: DatatypeUpdateBody['files'];
    datatype_tags: DatatypeUpdateBody['datatype_tags'];
    uis: DatatypeUpdateBody['uis'];
    samples: DatatypeUpdateBody['samples'];
    validator: string;
    validator_branch: string;
    groupAnalysis: boolean;
};

function useCreateDatatype() {
    const queryClient = useQueryClient();

    return useMutation<IDataType, AxiosError, DatatypeCreateBody>({
        mutationFn: async (datatype) => {
            const res = await axiosInstance.post<IDataType>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`,
                datatype
            );
            return res.data;
        },
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: datatypeQueries.all() });
        },
    });
}

export default useCreateDatatype;
