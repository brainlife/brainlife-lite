import {
    aggregateDatatypeTagsFromApps,
    buildDatatypesMap,
} from '@/features/Apps/datatypeTagHelpers';
import { IApp, IDataType } from '@/models/App.model';
import axiosInstance from '@/axios.config';
import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

async function fetchDatatypesMap(): Promise<Map<string, IDataType>> {
    const [datatypeResponse, appsResponse] = await Promise.all([
        axiosInstance.get<{ count: number; datatypes: IDataType[] }>(
            `${import.meta.env.VITE_WAREHOUSE_API_URL}datatype`,
            {
                params: {
                    find: {},
                    select: '-readme -admins -bids -samples',
                    limit: 0,
                },
            }
        ),
        axiosInstance.get<{ count: number; apps: Pick<IApp, 'inputs' | 'outputs'>[] }>(
            `${import.meta.env.VITE_WAREHOUSE_API_URL}app`,
            {
                params: {
                    select: 'inputs outputs',
                    limit: 0,
                },
            }
        ),
    ]);

    const datatypesMap = buildDatatypesMap(datatypeResponse.data.datatypes);
    aggregateDatatypeTagsFromApps(datatypesMap, appsResponse.data.apps);
    return datatypesMap;
}

function useGetDatatypesMap() {
    return useQuery<Map<string, IDataType>, AxiosError, Map<string, IDataType>, [string]>({
        queryKey: ['datatypes-map'],
        queryFn: fetchDatatypesMap,
    });
}

export default useGetDatatypesMap;
