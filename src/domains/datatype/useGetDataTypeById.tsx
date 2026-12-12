import axiosInstance from '@/app/axios.config';
import { IDataType } from '@/domains/app/App.model';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

function useGetDataTypeById(dataTypeId?: string) {
    return useQuery<Promise<IDataType | null>, AxiosError, IDataType | null, [string, string | undefined]>({
        queryKey: ['datatype', dataTypeId],
        queryFn: async () => {
            const datasetReq = await axiosInstance.get<{ counts: number; datatypes: IDataType[] }>(
                `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype?`,
                {
                    params: {
                        find: JSON.stringify({ _id: dataTypeId }),
                        limit: 1,
                    },
                }
            );

            if (datasetReq.data.datatypes.length === 0) {
                return null;
            } else {
                // I assume that we will never receive more than one dataset from this API as we have set limit: .
                return datasetReq.data.datatypes[0];
            }
        },
        enabled: !!dataTypeId,
    });
}

export default useGetDataTypeById;
