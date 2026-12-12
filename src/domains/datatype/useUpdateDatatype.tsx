import axiosInstance from '@/app/axios.config';
import { DatatypeUpdateBody } from '@/features/Datatypes/DatatypeSettings.helpers';
import { IDataType } from '@/domains/app/App.model';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { datatypeQueries } from './datatypeQueries';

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
