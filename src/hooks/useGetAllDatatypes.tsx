import axiosInstance from '@/axios.config';
import { IDataType } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetAllDatatypes() {
    return useQuery<IDataType[], AxiosError, IDataType[], [string]>({
        queryKey: ['datatypes'],
        queryFn: async () => {
            const res = await axiosInstance.get<{ count: number; datatypes: IDataType[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`,
                {
                    params: {
                        find: {},
                        select: '-readme -admins -bids -samples',
                        limit: 1000,
                    },
                }
            );

            return res.data.datatypes;
        },
    });
}

export default useGetAllDatatypes;
