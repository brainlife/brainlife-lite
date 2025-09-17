import axiosInstance from '@/axios.config';
import { IDataType } from '@/models/App.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetDatatypesMap() {
    return useQuery<Map<string, IDataType>, AxiosError, Map<string, IDataType>, [string]>({
        queryKey: ['datatypes-map'],
        queryFn: async () => {
            const res = await axiosInstance.get<{ count: number; datatypes: IDataType[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`,
                {
                    params: {
                        find: {},
                        select: '-readme -admins -bids -samples',
                        limit: 0,
                    },
                }
            );

            const datatypesMap = new Map<string, IDataType>();
            res.data.datatypes.forEach((datatype) => {
                if (!datatype?._id) return;
                datatypesMap.set(datatype._id, datatype);
            });
            return datatypesMap;
        },
    });
}

export default useGetDatatypesMap;
